import express from "express";
import {
    adminCreateProject,
    adminGetProjects,
    adminGetProjectById,
    adminUpdateProject,
    adminDeleteProject,
    adminRestoreProject,
    adminPurgeDeletedProjects,
    frontendCreateProject,
    frontendGetProjects,
    frontendGetProjectById,
    frontendUpdateProject,
    frontendDeleteProject,
    frontendRestoreProject,
    frontendGetMyProjects,
    frontendGetProjectTasks,
    frontendGetProjectCredentials,
} from "../controllers/project.controller.js";
import { authenticate, authorizeSuperAdmin } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createProjectSchema,
    updateProjectSchema,
} from "../validations/project.validation.js";

const router = express.Router();

// Admin routes
router.post("/admin/create", authenticate, authorizeSuperAdmin, validate(createProjectSchema), adminCreateProject);
router.get("/admin/list", authenticate, authorizeSuperAdmin, adminGetProjects);
router.get("/admin/details/:id", authenticate, authorizeSuperAdmin, adminGetProjectById);
router.get("/admin/details/:id/tasks", authenticate, authorizeSuperAdmin, frontendGetProjectTasks);
router.get("/admin/details/:id/credentials", authenticate, authorizeSuperAdmin, frontendGetProjectCredentials);
router.put("/admin/details/:id", authenticate, authorizeSuperAdmin, validate(updateProjectSchema), adminUpdateProject);
router.delete("/admin/details/:id", authenticate, authorizeSuperAdmin, adminDeleteProject);
router.patch("/admin/restore/:id", authenticate, authorizeSuperAdmin, adminRestoreProject);
router.delete("/admin/purge-deleted", authenticate, authorizeSuperAdmin, adminPurgeDeletedProjects);

// Frontend routes
router.post("/frontend/create", authenticate, validate(createProjectSchema), frontendCreateProject);
router.get("/frontend/list", authenticate, frontendGetProjects);
router.get("/frontend/details/:id", authenticate, frontendGetProjectById);
router.get("/frontend/details/:id/tasks", authenticate, frontendGetProjectTasks);
router.get("/frontend/details/:id/credentials", authenticate, frontendGetProjectCredentials);
router.put("/frontend/details/:id", authenticate, validate(updateProjectSchema), frontendUpdateProject);
router.delete("/frontend/details/:id", authenticate, frontendDeleteProject);
router.patch("/frontend/restore/:id", authenticate, frontendRestoreProject);
router.get("/frontend/my-projects", authenticate, frontendGetMyProjects);

export default router;
