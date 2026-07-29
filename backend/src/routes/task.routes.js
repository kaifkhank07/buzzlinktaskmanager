import express from "express";
import {
    adminCreateTask,
    adminGetTasks,
    adminGetTaskById,
    adminUpdateTask,
    adminUpdateTaskStatus,
    adminDeleteTask,
    adminRestoreTask,
    frontendCreateTask,
    frontendGetTasks,
    frontendGetTaskById,
    frontendUpdateTask,
    frontendUpdateTaskStatus,
    frontendDeleteTask,
    frontendRestoreTask,
    frontendGetMyTasks,
} from "../controllers/task.controller.js";
import { authenticate, authorizeSuperAdmin } from "../middlewares/auth.js";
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

// Frontend routes
router.post("/frontend/create", authenticate, validate(createTaskSchema), frontendCreateTask);
router.get("/frontend/list", authenticate, frontendGetTasks);
router.get("/frontend/details/:id", authenticate, frontendGetTaskById);
router.get("/frontend/my-tasks", authenticate, frontendGetMyTasks);
router.put("/frontend/details/:id", authenticate, validate(updateTaskSchema), frontendUpdateTask);
router.patch("/frontend/status/:id", authenticate, validate(updateTaskStatusSchema), frontendUpdateTaskStatus);
router.delete("/frontend/details/:id", authenticate, frontendDeleteTask);
router.patch("/frontend/restore/:id", authenticate, frontendRestoreTask);

export default router;
