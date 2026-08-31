import express from "express";
import {
    adminCreateTask,
    adminGetTasks,
    adminGetTaskById,
    adminUpdateTask,
    adminUpdateTaskStatus,
    adminDeleteTask,
    adminRestoreTask,
    adminPurgeDeletedTasks,
    frontendCreateTask,
    frontendGetTasks,
    frontendGetTaskById,
    frontendUpdateTask,
    frontendUpdateTaskStatus,
    frontendDeleteTask,
    frontendRestoreTask,
    frontendGetMyTasks,
    frontendGetMyReviewedTasks,
    frontendImportTasks,
    frontendDownloadSkippedTasks,
    frontendExportTasks,
} from "../controllers/task.controller.js";
import { authenticate, authorizeSuperAdmin } from "../middlewares/auth.js";
import multer from "multer";
import path from "path";

const storage = multer.memoryStorage();
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /xlsx|xls/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
                         file.mimetype === 'application/vnd.ms-excel';

        if (extname || mimetype) {
            return cb(null, true);
        }
        cb(new Error("Only Excel files are supported."));
    }
});
import validate from "../middlewares/validate.js";
import {
    createTaskSchema,
    updateTaskSchema,
    updateTaskStatusSchema,
} from "../validations/task.validation.js";

const router = express.Router();

// Admin routes
router.post("/admin/create", authenticate, authorizeSuperAdmin, validate(createTaskSchema), adminCreateTask);
router.get("/admin/list", authenticate, authorizeSuperAdmin, adminGetTasks);
router.get("/admin/details/:id", authenticate, authorizeSuperAdmin, adminGetTaskById);
router.put("/admin/details/:id", authenticate, authorizeSuperAdmin, validate(updateTaskSchema), adminUpdateTask);
router.patch("/admin/status/:id", authenticate, authorizeSuperAdmin, validate(updateTaskStatusSchema), adminUpdateTaskStatus);
router.delete("/admin/details/:id", authenticate, authorizeSuperAdmin, adminDeleteTask);
router.patch("/admin/restore/:id", authenticate, authorizeSuperAdmin, adminRestoreTask);
router.delete("/admin/purge-deleted", authenticate, authorizeSuperAdmin, adminPurgeDeletedTasks);

// Frontend routes
router.post("/frontend/create", authenticate, validate(createTaskSchema), frontendCreateTask);
router.get("/frontend/list", authenticate, frontendGetTasks);
router.get("/frontend/details/:id", authenticate, frontendGetTaskById);
router.get("/frontend/my-tasks", authenticate, frontendGetMyTasks);
router.get("/frontend/my-reviewed-tasks", authenticate, frontendGetMyReviewedTasks);
router.get("/frontend/export", authenticate, frontendExportTasks);
router.post(
    "/frontend/import",
    authenticate,
    (req, res, next) => {
        upload.single("file")(req, res, (err) => {
            if (err) {
                return res.status(400).json({
                    success: false,
                    message: err.message || "Only Excel files are supported."
                });
            }
            next();
        });
    },
    frontendImportTasks
);
router.get("/frontend/import/skipped/:filename", authenticate, frontendDownloadSkippedTasks);
router.put("/frontend/details/:id", authenticate, validate(updateTaskSchema), frontendUpdateTask);
router.patch("/frontend/status/:id", authenticate, validate(updateTaskStatusSchema), frontendUpdateTaskStatus);
router.delete("/frontend/details/:id", authenticate, frontendDeleteTask);
router.patch("/frontend/restore/:id", authenticate, frontendRestoreTask);

export default router;
