import express from "express";
import {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    login,
    refreshToken,
    getProfile,
    updateProfile,
    logout,
    logoutAllDevices,
    restoreUser,
    forgotPassword,
    verifyForgotPasswordOtp,
    resetPassword,
    decryptUserPassword,
} from "../controllers/user.controller.js";
import { authenticate, authorizeSuperAdmin } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createUserSchema,
    updateUserSchema,
    loginSchema,
    forgotPasswordSchema,
    verifyForgotPasswordOtpSchema,
    resetPasswordSchema,
} from "../validations/user.validation.js";

const userRouter = express.Router();

userRouter.post("/login", validate(loginSchema), login);
userRouter.post("/refresh", refreshToken);
userRouter.post("/logout", logout);
userRouter.post("/logout-all", authenticate, logoutAllDevices);
userRouter.get("/profile", authenticate, getProfile);
userRouter.put("/profile", authenticate, updateProfile);

userRouter.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
userRouter.post("/verify-forgot-password-otp", validate(verifyForgotPasswordOtpSchema), verifyForgotPasswordOtp);
userRouter.post("/reset-password", validate(resetPasswordSchema), resetPassword);

userRouter.get("/decrypt-password/:userId", authenticate, authorizeSuperAdmin, decryptUserPassword);

userRouter.post("/create", authenticate, validate(createUserSchema), createUser);

userRouter.get("/list", authenticate, getUsers);

userRouter.get("/details/:userId", authenticate, getUserById);

userRouter.put("/details/:userId", authenticate, validate(updateUserSchema), updateUser);

userRouter.delete("/details/:userId", authenticate, deleteUser);

userRouter.patch("/restore/:userId", authenticate, restoreUser);

export default userRouter;