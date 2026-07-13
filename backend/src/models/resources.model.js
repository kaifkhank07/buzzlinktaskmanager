import mongoose from "mongoose";

const resourcesSchema = new mongoose.Schema(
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
            enum: ["camera", "studio", "audio", "lighting", "other", ""],
            default: "",
        },

        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
        },

        isActive: {
            type: Boolean,
            default: true,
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

export default mongoose.model("Resources", resourcesSchema);