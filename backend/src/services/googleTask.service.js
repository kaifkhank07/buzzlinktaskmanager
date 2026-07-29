import { google } from "googleapis";
import GoogleAccount from "../models/googleaccount.model.js";
import Task from "../models/task.model.js";

const getGoogleClient = async (userId) => {
    const account = await GoogleAccount.findOne({
        user: userId,
        isConnected: true,
    }).select("+accessToken +refreshToken");

    // User hasn't connected Google
    if (!account) {
        return null;
    }

    const auth = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.GOOGLE_REDIRECT_URI
    );

    auth.setCredentials({
        access_token: account.accessToken,
        refresh_token: account.refreshToken,
    });

    // Refresh access token if needed
    if (
        account.expiryDate &&
        new Date(account.expiryDate).getTime() <= Date.now()
    ) {
        const { credentials } = await auth.refreshAccessToken();

        auth.setCredentials(credentials);

        account.accessToken = credentials.access_token;

        if (credentials.expiry_date) {
            account.expiryDate = new Date(credentials.expiry_date);
        }

        if (credentials.refresh_token) {
            account.refreshToken = credentials.refresh_token;
        }

        await account.save();
    }

    return {
        tasks: google.tasks({
            version: "v1",
            auth,
        }),
        account,
    };
};

// Create Google Task
export const createGoogleTask = async (task) => {
    if (!task.assignedTo) return null;

    const client = await getGoogleClient(task.assignedTo);

    if (!client) return null;

    const { tasks, account } = client;

    const response = await tasks.tasks.insert({
        tasklist: account.taskListId || "@default",
        requestBody: {
            title: task.name,
            notes: task.description,
            due: task.dueDate
                ? new Date(task.dueDate).toISOString()
                : undefined,
            status:
                task.status === "completed"
                    ? "completed"
                    : "needsAction",
        },
    });

    return response.data;
};

// Update Google Task
export const updateGoogleTask = async (task) => {
    if (!task.assignedTo || !task.googleTask?.taskId) return null;

    const client = await getGoogleClient(task.assignedTo);

    if (!client) return null;

    const { tasks, account } = client;

    const response = await tasks.tasks.patch({
        tasklist: account.taskListId || "@default",
        task: task.googleTask.taskId,
        requestBody: {
            title: task.name,
            notes: task.description,
            due: task.dueDate
                ? new Date(task.dueDate).toISOString()
                : undefined,
            status:
                task.status === "completed"
                    ? "completed"
                    : "needsAction",
        },
    });

    return response.data;
};

// Complete Google Task
export const completeGoogleTask = async (task) => {
    if (!task.assignedTo || !task.googleTask?.taskId) return null;

    const client = await getGoogleClient(task.assignedTo);

    if (!client) return null;

    const { tasks, account } = client;

    const response = await tasks.tasks.patch({
        tasklist: account.taskListId || "@default",
        task: task.googleTask.taskId,
        requestBody: {
            status: "completed",
        },
    });

    return response.data;
};

// Mark Google Task as Incomplete
export const uncompleteGoogleTask = async (task) => {
    if (!task.assignedTo || !task.googleTask?.taskId) return null;

    const client = await getGoogleClient(task.assignedTo);

    if (!client) return null;

    const { tasks, account } = client;

    const response = await tasks.tasks.patch({
        tasklist: account.taskListId || "@default",
        task: task.googleTask.taskId,
        requestBody: {
            status: "needsAction",
            completed: null,
        },
    });

    return response.data;
};

// Delete Google Task
export const deleteGoogleTask = async (task) => {
    if (!task.assignedTo || !task.googleTask?.taskId) return null;

    const client = await getGoogleClient(task.assignedTo);

    if (!client) return null;

    const { tasks, account } = client;

    await tasks.tasks.delete({
        tasklist: account.taskListId || "@default",
        task: task.googleTask.taskId,
    });

    return true;
};

// Sync all existing tasks that were created/assigned before Google Task connection
export const syncExistingTasksToGoogle = async (userId) => {
    try {
        const tasksToSync = await Task.find({
            assignedTo: userId,
            $or: [
                { "googleTask.enabled": { $ne: true } },
                { "googleTask.taskId": { $in: [null, ""] } },
            ],
        });

        if (tasksToSync.length === 0) {
            return;
        }

        for (const task of tasksToSync) {
            try {
                const googleTask = await createGoogleTask(task);
                if (googleTask) {
                    task.googleTask = {
                        enabled: true,
                        taskId: googleTask.id,
                        taskListId: "@default",
                        etag: googleTask.etag,
                        selfLink: googleTask.selfLink,
                        lastSyncedAt: new Date(),
                        syncStatus: "synced",
                        lastSyncError: "",
                    };
                    await task.save();
                }
            } catch (taskErr) {
                console.error(`Error syncing task ${task._id} to Google Tasks:`, taskErr);
            }
        }
    } catch (err) {
        console.error("Error in syncExistingTasksToGoogle:", err);
    }
};

export { getGoogleClient };