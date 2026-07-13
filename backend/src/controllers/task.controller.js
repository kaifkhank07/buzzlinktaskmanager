import Task from "../models/task.model.js";
import Project from "../models/project.model.js";

// Create Task
export const createTask = async (req, res) => {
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
            createdBy: req.user._id,
        });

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
// export const getTasks = async (req, res) => {
//     try {
//         const page = Number(req.query.page) || 1;
//         const limit = Number(req.query.limit) || 10;
//         const skip = (page - 1) * limit;

//         const search = req.query.search || "";
//         const status = req.query.status || "";
//         const priority = req.query.priority || "";
//         const project = req.query.project || "";
//         const customerId = req.query.customerId;

//         const filter = {};

//         if (search) {
//             filter.name = {
//                 $regex: search,
//                 $options: "i",
//             };
//         }

//         if (status) filter.status = status;

//         if (priority) filter.priority = priority;

//         if (project) filter.project = project;

//         // Filter by customer
//         if (customerId) {
//             const projects = await Project.find(
//                 { customer: customerId },
//                 "_id"
//             );

//             filter.project = {
//                 $in: projects.map((p) => p._id),
//             };
//         }

//         const tasks = await Task.find(filter)
//             .populate("project", "name")
//             .populate("assignedTo", "name email")
//             .populate("createdBy", "name")
//             .sort({ createdAt: -1 })
//             .skip(skip)
//             .limit(limit);

//         const totalTasks = await Task.countDocuments(filter);

//         res.json({
//             success: true,
//             data: tasks,
//             totalTasks,
//         });

//     } catch (error) {

//         res.status(500).json({
//             success: false,
//             message: error.message
//         });

//     }
// };
export const getTasks = async (req, res) => {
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

        // Soft delete filter
        if (isDeleted !== undefined) {
            filter.isDeleted = isDeleted === "true";
        }

        // Customer + Project filter
        if (customerId) {
            const projects = await Project.find(
                { customer: customerId },
                "_id"
            );

            const projectIds = projects.map((p) => p._id);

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
export const getTask = async (req, res) => {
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
export const updateTask = async (req, res) => {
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
export const updateTaskStatus = async (req, res) => {
    try {
        const { status, message } = req.body;

        const task = await Task.findById(req.params.id);
        if (!task) {

            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });

        }

        task.statusHistory.push({
            from: task.status,
            to: status,
            changedBy: req.user.userId,
            message,
        });

        task.status = status;

        if (status === "completed") {
            task.completedDate = new Date();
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
export const deleteTask = async (req, res) => {

    try {

        const task = await Task.findById(req.params.id);

        if (!task) {

            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });

        }

        task.isDeleted = true;
        task.deletedAt = new Date();
        task.deletedBy = req.user._id;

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
export const restoreTask = async (req, res) => {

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

// Get My Tasks
export const getMyTasks = async (req, res) => {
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
        } = req.query;

        // Filter for tasks assigned to the current user
        const filter = { assignedTo: req.user.userId };

        if (status) filter.status = status;

        if (search) {
            filter.name = {
                $regex: search,
                $options: "i",
            };
        }

        if (project) {
            filter.project = project;
        }

        if (dueDate) {
            // Assume dueDate is YYYY-MM-DD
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

        // Soft delete filter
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