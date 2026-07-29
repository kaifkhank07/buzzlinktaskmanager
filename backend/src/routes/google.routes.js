import express from "express";
import {
    adminConnectGoogle,
    adminDisconnectGoogle,
    adminGetConnectionStatus,
    adminGoogleCallback,
    frontendConnectGoogle,
    frontendDisconnectGoogle,
    frontendGetConnectionStatus,
    frontendGoogleCallback,
} from "../controllers/google.controller.js";
import { authenticate } from "../middlewares/auth.js";

const router = express.Router();

// Admin routes
router.get("/admin/connect", authenticate, adminConnectGoogle);
router.get("/admin/callback", adminGoogleCallback);
router.get("/admin/status", authenticate, adminGetConnectionStatus);
router.delete("/admin/disconnect", authenticate, adminDisconnectGoogle);

// Frontend routes
router.get("/frontend/connect", authenticate, frontendConnectGoogle);
router.get("/frontend/callback", frontendGoogleCallback);
router.get("/frontend/status", authenticate, frontendGetConnectionStatus);
router.delete("/frontend/disconnect", authenticate, frontendDisconnectGoogle);

// General callback route matching GOOGLE_REDIRECT_URI
router.get("/callback", adminGoogleCallback);

export default router;
