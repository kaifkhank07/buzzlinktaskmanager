import express from "express";
import {
    adminCreateClient,
    adminGetClients,
    adminGetClientById,
    adminUpdateClient,
    adminDeleteClient,
    adminRestoreClient,
    adminPurgeDeletedClients,
    frontendCreateClient,
    frontendGetClients,
    frontendGetClientById,
    frontendUpdateClient,
    frontendDeleteClient,
    frontendRestoreClient,
    frontendGetClientProjects,
} from "../controllers/client.controller.js";
import { authenticate, authorizeSuperAdmin } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createClientSchema,
    updateClientSchema,
} from "../validations/client.validation.js";

const router = express.Router();

// Admin routes
router.post("/admin/create", authenticate, authorizeSuperAdmin, validate(createClientSchema), adminCreateClient);
router.get("/admin/list", authenticate, authorizeSuperAdmin, adminGetClients);
router.get("/admin/details/:clientId", authenticate, authorizeSuperAdmin, adminGetClientById);
router.get("/admin/details/:clientId/projects", authenticate, authorizeSuperAdmin, frontendGetClientProjects);
router.put("/admin/details/:clientId", authenticate, authorizeSuperAdmin, validate(updateClientSchema), adminUpdateClient);
router.delete("/admin/details/:clientId", authenticate, authorizeSuperAdmin, adminDeleteClient);
router.patch("/admin/restore/:clientId", authenticate, authorizeSuperAdmin, adminRestoreClient);
router.delete("/admin/purge-deleted", authenticate, authorizeSuperAdmin, adminPurgeDeletedClients);

// Frontend routes
router.post("/frontend/create", authenticate, validate(createClientSchema), frontendCreateClient);
router.get("/frontend/list", authenticate, frontendGetClients);
router.get("/frontend/details/:clientId", authenticate, frontendGetClientById);
router.get("/frontend/details/:clientId/projects", authenticate, frontendGetClientProjects);
router.put("/frontend/details/:clientId", authenticate, validate(updateClientSchema), frontendUpdateClient);
router.delete("/frontend/details/:clientId", authenticate, frontendDeleteClient);
router.patch("/frontend/restore/:clientId", authenticate, frontendRestoreClient);

export default router;
