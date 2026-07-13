import Task from "../models/task.model.js";
import TaskComment from "../models/taskcomment.model.js";

// Create Comment
export const createTaskComment = async (req, res) => {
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
export const getTaskComments = async (req, res) => {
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
export const getTaskComment = async (req, res) => {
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
export const updateTaskComment = async (req, res) => {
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
export const deleteTaskComment = async (req, res) => {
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

        // Only the comment owner, admin, or super-admin can delete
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

