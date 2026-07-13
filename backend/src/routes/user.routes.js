import express from "express";
import {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser,
    login,
    getProfile,
    updateProfile,
    logout,
    restoreUser,
} from "../controllers/user.controller.js";
import { authenticate } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createUserSchema,
    updateUserSchema,
    loginSchema,
} from "../validations/user.validation.js";

const userRouter = express.Router();

userRouter.post("/login", validate(loginSchema), login);
userRouter.post("/logout", logout);
userRouter.get("/profile", authenticate, getProfile);
userRouter.put("/profile", authenticate, updateProfile);

userRouter.post("/create", authenticate, validate(createUserSchema), createUser);

userRouter.get("/list", authenticate, getUsers);

userRouter.get("/details/:userId", authenticate, getUserById);

userRouter.put("/details/:userId", authenticate, validate(updateUserSchema), updateUser);

userRouter.delete("/details/:userId", authenticate, deleteUser);

userRouter.patch("/restore/:userId", authenticate, restoreUser);

export default userRouter;