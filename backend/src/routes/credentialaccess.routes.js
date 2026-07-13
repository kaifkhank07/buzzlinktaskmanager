import express from "express";
import {
    createCredentialAccess,
    getCredentialAccesses,
    getCredentialAccess,
    updateCredentialAccess,
    revokeCredentialAccess,
    deleteCredentialAccess,
    getMyCredentialAccesses,
} from "../controllers/credentialaccess.controller.js";
import validate from "../middlewares/validate.js";
import {
    createCredentialAccessValidation,
    updateCredentialAccessValidation,
    revokeCredentialAccessValidation,
    credentialAccessIdValidation,
} from "../validations/credentialaccess.validation.js";
import { authenticate } from "../middlewares/auth.js";

const credentialAccessRouter = express.Router();

credentialAccessRouter.post(
    "/create",
    authenticate,
    validate(createCredentialAccessValidation),
    createCredentialAccess
);

credentialAccessRouter.get(
    "/list",
    authenticate,
    getCredentialAccesses
);

credentialAccessRouter.get(
    "/details/:id",
    validate(credentialAccessIdValidation),
    getCredentialAccess
);

credentialAccessRouter.put(
    "/update/:id",
    authenticate,
    validate(credentialAccessIdValidation),
    validate(updateCredentialAccessValidation),
    updateCredentialAccess
);

credentialAccessRouter.patch(
    "/revoke/:id",
    authenticate,
    validate(credentialAccessIdValidation),
    validate(revokeCredentialAccessValidation),
    revokeCredentialAccess
);

credentialAccessRouter.delete(
    "/delete/:id",
    authenticate,
    validate(credentialAccessIdValidation),
    deleteCredentialAccess
);

credentialAccessRouter.get(
    "/my-credentials",
    authenticate,
    getMyCredentialAccesses
);

export default credentialAccessRouter;