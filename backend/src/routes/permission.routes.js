import express from "express";
import {
    createPermission,
    getPermissions,
    getPermissionById,
    updatePermission,
    deletePermission,
    getPermissionsByModule,
    getUserPermissions,
    updateUserPermissions,
} from "../controllers/permission.controller.js";
import { authenticate } from "../middlewares/auth.js";

const permissionRouter = express.Router();

permissionRouter.post("/create", authenticate, createPermission);
permissionRouter.get("/list", authenticate, getPermissions);
permissionRouter.get("/group-by-module", authenticate, getPermissionsByModule);
permissionRouter.get("/details/:permissionId", authenticate, getPermissionById);
permissionRouter.put("/details/:permissionId", authenticate, updatePermission);
permissionRouter.delete("/details/:permissionId", authenticate, deletePermission);

permissionRouter.get(
    "/:userId",
    authenticate,
    getUserPermissions
);

permissionRouter.put(
    "/:userId",
    authenticate,
    updateUserPermissions
);

export default permissionRouter;