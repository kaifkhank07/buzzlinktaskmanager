import express from "express";
import {
  adminCreateRole,
  adminGetRoles,
  adminGetRoleById,
  adminUpdateRole,
  adminDeleteRole,
  frontendGetRoles,
} from "../controllers/role.controller.js";
import { authenticate, authorizeSuperAdmin } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
  createRoleSchema,
  updateRoleSchema,
} from "../validations/role.validation.js";

const router = express.Router();

// Admin routes
router.post("/admin/create", authenticate, authorizeSuperAdmin, validate(createRoleSchema), adminCreateRole);
router.get("/admin/list", authenticate, authorizeSuperAdmin, adminGetRoles);
router.get("/admin/details/:roleId", authenticate, authorizeSuperAdmin, adminGetRoleById);
router.put("/admin/details/:roleId", authenticate, authorizeSuperAdmin, validate(updateRoleSchema), adminUpdateRole);
router.delete("/admin/details/:roleId", authenticate, authorizeSuperAdmin, adminDeleteRole);

// Frontend routes
router.get("/frontend/list", authenticate, frontendGetRoles);

export default router;
