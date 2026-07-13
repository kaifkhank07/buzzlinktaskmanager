import express from "express";
import {
    createResource,
    getResources,
    getResource,
    updateResource,
    deleteResource,
    restoreResource,
} from "../controllers/resources.controller.js";
import { authenticate } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createResourceSchema,
    updateResourceSchema,
} from "../validations/resources.validation.js";

const resourcesRouter = express.Router();

resourcesRouter.post(
    "/create",
    authenticate,
    validate(createResourceSchema),
    createResource
);

resourcesRouter.get(
    "/list",
    authenticate,
    getResources
);

resourcesRouter.get(
    "/details/:id",
    authenticate,
    getResource
);

resourcesRouter.put(
    "/details/:id",
    authenticate,
    validate(updateResourceSchema),
    updateResource
);

resourcesRouter.delete(
    "/details/:id",
    authenticate,
    deleteResource
);

resourcesRouter.patch(
    "/restore/:id",
    authenticate,
    restoreResource
);

export default resourcesRouter;