import express from "express";
import {
    createCredential,
    getCredentials,
    getCredential,
    updateCredential,
    deleteCredential,
    createMultipleCredentials,
    decryptCredentialPassword,
} from "../controllers/credential.controller.js";
import { authenticate, authorizeSuperAdmin } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { createCredentialSchema, createMultipleCredentialSchema, updateCredentialSchema } from "../validations/credential.validation.js";

const credentialRouter = express.Router();

credentialRouter.post(
    "/create",
    authenticate,
    validate(createCredentialSchema),
    createCredential
);

credentialRouter.post(
    "/bulk-create",
    authenticate,
    validate(createMultipleCredentialSchema),
    createMultipleCredentials
);

credentialRouter.get("/list", authenticate, getCredentials);

credentialRouter.get("/details/:id", getCredential);

credentialRouter.get("/decrypt-password/:id", authenticate, authorizeSuperAdmin, decryptCredentialPassword);

credentialRouter.put(
    "/details/:id",
    authenticate,
    validate(updateCredentialSchema),
    updateCredential
);

credentialRouter.delete("/details/:id", authenticate, deleteCredential);

export default credentialRouter;