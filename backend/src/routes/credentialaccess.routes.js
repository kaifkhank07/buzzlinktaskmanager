import express from "express";
import {
    adminCreateCredentialAccess,
    adminGetCredentialAccesses,
    adminGetCredentialAccessById,
    adminUpdateCredentialAccess,
    adminRevokeCredentialAccess,
    adminDeleteCredentialAccess,
    frontendCreateCredentialAccess,
    frontendGetCredentialAccesses,
    frontendGetCredentialAccessById,
    frontendUpdateCredentialAccess,
    frontendRevokeCredentialAccess,
    frontendDeleteCredentialAccess,
    frontendGetMyCredentialAccesses,
} from "../controllers/credentialaccess.controller.js";
import {
    authenticate,
    authorizeSuperAdmin,
    authenticateActiveUser,
    authorizePermission,
} from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createCredentialAccessValidation,
    updateCredentialAccessValidation,
    revokeCredentialAccessValidation,
    credentialAccessIdValidation,
} from "../validations/credentialaccess.validation.js";

const router = express.Router();

// Admin routes
router.post("/admin/create", authenticate, authorizeSuperAdmin, validate(createCredentialAccessValidation), adminCreateCredentialAccess);
router.get("/admin/list", authenticate, authorizeSuperAdmin, adminGetCredentialAccesses);
router.get("/admin/details/:id", authenticate, authorizeSuperAdmin, validate(credentialAccessIdValidation), adminGetCredentialAccessById);
router.put("/admin/update/:id", authenticate, authorizeSuperAdmin, validate(credentialAccessIdValidation), validate(updateCredentialAccessValidation), adminUpdateCredentialAccess);
router.patch("/admin/revoke/:id", authenticate, authorizeSuperAdmin, validate(credentialAccessIdValidation), validate(revokeCredentialAccessValidation), adminRevokeCredentialAccess);
router.delete("/admin/delete/:id", authenticate, authorizeSuperAdmin, validate(credentialAccessIdValidation), adminDeleteCredentialAccess);

// Frontend routes
router.post("/frontend/create", authenticate, authorizePermission("create_credential"), validate(createCredentialAccessValidation), frontendCreateCredentialAccess);
router.get("/frontend/list", authenticate, authorizePermission("create_credential"), frontendGetCredentialAccesses);
router.get("/frontend/details/:id", authenticate, authorizePermission("create_credential"), validate(credentialAccessIdValidation), frontendGetCredentialAccessById);
router.put("/frontend/update/:id", authenticate, authorizePermission("create_credential"), validate(credentialAccessIdValidation), validate(updateCredentialAccessValidation), frontendUpdateCredentialAccess);
router.patch("/frontend/revoke/:id", authenticate, authorizePermission("create_credential"), validate(credentialAccessIdValidation), validate(revokeCredentialAccessValidation), frontendRevokeCredentialAccess);
router.delete("/frontend/delete/:id", authenticate, authorizePermission("create_credential"), validate(credentialAccessIdValidation), frontendDeleteCredentialAccess);
router.get("/frontend/my-credentials", authenticate, authenticateActiveUser, frontendGetMyCredentialAccesses);

export default router;
