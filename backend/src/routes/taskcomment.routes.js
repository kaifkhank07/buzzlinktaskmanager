import express from "express";
import {
    adminCreateTaskComment,
    adminGetTaskComments,
    adminGetTaskCommentById,
    adminUpdateTaskComment,
    adminDeleteTaskComment,
    frontendCreateTaskComment,
    frontendGetTaskComments,
    frontendGetTaskCommentById,
    frontendUpdateTaskComment,
    frontendDeleteTaskComment,
} from "../controllers/taskcomment.controller.js";
import { authenticate, authorizeSuperAdmin } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createTaskCommentSchema,
    updateTaskCommentSchema,
} from "../validations/taskcomment.validation.js";

const router = express.Router();

// Admin routes
router.post("/admin/create/:taskId", authenticate, authorizeSuperAdmin, validate(createTaskCommentSchema), adminCreateTaskComment);
router.get("/admin/list/:taskId", authenticate, authorizeSuperAdmin, adminGetTaskComments);
router.get("/admin/details/:id", authenticate, authorizeSuperAdmin, adminGetTaskCommentById);
router.put("/admin/details/:id", authenticate, authorizeSuperAdmin, validate(updateTaskCommentSchema), adminUpdateTaskComment);
router.delete("/admin/details/:id", authenticate, authorizeSuperAdmin, adminDeleteTaskComment);

// Frontend routes
router.post("/frontend/create/:taskId", authenticate, validate(createTaskCommentSchema), frontendCreateTaskComment);
router.get("/frontend/list/:taskId", authenticate, frontendGetTaskComments);
router.get("/frontend/details/:id", authenticate, frontendGetTaskCommentById);
router.put("/frontend/details/:id", authenticate, validate(updateTaskCommentSchema), frontendUpdateTaskComment);
router.delete("/frontend/details/:id", authenticate, frontendDeleteTaskComment);

export default router;
