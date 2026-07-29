import Task from "../models/task.model.js";
import TaskComment from "../models/taskcomment.model.js";

// ===========================
// Super Admin APIs
// ===========================

// Create Comment
export const adminCreateTaskComment = async (req, res) => {
    try {
        const { text } = req.body;
        const { taskId } = req.params;

        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        const comment = await TaskComment.create({
            task: taskId,
            commentedBy: req.user.userId,
            text,
        });

        res.status(201).json({
            success: true,
            message: "Comment added successfully.",
            data: comment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Comments
export const adminGetTaskComments = async (req, res) => {
    try {
        const { taskId } = req.params;

        const comments = await TaskComment.find({
            task: taskId,
        })
            .populate("commentedBy", "name email")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: comments,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Single Comment
export const adminGetTaskCommentById = async (req, res) => {
    try {
        const comment = await TaskComment.findById(req.params.id)
            .populate("commentedBy", "name email")
            .populate("task", "name");

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found.",
            });
        }

        res.json({
            success: true,
            data: comment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Comment
export const adminUpdateTaskComment = async (req, res) => {
    try {
        const { text } = req.body;

        const comment = await TaskComment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found.",
            });
        }

        const userId = req.user.userId;
        const userType = req.user.type;

        if (
            comment.commentedBy.toString() !== userId &&
            userType !== "admin" &&
            userType !== "super-admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this comment.",
            });
        }

        comment.text = text ?? comment.text;

        await comment.save();

        res.status(200).json({
            success: true,
            message: "Comment updated successfully.",
            data: comment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Comment
export const adminDeleteTaskComment = async (req, res) => {
    try {
        const comment = await TaskComment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found.",
            });
        }

        const userId = req.user.userId;
        const userType = req.user.type;

        if (
            comment.commentedBy.toString() !== userId &&
            userType !== "admin" &&
            userType !== "super-admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this comment.",
            });
        }

        await TaskComment.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Comment deleted successfully.",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ===========================
// Frontend APIs (Admin/Employee)
// ===========================

// Create Comment (Frontend)
export const frontendCreateTaskComment = async (req, res) => {
    try {
        const { text } = req.body;
        const { taskId } = req.params;

        const task = await Task.findById(taskId).populate("project");

        // Force Tenant Isolation
        if (!task || !task.project || task.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        const comment = await TaskComment.create({
            task: taskId,
            commentedBy: req.user.userId,
            text,
        });

        res.status(201).json({
            success: true,
            message: "Comment added successfully.",
            data: comment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Comments (Frontend)
export const frontendGetTaskComments = async (req, res) => {
    try {
        const { taskId } = req.params;

        const task = await Task.findById(taskId).populate("project");

        // Force Tenant Isolation
        if (!task || !task.project || task.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Task not found.",
            });
        }

        const comments = await TaskComment.find({
            task: taskId,
        })
            .populate("commentedBy", "name email")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            data: comments,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Single Comment (Frontend)
export const frontendGetTaskCommentById = async (req, res) => {
    try {
        const comment = await TaskComment.findById(req.params.id)
            .populate("commentedBy", "name email")
            .populate({
                path: "task",
                populate: { path: "project" }
            });

        // Force Tenant Isolation
        if (!comment || !comment.task?.project || comment.task.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Comment not found.",
            });
        }

        res.json({
            success: true,
            data: comment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Comment (Frontend)
export const frontendUpdateTaskComment = async (req, res) => {
    try {
        const { text } = req.body;

        const comment = await TaskComment.findById(req.params.id).populate({
            path: "task",
            populate: { path: "project" }
        });

        // Force Tenant Isolation
        if (!comment || !comment.task?.project || comment.task.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Comment not found.",
            });
        }

        const userId = req.user.userId;
        const userType = req.user.type;

        if (
            comment.commentedBy.toString() !== userId &&
            userType !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this comment.",
            });
        }

        comment.text = text ?? comment.text;

        await comment.save();

        res.status(200).json({
            success: true,
            message: "Comment updated successfully.",
            data: comment,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Comment (Frontend)
export const frontendDeleteTaskComment = async (req, res) => {
    try {
        const comment = await TaskComment.findById(req.params.id).populate({
            path: "task",
            populate: { path: "project" }
        });

        // Force Tenant Isolation
        if (!comment || !comment.task?.project || comment.task.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Comment not found.",
            });
        }

        const userId = req.user.userId;
        const userType = req.user.type;

        if (
            comment.commentedBy.toString() !== userId &&
            userType !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this comment.",
            });
        }

        await TaskComment.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Comment deleted successfully.",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
