import express from "express";
import { syncGoogleTasks } from "../jobs/syncGoogleTasks.js";

const cronRouter = express.Router();

cronRouter.get("/google-tasks-sync", async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        const expectedHeader = `Bearer ${process.env.CRON_SECRET}`;

        if (!authHeader || authHeader !== expectedHeader) {
            console.warn("[Cron] Unauthorized cron trigger attempt.");
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }

        console.log("[Cron] Authorized cron trigger request received. Starting sync...");
        await syncGoogleTasks();

        res.status(200).json({
            success: true,
            message: "Google Tasks sync completed successfully.",
        });
    } catch (error) {
        console.error("[Cron] Google Tasks sync endpoint error:", error.message);
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
});

export default cronRouter;
