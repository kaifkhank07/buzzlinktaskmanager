import express from "express";
import {
    createProject,
    getProjects,
    getProject,
    updateProject,
    deleteProject,
    restoreProject,
    getMyProjects,
} from "../controllers/project.controller.js";
import { authenticate } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createProjectSchema,
    updateProjectSchema,
} from "../validations/project.validation.js";

const projectRouter = express.Router();

projectRouter.post(
    "/create",
    authenticate,
    validate(createProjectSchema),
    createProject
);

projectRouter.get("/list", authenticate, getProjects);

projectRouter.get("/details/:id", authenticate, getProject);

projectRouter.put(
    "/details/:id",
    authenticate,
    validate(updateProjectSchema),
    updateProject
);

projectRouter.delete("/details/:id", authenticate, deleteProject);

projectRouter.patch("/restore/:id", authenticate, restoreProject);

projectRouter.get("/my-projects", authenticate, getMyProjects);

export default projectRouter;