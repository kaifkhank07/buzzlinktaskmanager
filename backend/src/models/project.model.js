import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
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

        type: {
            type: String,
            enum: ["video", "graphics", "social", "web", "podcast", "erp", "other"],
            default: "web",
        },

        status: {
            type: String,
            enum: ["active", "on-hold", "completed"],
            default: "active",
        },

        startDate: {
            type: Date,
            default: null,
        },

        endDate: {
            type: Date,
            default: null,
        },

        client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Client",
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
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
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("Project", projectSchema);