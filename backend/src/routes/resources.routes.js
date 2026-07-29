import express from "express";
import {
    adminCreateResource,
    adminGetResources,
    adminGetResourceById,
    adminUpdateResource,
    adminDeleteResource,
    adminRestoreResource,
    frontendCreateResource,
    frontendGetResources,
    frontendGetResourceById,
    frontendUpdateResource,
    frontendDeleteResource,
    frontendRestoreResource,
} from "../controllers/resources.controller.js";
import { authenticate, authorizeSuperAdmin } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createResourceSchema,
    updateResourceSchema,
} from "../validations/resources.validation.js";

const router = express.Router();

// Admin routes
router.post("/admin/create", authenticate, authorizeSuperAdmin, validate(createResourceSchema), adminCreateResource);
router.get("/admin/list", authenticate, authorizeSuperAdmin, adminGetResources);
router.get("/admin/details/:id", authenticate, authorizeSuperAdmin, adminGetResourceById);
router.put("/admin/details/:id", authenticate, authorizeSuperAdmin, validate(updateResourceSchema), adminUpdateResource);
router.delete("/admin/details/:id", authenticate, authorizeSuperAdmin, adminDeleteResource);
router.patch("/admin/restore/:id", authenticate, authorizeSuperAdmin, adminRestoreResource);

// Frontend routes
router.post("/frontend/create", authenticate, validate(createResourceSchema), frontendCreateResource);
router.get("/frontend/list", authenticate, frontendGetResources);
router.get("/frontend/details/:id", authenticate, frontendGetResourceById);
router.put("/frontend/details/:id", authenticate, validate(updateResourceSchema), frontendUpdateResource);
router.delete("/frontend/details/:id", authenticate, frontendDeleteResource);
router.patch("/frontend/restore/:id", authenticate, frontendRestoreResource);

export default router;
