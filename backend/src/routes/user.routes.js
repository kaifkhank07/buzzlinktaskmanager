import express from "express";
import {
    adminCreateUser,
    adminGetUsers,
    adminGetUserById,
    adminUpdateUser,
    adminDeleteUser,
    adminRestoreUser,
    adminDecryptUserPassword,
    login,
    refreshToken,
    logout,
    logoutAllDevices,
    getProfile,
    updateProfile,
    forgotPassword,
    verifyForgotPasswordOtp,
    resetPassword,
    frontendCreateUser,
    frontendGetUsers,
    frontendGetUserById,
    frontendUpdateUser,
    frontendDeleteUser,
    frontendRestoreUser,
    frontendGetUserTasks,
    frontendGetUserCredentials,
} from "../controllers/user.controller.js";
import validate from "../middlewares/validate.js";
import { authenticate } from "../middlewares/auth.js";
import {
    createUserSchema,
    updateUserSchema,
    loginSchema,
    forgotPasswordSchema,
    verifyForgotPasswordOtpSchema,
    resetPasswordSchema,
} from "../validations/user.validation.js";

const router = express.Router();

// --- Admin Auth and User Management Routes ---
router.post("/admin/login", validate(loginSchema), login);
router.post("/admin/refresh", refreshToken);
router.post("/admin/logout", logout);
router.post("/admin/logout-all", authenticate, logoutAllDevices);
router.get("/admin/profile", authenticate, getProfile);
router.put("/admin/profile", authenticate, updateProfile);

router.post("/admin/forgot-password", validate(forgotPasswordSchema), forgotPassword);
router.post("/admin/verify-forgot-password-otp", validate(verifyForgotPasswordOtpSchema), verifyForgotPasswordOtp);
router.post("/admin/reset-password", validate(resetPasswordSchema), resetPassword);

router.get("/admin/decrypt-password/:userId", authenticate, adminDecryptUserPassword);
router.post("/admin/create", authenticate, validate(createUserSchema), adminCreateUser);
router.get("/admin/list", authenticate, adminGetUsers);
router.get("/admin/details/:userId", authenticate, adminGetUserById);
router.get("/admin/details/:userId/tasks", authenticate, frontendGetUserTasks);
router.get("/admin/details/:userId/credentials", authenticate, frontendGetUserCredentials);
router.put("/admin/details/:userId", authenticate, validate(updateUserSchema), adminUpdateUser);
router.delete("/admin/details/:userId", authenticate, adminDeleteUser);
router.patch("/admin/restore/:userId", authenticate, adminRestoreUser);


// --- Frontend Auth and User Management Routes ---
router.post("/frontend/login", validate(loginSchema), login);
router.post("/frontend/refresh", refreshToken);
router.post("/frontend/logout", logout);
router.post("/frontend/logout-all", authenticate, logoutAllDevices);
router.get("/frontend/profile", authenticate, getProfile);
router.put("/frontend/profile", authenticate, updateProfile);

router.post("/frontend/forgot-password", validate(forgotPasswordSchema), forgotPassword);
router.post("/frontend/verify-forgot-password-otp", validate(verifyForgotPasswordOtpSchema), verifyForgotPasswordOtp);
router.post("/frontend/reset-password", validate(resetPasswordSchema), resetPassword);

router.post("/frontend/create", authenticate, validate(createUserSchema), frontendCreateUser);
router.get("/frontend/list", authenticate, frontendGetUsers);
router.get("/frontend/details/:userId", authenticate, frontendGetUserById);
router.get("/frontend/details/:userId/tasks", authenticate, frontendGetUserTasks);
router.get("/frontend/details/:userId/credentials", authenticate, frontendGetUserCredentials);
router.put("/frontend/details/:userId", authenticate, validate(updateUserSchema), frontendUpdateUser);
router.delete("/frontend/details/:userId", authenticate, frontendDeleteUser);
router.patch("/frontend/restore/:userId", authenticate, frontendRestoreUser);

export default router;
