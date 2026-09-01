import mongoose from "mongoose";

const taskStatus = [
    "to-do",
    "in-progress",
    "review",
    "completed",
];

const statusHistorySchema = new mongoose.Schema(
    {
        from: {
            type: String,
            enum: taskStatus,
        },

        to: {
            type: String,
            enum: taskStatus,
            required: true,
        },

        changedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: false,
        },

        message: {
            type: String,
            default: "",
        },

        changedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { _id: false }
);

const googleTaskSchema = new mongoose.Schema(
    {
        enabled: {
            type: Boolean,
            default: false,
        },

        taskId: {
            type: String,
            default: null,
            index: true,
            trim: true,
        },

        taskListId: {
            type: String,
            default: null,
            trim: true,
        },

        etag: {
            type: String,
            default: null,
            trim: true,
        },

        selfLink: {
            type: String,
            default: null,
            trim: true,
        },

        lastSyncedAt: {
            type: Date,
            default: null,
        },

        syncStatus: {
            type: String,
            enum: ["pending", "synced", "failed"],
            default: "pending",
        },

        lastSyncError: {
            type: String,
            default: "",
            trim: true,
        },
    },
    { _id: false }
);

const taskSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            default: "",
            trim: true,
        },

        priority: {
            type: String,
            enum: ["low", "medium", "high", "urgent"],
            default: "medium",
        },

        status: {
            type: String,
            enum: ["to-do", "in-progress", "review", "completed"],
            default: "to-do",
        },

        statusHistory: {
            type: [statusHistorySchema],
            default: [],
        },

        dueDate: {
            type: Date,
            default: null,
        },

        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
        },

        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        reviewBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        assignedDate: {
            type: Date,
            default: Date.now,
        },

        completedDate: {
            type: Date,
            default: null,
        },

        googleTask: {
            type: googleTaskSchema,
            default: () => ({}),
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        // Soft Delete
        isDeleted: {
            type: Boolean,
            default: false,
        },

        deletedAt: {
            type: Date,
            default: null,
        },

        deletedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        // Auto Priority
        // autoPriority: {
        //     type: Boolean,
        //     default: false,
        // },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Task", taskSchema);