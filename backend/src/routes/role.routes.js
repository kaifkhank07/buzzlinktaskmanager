import express from "express";
import {
  createRole,
  getRoles,
  getRoleById,
  updateRole,
  deleteRole,
} from "../controllers/role.controller.js";
import validate from "../middlewares/validate.js";
import {
  createRoleSchema,
  updateRoleSchema,
} from "../validations/role.validation.js";
import { authenticate } from "../middlewares/auth.js";

const roleRouter = express.Router();

roleRouter.post("/create", authenticate, validate(createRoleSchema), createRole);

roleRouter.get("/list", authenticate, getRoles);

roleRouter.get("/details/:roleId", authenticate, getRoleById);

roleRouter.put("/details/:roleId", authenticate, validate(updateRoleSchema), updateRole);

roleRouter.delete("/details/:roleId", authenticate, deleteRole);

export default roleRouter;