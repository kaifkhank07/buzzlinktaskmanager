import express from "express";
import {
    adminCreatePermission,
    adminGetPermissions,
    adminGetPermissionById,
    adminUpdatePermission,
    adminDeletePermission,
    adminGetPermissionsByModule,
    adminGetUserPermissions,
    adminUpdateUserPermissions,
    frontendCreatePermission,
    frontendGetPermissions,
    frontendGetPermissionById,
    frontendUpdatePermission,
    frontendDeletePermission,
    frontendGetPermissionsByModule,
    frontendGetUserPermissions,
    frontendUpdateUserPermissions,
} from "../controllers/permission.controller.js";
import { authenticate, authorizeSuperAdmin } from "../middlewares/auth.js";

const router = express.Router();

// Admin routes
router.post("/admin/create", authenticate, authorizeSuperAdmin, adminCreatePermission);
router.get("/admin/list", authenticate, authorizeSuperAdmin, adminGetPermissions);
router.get("/admin/group-by-module", authenticate, authorizeSuperAdmin, adminGetPermissionsByModule);
router.get("/admin/details/:permissionId", authenticate, authorizeSuperAdmin, adminGetPermissionById);
router.put("/admin/details/:permissionId", authenticate, authorizeSuperAdmin, adminUpdatePermission);
router.delete("/admin/details/:permissionId", authenticate, authorizeSuperAdmin, adminDeletePermission);
router.get("/admin/:userId", authenticate, authorizeSuperAdmin, adminGetUserPermissions);
router.put("/admin/:userId", authenticate, authorizeSuperAdmin, adminUpdateUserPermissions);

// Frontend routes
router.post("/frontend/create", authenticate, frontendCreatePermission);
router.get("/frontend/list", authenticate, frontendGetPermissions);
router.get("/frontend/group-by-module", authenticate, frontendGetPermissionsByModule);
router.get("/frontend/details/:permissionId", authenticate, frontendGetPermissionById);
router.put("/frontend/details/:permissionId", authenticate, frontendUpdatePermission);
router.delete("/frontend/details/:permissionId", authenticate, frontendDeletePermission);
router.get("/frontend/:userId", authenticate, frontendGetUserPermissions);
router.put("/frontend/:userId", authenticate, frontendUpdateUserPermissions);

export default router;
