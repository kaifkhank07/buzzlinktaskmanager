import Task from "../models/task.model.js";
import Project from "../models/project.model.js";
import User from "../models/user.model.js";
import { completeGoogleTask, createGoogleTask, deleteGoogleTask, uncompleteGoogleTask, updateGoogleTask } from "../services/googleTask.service.js";
import xlsx from "xlsx";
import path from "path";
import fs from "fs";
import { exportToFormat, mapTasksForExport } from "../services/export.service.js";

// ===========================
// Super Admin APIs
// ===========================

// Create Task
export const adminCreateTask = async (req, res) => {
    try {
        const {
            name,
            description,
            priority,
            status,
            dueDate,
            project,
            assignedTo,
            completedDate,
        } = req.body;

        const task = await Task.create({
            name,
            description,
            priority,
            status,
            dueDate,
            project,
            assignedTo,
            completedDate,
            createdBy: req.user.userId,
        });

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
        } catch (error) {
            task.googleTask.enabled = true;
            task.googleTask.syncStatus = "failed";
            task.googleTask.lastSyncError = error.message;

            await task.save();
        }

        res.status(201).json({
            success: true,
            message: "Task created successfully.",
            data: task,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Tasks
export const adminGetTasks = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const {
            search = "",
            status = "",
            priority = "",
            project = "",
            customerId = "",
            isDeleted,
        } = req.query;

        const filter = {};

        if (search) {
            filter.name = {
                $regex: search,
                $options: "i",
            };
        }

        if (status) filter.status = status;

        if (priority) filter.priority = priority;

        if (isDeleted !== undefined) {
            filter.isDeleted = isDeleted === "true";
        }

        if (customerId) {
            const projects = await Project.find(
                { customer: customerId },
                "_id"
            );

            const projectIds = projects.map((p) => p._id);

            if (project) {
                if (projectIds.some((id) => id.toString() === project)) {
                    filter.project = project;
                } else {
                    filter.project = null;
                }
            } else {
                filter.project = { $in: projectIds };
            }
        } else if (project) {
            filter.project = project;
        }

        const tasks = await Task.find(filter)
            .populate("project", "name")
            .populate("assignedTo", "name email")
            .populate("reviewBy", "name email")
            .populate("createdBy", "name")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalTasks = await Task.countDocuments(filter);

        res.json({
            success: true,
            data: tasks,
            totalTasks,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Single Task
export const adminGetTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate("project")
            .populate("assignedTo")
            .populate("reviewBy")
            .populate("createdBy");

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        res.json({
            success: true,
            data: task,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Task
export const adminUpdateTask = async (req, res) => {
    try {
        const {
            name,
            description,
            priority,
            dueDate,
            project,
            assignedTo,
            completedDate,
        } = req.body;

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        task.name = name ?? task.name;
        task.description = description ?? task.description;
        task.priority = priority ?? task.priority;
        task.dueDate = dueDate ?? task.dueDate;
        task.project = project ?? task.project;
        task.assignedTo = assignedTo ?? task.assignedTo;
        task.completedDate = completedDate ?? task.completedDate;

        await task.save();

        try {
            if (task.googleTask?.taskId) {
                const googleTask = await updateGoogleTask(task);

                task.googleTask.etag = googleTask.etag;
                task.googleTask.selfLink = googleTask.selfLink;
                task.googleTask.syncStatus = "synced";
                task.googleTask.lastSyncedAt = new Date();
                task.googleTask.lastSyncError = "";

                await task.save();
            }
        } catch (error) {
            task.googleTask.syncStatus = "failed";
            task.googleTask.lastSyncError = error.message;

            await task.save();
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully.",
            data: task,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Task Status
export const adminUpdateTaskStatus = async (req, res) => {
    try {
        const { status, message } = req.body;

        const task = await Task.findById(req.params.id);
        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        const previousStatus = task.status;

        task.statusHistory.push({
            from: task.status,
            to: status,
            changedBy: req.user.userId,
            message,
        });

        task.status = status;

        try {
            if (task.googleTask?.taskId) {
                if (status === "completed") {
                    task.completedDate = new Date();
                    await completeGoogleTask(task);
                } else {
                    task.completedDate = null;
                    if (previousStatus === "completed") {
                        await uncompleteGoogleTask(task);
                    }
                }

                task.googleTask.syncStatus = "synced";
                task.googleTask.lastSyncedAt = new Date();
                task.googleTask.lastSyncError = "";
            }
        } catch (error) {
            task.googleTask.syncStatus = "failed";
            task.googleTask.lastSyncError = error.message;
        }

        await task.save();

        res.json({
            success: true,
            message: "Task status updated successfully.",
            data: task,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Task
export const adminDeleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        try {
            if (task.googleTask?.taskId) {
                await deleteGoogleTask(task);
            }
        } catch (error) {
            console.error("Google Task Delete Error:", error.message);
        }

        task.isDeleted = true;
        task.deletedAt = new Date();
        task.deletedBy = req.user.userId;

        await task.save();

        res.json({
            success: true,
            message: "Task deleted successfully.",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Restore Task
export const adminRestoreTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        task.isDeleted = false;
        task.deletedAt = null;
        task.deletedBy = null;

        await task.save();

        res.json({
            success: true,
            message: "Task restored successfully.",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Permanently Delete All Soft-Deleted Tasks
export const adminPurgeDeletedTasks = async (req, res) => {
    try {
        const result = await Task.deleteMany({ isDeleted: true });

        res.json({
            success: true,
            message: `${result.deletedCount} deleted task(s) permanently removed.`,
            deletedCount: result.deletedCount,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ===========================
// Frontend APIs (Admin/Employee)
// ===========================

// Create Task (Frontend)
export const frontendCreateTask = async (req, res) => {
    try {
        const {
            name,
            description,
            priority,
            status,
            dueDate,
            project,
            assignedTo,
            reviewBy,
            completedDate,
        } = req.body;

        // Force Tenant Isolation: Check if project belongs to customer
        const projectDoc = await Project.findOne({ _id: project, customer: req.user.customer });
        if (!projectDoc) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized project access.",
            });
        }

        // Validate assignedTo belongs to the authenticated customer and is not deleted
        if (assignedTo) {
            const assignedUser = await User.findOne({ _id: assignedTo, customer: req.user.customer, isDeleted: false });
            if (!assignedUser) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized user assignment (assignedTo).",
                });
            }
        }

        // Validate reviewBy belongs to the authenticated customer and is not deleted
        if (reviewBy) {
            const reviewUser = await User.findOne({ _id: reviewBy, customer: req.user.customer, isDeleted: false });
            if (!reviewUser) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized user assignment (reviewBy).",
                });
            }
        }

        const task = await Task.create({
            name,
            description,
            priority,
            status,
            dueDate,
            project,
            assignedTo,
            reviewBy,
            completedDate,
            createdBy: req.user.userId,
        });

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
        } catch (error) {
            task.googleTask.enabled = true;
            task.googleTask.syncStatus = "failed";
            task.googleTask.lastSyncError = error.message;

            await task.save();
        }

        res.status(201).json({
            success: true,
            message: "Task created successfully.",
            data: task,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Tasks (Frontend)
export const frontendGetTasks = async (req, res) => {
    try {
        const {
            search = "",
            status = "",
            priority = "",
            project = "",
            isDeleted,
            overdue,
            pagination,
            assignedTo,
        } = req.query;

        const paginate = pagination !== "false";
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Force Tenant Isolation: Get all projects belonging to customer
        const projects = await Project.find({ customer: req.user.customer }, "_id");
        const projectIds = projects.map((p) => p._id);

        const filter = {};

        if (search) {
            filter.name = {
                $regex: search,
                $options: "i",
            };
        }

        if (status) filter.status = status;

        if (priority) filter.priority = priority;

        if (assignedTo) filter.assignedTo = assignedTo;

        if (isDeleted !== undefined) {
            filter.isDeleted = isDeleted === "true";
        }

        if (overdue === "true") {
            filter.status = { $ne: "completed" };
            // filter.dueDate = { $lt: new Date() };
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            filter.dueDate = { $lt: today };
        }

        if (project) {
            // ensure selected project belongs to customer
            if (projectIds.some((id) => id.toString() === project)) {
                filter.project = project;
            } else {
                filter.project = null;
            }
        } else {
            filter.project = { $in: projectIds };
        }

        let tasksQuery = Task.find(filter)
            .populate("project", "name")
            .populate("assignedTo", "name email")
            .populate("reviewBy", "name email")
            .populate("createdBy", "name")
            .sort({ createdAt: -1 });

        if (paginate) {
            tasksQuery = tasksQuery.skip(skip).limit(limit);
        }

        const tasks = await tasksQuery;

        const totalTasks = await Task.countDocuments(filter);

        res.json({
            success: true,
            data: tasks,
            totalTasks,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Single Task (Frontend)
export const frontendGetTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate("project")
            .populate("assignedTo")
            .populate("reviewBy")
            .populate("createdBy");

        // Force Tenant Isolation
        if (!task || !task.project || task.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        res.json({
            success: true,
            data: task,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Task (Frontend)
export const frontendUpdateTask = async (req, res) => {
    try {
        const {
            name,
            description,
            priority,
            dueDate,
            project,
            assignedTo,
            reviewBy,
            completedDate,
        } = req.body;

        const task = await Task.findById(req.params.id).populate("project");

        // Force Tenant Isolation
        if (!task || !task.project || task.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        // If target project is changing, verify that the new project also belongs to user's customer
        if (project && project !== task.project._id.toString()) {
            const projectDoc = await Project.findOne({ _id: project, customer: req.user.customer });
            if (!projectDoc) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized project access.",
                });
            }
        }

        // Validate assignedTo belongs to the authenticated customer and is not deleted
        if (assignedTo !== undefined) {
            if (assignedTo && assignedTo !== "") {
                const assignedUser = await User.findOne({ _id: assignedTo, customer: req.user.customer, isDeleted: false });
                if (!assignedUser) {
                    return res.status(403).json({
                        success: false,
                        message: "Unauthorized user assignment (assignedTo).",
                    });
                }
                task.assignedTo = assignedTo;
            } else {
                task.assignedTo = undefined;
            }
        }

        // Validate reviewBy belongs to the authenticated customer and is not deleted
        if (reviewBy !== undefined) {
            if (reviewBy && reviewBy !== "") {
                const reviewUser = await User.findOne({ _id: reviewBy, customer: req.user.customer, isDeleted: false });
                if (!reviewUser) {
                    return res.status(403).json({
                        success: false,
                        message: "Unauthorized user assignment (reviewBy).",
                    });
                }
                task.reviewBy = reviewBy;
            } else {
                task.reviewBy = undefined;
            }
        }

        task.name = name ?? task.name;
        task.description = description ?? task.description;
        task.priority = priority ?? task.priority;
        task.dueDate = dueDate ?? task.dueDate;
        task.project = project ?? task.project;
        task.completedDate = completedDate ?? task.completedDate;

        await task.save();

        try {
            if (task.googleTask?.taskId) {
                const googleTask = await updateGoogleTask(task);

                task.googleTask.etag = googleTask.etag;
                task.googleTask.selfLink = googleTask.selfLink;
                task.googleTask.syncStatus = "synced";
                task.googleTask.lastSyncedAt = new Date();
                task.googleTask.lastSyncError = "";

                await task.save();
            }
        } catch (error) {
            task.googleTask.syncStatus = "failed";
            task.googleTask.lastSyncError = error.message;

            await task.save();
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully.",
            data: task,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Task Status (Frontend)
export const frontendUpdateTaskStatus = async (req, res) => {
    try {
        const { status, message } = req.body;

        const task = await Task.findById(req.params.id).populate("project");

        // Force Tenant Isolation
        if (!task || !task.project || task.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        const previousStatus = task.status;

        task.statusHistory.push({
            from: task.status,
            to: status,
            changedBy: req.user.userId,
            message,
        });

        task.status = status;

        try {
            if (task.googleTask?.taskId) {
                if (status === "completed") {
                    task.completedDate = new Date();
                    await completeGoogleTask(task);
                } else {
                    task.completedDate = null;
                    if (previousStatus === "completed") {
                        await uncompleteGoogleTask(task);
                    }
                }

                task.googleTask.syncStatus = "synced";
                task.googleTask.lastSyncedAt = new Date();
                task.googleTask.lastSyncError = "";
            }
        } catch (error) {
            task.googleTask.syncStatus = "failed";
            task.googleTask.lastSyncError = error.message;
        }

        await task.save();

        res.json({
            success: true,
            message: "Task status updated successfully.",
            data: task,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Task (Frontend)
export const frontendDeleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id).populate("project");

        // Force Tenant Isolation
        if (!task || !task.project || task.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        try {
            if (task.googleTask?.taskId) {
                await deleteGoogleTask(task);
            }
        } catch (error) {
            console.error("Google Task Delete Error:", error.message);
        }

        task.isDeleted = true;
        task.deletedAt = new Date();
        task.deletedBy = req.user.userId;

        await task.save();

        res.json({
            success: true,
            message: "Task deleted successfully.",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Restore Task (Frontend)
export const frontendRestoreTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id).populate("project");

        // Force Tenant Isolation
        if (!task || !task.project || task.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        task.isDeleted = false;
        task.deletedAt = null;
        task.deletedBy = null;

        await task.save();

        res.json({
            success: true,
            message: "Task restored successfully.",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get My Tasks (Frontend)
export const frontendGetMyTasks = async (req, res) => {
    try {
        const {
            search = "",
            project = "",
            status = "",
            dueDate = "",
            assignedDate = "",
            sortBy = "createdAt",
            order = "desc",
            isDeleted,
            overdue,
            pagination,
        } = req.query;

        const paginate = pagination !== "false";
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Force Tenant Isolation: Only retrieve projects matching user's customer
        const projects = await Project.find({ customer: req.user.customer }, "_id");
        const projectIds = projects.map((p) => p._id);

        const filter = {
            assignedTo: req.user.userId,
            project: { $in: projectIds }, // Tenant isolated projects
        };

        if (status) filter.status = status;

        if (overdue === "true") {
            filter.status = { $ne: "completed" };
            // filter.dueDate = { $lt: new Date() };
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            filter.dueDate = { $lt: today };
        }

        if (search) {
            filter.name = {
                $regex: search,
                $options: "i",
            };
        }

        if (project) {
            // Check if selected project belongs to customer projects
            if (projectIds.some((id) => id.toString() === project)) {
                filter.project = project;
            } else {
                filter.project = null;
            }
        }

        if (dueDate) {
            const startOfDay = new Date(dueDate);
            startOfDay.setUTCHours(0, 0, 0, 0);
            const endOfDay = new Date(dueDate);
            endOfDay.setUTCHours(23, 59, 59, 999);
            filter.dueDate = { $gte: startOfDay, $lte: endOfDay };
        }

        if (assignedDate) {
            const startOfDay = new Date(assignedDate);
            startOfDay.setUTCHours(0, 0, 0, 0);
            const endOfDay = new Date(assignedDate);
            endOfDay.setUTCHours(23, 59, 59, 999);
            filter.assignedDate = { $gte: startOfDay, $lte: endOfDay };
        }

        if (isDeleted !== undefined) {
            filter.isDeleted = isDeleted === "true";
        }

        const sortOrder = order === "asc" ? 1 : -1;

        let tasksQuery = Task.find(filter)
            .populate("project", "name")
            .populate("assignedTo", "name email")
            .populate("createdBy", "name")
            .sort({ [sortBy]: sortOrder });

        if (paginate) {
            tasksQuery = tasksQuery.skip(skip).limit(limit);
        }

        const tasks = await tasksQuery;

        const totalTasks = await Task.countDocuments(filter);

        res.json({
            success: true,
            data: tasks,
            totalTasks,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Tasks I Need to Review (Frontend)
export const frontendGetMyReviewedTasks = async (req, res) => {
    try {
        const {
            search = "",
            project = "",
            status = "",
            assignedTo = "",
            dueDate = "",
            assignedDate = "",
            sortBy = "createdAt",
            order = "desc",
            isDeleted,
            overdue,
            pagination,
        } = req.query;

        const paginate = pagination !== "false";
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Force Tenant Isolation: Only retrieve projects matching user's customer
        const projects = await Project.find({ customer: req.user.customer }, "_id");
        const projectIds = projects.map((p) => p._id);

        const filter = {
            reviewBy: req.user.userId,
            project: { $in: projectIds }, // Tenant isolated projects
        };

        if (status) filter.status = status;

        if (assignedTo) {
            filter.assignedTo = assignedTo;
        }

        if (overdue === "true") {
            filter.status = { $ne: "completed" };
            // filter.dueDate = { $lt: new Date() };
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            filter.dueDate = { $lt: today };
        }

        if (search) {
            filter.name = {
                $regex: search,
                $options: "i",
            };
        }

        if (project) {
            // Check if selected project belongs to customer projects
            if (projectIds.some((id) => id.toString() === project)) {
                filter.project = project;
            } else {
                filter.project = null;
            }
        }

        if (dueDate) {
            const startOfDay = new Date(dueDate);
            startOfDay.setUTCHours(0, 0, 0, 0);
            const endOfDay = new Date(dueDate);
            endOfDay.setUTCHours(23, 59, 59, 999);
            filter.dueDate = { $gte: startOfDay, $lte: endOfDay };
        }

        if (assignedDate) {
            const startOfDay = new Date(assignedDate);
            startOfDay.setUTCHours(0, 0, 0, 0);
            const endOfDay = new Date(assignedDate);
            endOfDay.setUTCHours(23, 59, 59, 999);
            filter.assignedDate = { $gte: startOfDay, $lte: endOfDay };
        }

        if (isDeleted !== undefined) {
            filter.isDeleted = isDeleted === "true";
        }

        const sortOrder = order === "asc" ? 1 : -1;

        let tasksQuery = Task.find(filter)
            .populate("project", "name")
            .populate("assignedTo", "name email")
            .populate("reviewBy", "name email")
            .populate("createdBy", "name")
            .sort({ [sortBy]: sortOrder });

        if (paginate) {
            tasksQuery = tasksQuery.skip(skip).limit(limit);
        }

        const tasks = await tasksQuery;

        const totalTasks = await Task.countDocuments(filter);

        res.json({
            success: true,
            data: tasks,
            totalTasks,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Import Tasks from Excel (Frontend)
export const frontendImportTasks = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Excel file is required.",
            });
        }

        let workbook;
        try {
            workbook = xlsx.read(req.file.buffer, { type: "buffer", cellDates: true });
        } catch (error) {
            return res.status(400).json({
                success: false,
                message: "Failed to read Excel file. Make sure it is valid.",
            });
        }

        const sheetName = workbook.SheetNames[0];
        if (!sheetName) {
            return res.status(400).json({
                success: false,
                message: "The uploaded Excel file contains no sheets.",
            });
        }

        const worksheet = workbook.Sheets[sheetName];
        const rows = xlsx.utils.sheet_to_json(worksheet, { defval: "" });

        if (rows.length === 0) {
            return res.status(400).json({
                success: false,
                message: "The uploaded Excel file contains no data.",
            });
        }

        // Validate structure: must contain a Task Name / Name / TaskName header
        const sampleRow = rows[0];
        const nameHeader = Object.keys(sampleRow).find(
            (k) => ["task name", "name", "taskname"].includes(k.trim().toLowerCase())
        );

        if (!nameHeader) {
            return res.status(400).json({
                success: false,
                message: "Required column 'Task Name' is missing.",
            });
        }

        let createdCount = 0;
        let skippedCount = 0;
        const skippedRows = [];
        const seenKeys = new Set();

        // Helper to perform case-insensitive header lookup
        const getCellValue = (row, possibleHeaders) => {
            for (const header of possibleHeaders) {
                const key = Object.keys(row).find(
                    (k) => k.trim().toLowerCase() === header.trim().toLowerCase()
                );
                if (key !== undefined) {
                    return row[key];
                }
            }
            return undefined;
        };

        const parseDate = (val) => {
            if (!val) return null;
            if (val instanceof Date) {
                return isNaN(val.getTime()) ? null : val;
            }
            if (typeof val === "number") {
                const date = new Date(Math.round((val - 25569) * 86400 * 1000));
                return isNaN(date.getTime()) ? null : date;
            }
            if (typeof val === "string") {
                const trimmed = val.trim();
                if (!trimmed) return null;
                const date = new Date(trimmed);
                return isNaN(date.getTime()) ? null : date;
            }
            return null;
        };

        // Process row by row
        for (let i = 0; i < rows.length; i++) {
            const row = rows[i];
            const importRowIndex = i + 2; // 1-based index (header is row 1, data starts at row 2)

            const nameRaw = getCellValue(row, ["task name", "name", "taskname"]);
            const descriptionRaw = getCellValue(row, ["description", "desc"]);
            const priorityRaw = getCellValue(row, ["priority"]);
            const statusRaw = getCellValue(row, ["status"]);
            const dueDateRaw = getCellValue(row, ["due date", "duedate"]);
            const projectValRaw = getCellValue(row, ["project", "project name", "projectname"]);
            const assignedToValRaw = getCellValue(row, ["assigned to", "assignedto", "assignee"]);
            const reviewByValRaw = getCellValue(row, ["review by", "reviewby", "reviewer"]);
            const completedDateRaw = getCellValue(row, ["completed date", "completeddate"]);

            const name = typeof nameRaw === "string" ? nameRaw.trim() : (nameRaw !== undefined && nameRaw !== null ? String(nameRaw).trim() : "");
            const description = typeof descriptionRaw === "string" ? descriptionRaw.trim() : (descriptionRaw !== undefined && descriptionRaw !== null ? String(descriptionRaw).trim() : "");
            const priority = typeof priorityRaw === "string" ? priorityRaw.trim().toLowerCase() : "medium";
            const status = typeof statusRaw === "string" ? statusRaw.trim().toLowerCase() : "to-do";
            const projectVal = typeof projectValRaw === "string" ? projectValRaw.trim() : (projectValRaw !== undefined && projectValRaw !== null ? String(projectValRaw).trim() : "");
            const assignedToVal = typeof assignedToValRaw === "string" ? assignedToValRaw.trim() : (assignedToValRaw !== undefined && assignedToValRaw !== null ? String(assignedToValRaw).trim() : "");
            const reviewByVal = typeof reviewByValRaw === "string" ? reviewByValRaw.trim() : (reviewByValRaw !== undefined && reviewByValRaw !== null ? String(reviewByValRaw).trim() : "");

            let reason = "";

            // Validation rules
            if (!name) {
                reason = "Task Name is required";
            } else if (!["low", "medium", "high", "urgent"].includes(priority)) {
                reason = `Invalid priority: ${priorityRaw}`;
            } else if (!["to-do", "in-progress", "review", "completed"].includes(status)) {
                reason = `Invalid status: ${statusRaw}`;
            }

            // Parse Dates
            let dueDate = null;
            if (dueDateRaw && !reason) {
                dueDate = parseDate(dueDateRaw);
                if (!dueDate) {
                    reason = "Invalid due date";
                }
            }

            let completedDate = null;
            if (completedDateRaw && !reason) {
                completedDate = parseDate(completedDateRaw);
                if (!completedDate) {
                    reason = "Invalid completed date";
                }
            }

            // Resolve references with tenant isolation
            let projectDoc = null;
            if (projectVal && !reason) {
                projectDoc = await Project.findOne({
                    name: projectVal,
                    customer: req.user.customer,
                    isDeleted: false,
                });
                if (!projectDoc) {
                    reason = "Project not found";
                }
            }

            let assignedUser = null;
            if (assignedToVal && !reason) {
                assignedUser = await User.findOne({
                    userId: assignedToVal,
                    customer: req.user.customer,
                    isDeleted: false,
                    isActive: true,
                });
                if (!assignedUser) {
                    reason = "Assigned user not found";
                }
            }

            let reviewUser = null;
            if (reviewByVal && !reason) {
                reviewUser = await User.findOne({
                    userId: reviewByVal,
                    customer: req.user.customer,
                    isDeleted: false,
                    isActive: true,
                });
                if (!reviewUser) {
                    reason = "Review user not found";
                }
            }

            // Check Duplicate row
            if (!reason) {
                const dupKey = `${name.toLowerCase()}_${projectDoc ? projectDoc._id : "no"}_${assignedUser ? assignedUser._id : "no"}`;
                if (seenKeys.has(dupKey)) {
                    reason = "Duplicate task in import file";
                } else {
                    seenKeys.add(dupKey);
                }
            }

            // Handle failed validation
            if (reason) {
                skippedCount++;
                skippedRows.push({
                    "Import Row": importRowIndex,
                    "Task Name": nameRaw || "",
                    "Description": descriptionRaw || "",
                    "Priority": priorityRaw || "",
                    "Status": statusRaw || "",
                    "Due Date": dueDateRaw || "",
                    "Project": projectValRaw || "",
                    "Assigned To": assignedToValRaw || "",
                    "Review By": reviewByValRaw || "",
                    "Completed Date": completedDateRaw || "",
                    "Reason": reason,
                });
                continue;
            }

            // Create valid task
            try {
                const task = await Task.create({
                    name,
                    description,
                    priority,
                    status,
                    dueDate: dueDate || null,
                    project: projectDoc ? projectDoc._id : undefined,
                    assignedTo: assignedUser ? assignedUser._id : undefined,
                    reviewBy: reviewUser ? reviewUser._id : undefined,
                    completedDate: completedDate || null,
                    createdBy: req.user.userId,
                });

                // Google Tasks sync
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
                } catch (googleError) {
                    task.googleTask.enabled = true;
                    task.googleTask.syncStatus = "failed";
                    task.googleTask.lastSyncError = googleError.message;
                    await task.save();
                }

                createdCount++;
            } catch (createError) {
                skippedCount++;
                skippedRows.push({
                    "Import Row": importRowIndex,
                    "Task Name": nameRaw || "",
                    "Description": descriptionRaw || "",
                    "Priority": priorityRaw || "",
                    "Status": statusRaw || "",
                    "Due Date": dueDateRaw || "",
                    "Project": projectValRaw || "",
                    "Assigned To": assignedToValRaw || "",
                    "Review By": reviewByValRaw || "",
                    "Completed Date": completedDateRaw || "",
                    "Reason": createError.message || "Database creation error",
                });
            }
        }

        // Stats calculation
        const totalRows = createdCount + skippedCount;
        const successRate = totalRows > 0 ? Math.round((createdCount / totalRows) * 100) : 0;

        let skippedFile = { available: false };

        if (skippedRows.length > 0) {
            const ws = xlsx.utils.json_to_sheet(skippedRows);
            const wb = xlsx.utils.book_new();
            xlsx.utils.book_append_sheet(wb, ws, "Skipped Tasks");

            const uploadDir = path.join(process.cwd(), "uploads", "task-import");
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            const today = new Date().toISOString().split("T")[0];
            const filename = `tasks_import_skipped_${today}_${Date.now()}.xlsx`;
            const filePath = path.join(uploadDir, filename);

            xlsx.writeFile(wb, filePath);

            skippedFile = {
                available: true,
                filename: filename,
                url: `/api/task/frontend/import/skipped/${filename}`,
            };
        }

        res.json({
            success: true,
            message: skippedCount > 0
                ? `Import completed with ${createdCount} tasks created and ${skippedCount} rows skipped.`
                : "All tasks imported successfully.",
            stats: {
                totalRows,
                created: createdCount,
                skipped: skippedCount,
                successRate,
            },
            skippedFile,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Download Skipped Excel File (Frontend)
export const frontendDownloadSkippedTasks = async (req, res) => {
    try {
        const { filename } = req.params;

        // Path validation: prevent Directory Traversal attacks
        if (filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
            return res.status(400).json({
                success: false,
                message: "Invalid file name.",
            });
        }

        const filePath = path.join(process.cwd(), "uploads", "task-import", filename);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: "File not found.",
            });
        }

        res.download(filePath, filename);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Export Tasks to CSV/Excel (Frontend)
export const frontendExportTasks = async (req, res) => {
    try {
        const {
            format = "xlsx",
            search = "",
            project = "",
            status = "",
            assignedTo = "",
            reviewBy = "",
            priority = "",
            dueDate = "",
            assignedDate = "",
            isDeleted,
            overdue,
            sortBy = "createdAt",
            order = "desc",
        } = req.query;

        if (!["csv", "xlsx"].includes(format)) {
            return res.status(400).json({
                success: false,
                message: "Invalid format. Supported formats: csv, xlsx.",
            });
        }

        // Force Tenant Isolation: Get all projects belonging to customer
        const projects = await Project.find({ customer: req.user.customer }, "_id");
        const projectIds = projects.map((p) => p._id);

        const filter = {};

        if (search) {
            filter.name = {
                $regex: search,
                $options: "i",
            };
        }

        if (status) filter.status = status;
        if (priority) filter.priority = priority;

        if (assignedTo) {
            filter.assignedTo = assignedTo;
        }

        if (reviewBy) {
            filter.reviewBy = reviewBy;
        }

        if (dueDate) {
            const startOfDay = new Date(dueDate);
            startOfDay.setUTCHours(0, 0, 0, 0);
            const endOfDay = new Date(dueDate);
            endOfDay.setUTCHours(23, 59, 59, 999);
            filter.dueDate = { $gte: startOfDay, $lte: endOfDay };
        }

        if (assignedDate) {
            const startOfDay = new Date(assignedDate);
            startOfDay.setUTCHours(0, 0, 0, 0);
            const endOfDay = new Date(assignedDate);
            endOfDay.setUTCHours(23, 59, 59, 999);
            filter.assignedDate = { $gte: startOfDay, $lte: endOfDay };
        }

        if (isDeleted !== undefined) {
            filter.isDeleted = isDeleted === "true";
        } else {
            filter.isDeleted = false; // Default to non-deleted tasks
        }

        if (overdue === "true") {
            filter.status = { $ne: "completed" };
            // filter.dueDate = { $lt: new Date() };
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            filter.dueDate = { $lt: today };
        }

        if (project) {
            if (projectIds.some((id) => id.toString() === project)) {
                filter.project = project;
            } else {
                filter.project = null;
            }
        } else {
            filter.project = { $in: projectIds };
        }

        // Validate sortBy parameter
        const allowedSortFields = ["name", "priority", "status", "dueDate", "assignedDate", "createdAt", "updatedAt"];
        const validatedSortBy = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
        const sortOrder = order === "asc" ? 1 : -1;

        const tasks = await Task.find(filter)
            .populate("project", "name")
            .populate("assignedTo", "name")
            .populate("reviewBy", "name")
            .populate("createdBy", "name")
            .sort({ [validatedSortBy]: sortOrder });

        if (tasks.length === 0) {
            return res.status(404).json({
                success: false,
                message: "No tasks available to export.",
            });
        }

        const mappedTasks = mapTasksForExport(tasks);
        const today = new Date().toISOString().split("T")[0];
        const filename = `tasks_${today}`;

        return exportToFormat(res, mappedTasks, format, filename);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};