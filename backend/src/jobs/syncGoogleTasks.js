import cron from "node-cron";
import GoogleAccount from "../models/googleaccount.model.js";
import Task from "../models/task.model.js";
import { getGoogleClient } from "../services/googleTask.service.js";

// Perform Google Tasks -> Platform status synchronization
export const syncGoogleTasks = async () => {
    try {
        console.log("[SyncJob] Starting Google Tasks sync...");

        // Fetch all connected Google accounts
        const connectedAccounts = await GoogleAccount.find({ isConnected: true });
        console.log(`[SyncJob] Found ${connectedAccounts.length} connected accounts.`);

        for (const account of connectedAccounts) {
            const userId = account.user;

            // Fetch local tasks that need syncing for this user
            const localTasks = await Task.find({
                assignedTo: userId,
                "googleTask.enabled": true,
                "googleTask.taskId": { $ne: null },
                isDeleted: false,
            });

            if (localTasks.length === 0) {
                continue; // No tasks configured for Google Tasks sync for this user
            }

            try {
                // Get authenticated google client
                const client = await getGoogleClient(userId);
                if (!client) {
                    throw new Error("Could not authenticate Google client");
                }

                const { tasks, account: googleAccount } = client;

                // Fetch Google Tasks list from user's configured list
                const response = await tasks.tasks.list({
                    tasklist: googleAccount.taskListId || "@default",
                    showCompleted: true,
                    showHidden: true,
                });

                const googleTasksList = response.data.items || [];
                const googleTasksMap = new Map();
                for (const gt of googleTasksList) {
                    googleTasksMap.set(gt.id, gt);
                }

                for (const localTask of localTasks) {
                    try {
                        const taskId = localTask.googleTask.taskId;
                        const googleTask = googleTasksMap.get(taskId);

                        if (!googleTask) {
                            // Task doesn't exist on Google Tasks list anymore, skip
                            continue;
                        }

                        const googleStatus = googleTask.status; // 'completed' or 'needsAction'
                        const localStatus = localTask.status;
                        let statusChanged = false;

                        if (googleStatus === "completed" && localStatus !== "completed") {
                            const previousStatus = localStatus;
                            localTask.status = "completed";
                            localTask.completedDate = googleTask.completed
                                ? new Date(googleTask.completed)
                                : new Date();

                            // Add status history entry
                            localTask.statusHistory.push({
                                from: previousStatus,
                                to: "completed",
                                changedBy: null,
                                message: "Synced from Google Tasks",
                                changedAt: new Date()
                            });

                            statusChanged = true;
                        } else if (googleStatus === "needsAction" && localStatus === "completed") {
                            // Default back to appropriate incomplete status from history
                            let targetStatus = "to-do";
                            if (localTask.statusHistory && localTask.statusHistory.length > 0) {
                                for (let i = localTask.statusHistory.length - 1; i >= 0; i--) {
                                    const entry = localTask.statusHistory[i];
                                    if (entry.to && entry.to !== "completed") {
                                        targetStatus = entry.to;
                                        break;
                                    }
                                    if (entry.from && entry.from !== "completed") {
                                        targetStatus = entry.from;
                                        break;
                                    }
                                }
                            }

                            localTask.status = targetStatus;
                            localTask.completedDate = null;

                            // Add status history entry
                            localTask.statusHistory.push({
                                from: "completed",
                                to: targetStatus,
                                changedBy: null,
                                message: "Synced from Google Tasks",
                                changedAt: new Date()
                            });

                            statusChanged = true;
                        }

                        // Only update MongoDB when the completion status has actually changed,
                        // or if we need to clear previous failure status.
                        if (statusChanged) {
                            localTask.googleTask.lastSyncedAt = new Date();
                            localTask.googleTask.syncStatus = "synced";
                            localTask.googleTask.lastSyncError = "";

                            // Prevent Sync Loops flag
                            localTask.skipSync = true;

                            await localTask.save();
                            console.log(`[SyncJob] Synced task ${localTask._id} to status: ${localTask.status}`);
                        }
                    } catch (taskError) {
                        console.error(`[SyncJob] Error syncing task ${localTask._id}:`, taskError.message);
                        localTask.googleTask.syncStatus = "failed";
                        localTask.googleTask.lastSyncError = taskError.message;
                        localTask.skipSync = true;
                        await localTask.save();
                    }
                }
            } catch (accountError) {
                console.error(`[SyncJob] Error processing account for user ${userId}:`, accountError.message);

                // Update all enabled tasks for this user to failed sync status
                for (const localTask of localTasks) {
                    try {
                        localTask.googleTask.syncStatus = "failed";
                        localTask.googleTask.lastSyncError = accountError.message;
                        localTask.skipSync = true;
                        await localTask.save();
                    } catch (saveError) {
                        console.error(`[SyncJob] Error updating task ${localTask._id} failure state:`, saveError.message);
                    }
                }
            }
        }

        console.log("[SyncJob] Google Tasks sync completed.");
    } catch (globalError) {
        console.error("[SyncJob] Global error in syncGoogleTasks:", globalError.message);
    }
};

// Used for VPS/PM2 deployments only.
// Vercel Serverless does not support long-running node-cron processes.
//
// export const startGoogleTasksSyncCron = () => {
//     // Run every hour
//     cron.schedule("0 * * * *", async () => {
//         await syncGoogleTasks();
//     });
//     console.log("[SyncJob] Google Tasks Sync Cron scheduled to run every hour.");
// };
