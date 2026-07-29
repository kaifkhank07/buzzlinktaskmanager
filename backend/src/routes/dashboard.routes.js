import express from "express";
import {
    getSuperAdminDashboard,
    getAdminDashboard,
    getEmployeeDashboard,
} from "../controllers/dashboard.controller.js";
import { authenticate } from "../middlewares/auth.js";

const dashboardRouter = express.Router();

// Super Admin Dashboard endpoint
dashboardRouter.get("/super-admin", authenticate, getSuperAdminDashboard);

// Admin Dashboard endpoint
dashboardRouter.get("/admin", authenticate, getAdminDashboard);

// Employee Dashboard endpoint
dashboardRouter.get("/employee", authenticate, getEmployeeDashboard);

export default dashboardRouter;
