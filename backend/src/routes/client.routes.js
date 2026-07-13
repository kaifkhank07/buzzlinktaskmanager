import express from "express";
import {
    createClient,
    getClients,
    getClientById,
    updateClient,
    deleteClient,
    restoreClient,
} from "../controllers/client.controller.js";
import validate from "../middlewares/validate.js";
import {
    createClientSchema,
    updateClientSchema,
} from "../validations/client.validation.js";
import { authenticate } from "../middlewares/auth.js";

const clientRouter = express.Router();

clientRouter.post("/create", authenticate, validate(createClientSchema), createClient);

clientRouter.get("/list", authenticate, getClients);

clientRouter.get("/details/:clientId", authenticate, getClientById);

clientRouter.put("/details/:clientId", authenticate, validate(updateClientSchema), updateClient);

clientRouter.delete("/details/:clientId", authenticate, deleteClient);

clientRouter.patch("/restore/:clientId", authenticate, restoreClient);

export default clientRouter;