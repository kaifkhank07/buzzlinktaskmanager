import express from "express";
import {
    adminCreateCredential,
    adminGetCredentials,
    adminGetCredentialById,
    adminUpdateCredential,
    adminDeleteCredential,
    adminCreateMultipleCredentials,
    adminDecryptCredentialPassword,
    adminDownloadEnvFile,
    frontendCreateCredential,
    frontendGetCredentials,
    frontendGetCredentialById,
    frontendUpdateCredential,
    frontendDeleteCredential,
    frontendCreateMultipleCredentials,
    frontendDownloadEnvFile,
} from "../controllers/credential.controller.js";
import {
    authenticate,
    authorizeSuperAdmin,
    authenticateActiveUser,
    authorizePermission,
} from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import { uploadEnvFile } from "../middlewares/envUpload.js";
import {
    createCredentialSchema,
    createMultipleCredentialSchema,
    updateCredentialSchema,
} from "../validations/credential.validation.js";

const router = express.Router();

// Admin routes
router.post("/admin/create", authenticate, authorizeSuperAdmin, uploadEnvFile, validate(createCredentialSchema), adminCreateCredential);
router.post("/admin/bulk-create", authenticate, authorizeSuperAdmin, validate(createMultipleCredentialSchema), adminCreateMultipleCredentials);
router.get("/admin/list", authenticate, authorizeSuperAdmin, adminGetCredentials);
router.get("/admin/details/:id", authenticate, authorizeSuperAdmin, adminGetCredentialById);
router.get("/admin/decrypt-password/:id", authenticate, authorizeSuperAdmin, adminDecryptCredentialPassword);
router.get("/admin/env-download/:id", authenticate, authorizeSuperAdmin, adminDownloadEnvFile);
router.put("/admin/details/:id", authenticate, authorizeSuperAdmin, uploadEnvFile, validate(updateCredentialSchema), adminUpdateCredential);
router.delete("/admin/details/:id", authenticate, authorizeSuperAdmin, adminDeleteCredential);

// Frontend routes
router.post("/frontend/create", authenticate, authorizePermission("create_credential"), uploadEnvFile, validate(createCredentialSchema), frontendCreateCredential);
router.post("/frontend/bulk-create", authenticate, authorizePermission("create_credential"), validate(createMultipleCredentialSchema), frontendCreateMultipleCredentials);
router.get("/frontend/list", authenticate, authorizePermission("create_credential"), frontendGetCredentials);
router.get("/frontend/details/:id", authenticate, authorizePermission("create_credential"), frontendGetCredentialById);
router.get("/frontend/env-download/:id", authenticate, authenticateActiveUser, frontendDownloadEnvFile);
router.put("/frontend/details/:id", authenticate, authorizePermission("create_credential"), uploadEnvFile, validate(updateCredentialSchema), frontendUpdateCredential);
router.delete("/frontend/details/:id", authenticate, authorizePermission("create_credential"), frontendDeleteCredential);

export default router;
