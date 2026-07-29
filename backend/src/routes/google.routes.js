import express from "express";
import {
    connectGoogle,
    disconnectGoogle,
    getConnectionStatus,
    googleCallback
} from "../controllers/google.controller.js";
import { authenticate } from "../middlewares/auth.js";

const googleRouter = express.Router();

googleRouter.get("/connect", authenticate, connectGoogle);
googleRouter.get("/callback", googleCallback);
googleRouter.get("/status", authenticate, getConnectionStatus);
googleRouter.delete("/disconnect", authenticate, disconnectGoogle);

export default googleRouter;