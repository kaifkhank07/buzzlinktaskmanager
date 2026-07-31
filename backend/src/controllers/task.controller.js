import Task from "../models/task.model.js";
import Project from "../models/project.model.js";
import { completeGoogleTask, createGoogleTask, deleteGoogleTask, uncompleteGoogleTask, updateGoogleTask } from "../services/googleTask.service.js";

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

// Get Tasks (Frontend)
export const frontendGetTasks = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const {
            search = "",
            status = "",
            priority = "",
            project = "",
            isDeleted,
            overdue,
        } = req.query;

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

        if (isDeleted !== undefined) {
            filter.isDeleted = isDeleted === "true";
        }

        if (overdue === "true") {
            filter.status = { $ne: "completed" };
            filter.dueDate = { $lt: new Date() };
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

        const tasks = await Task.find(filter)
            .populate("project", "name")
            .populate("assignedTo", "name email")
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

// Get Single Task (Frontend)
export const frontendGetTaskById = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)
            .populate("project")
            .populate("assignedTo")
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
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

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
        } = req.query;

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
            filter.dueDate = { $lt: new Date() };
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

        const tasks = await Task.find(filter)
            .populate("project", "name")
            .populate("assignedTo", "name email")
            .populate("createdBy", "name")
            .sort({ [sortBy]: sortOrder })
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