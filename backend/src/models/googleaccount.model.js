import mongoose from "mongoose";

const googleAccountSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
        },

        googleEmail: {
            type: String,
            required: true,
        },

        googleUserId: {
            type: String,
            required: true,
        },

        accessToken: {
            type: String,
            required: true,
            select: false,
        },

        refreshToken: {
            type: String,
            required: true,
            select: false,
        },

        expiryDate: {
            type: Date,
        },

        taskListId: {
            type: String,
            default: "@default",
        },

        isConnected: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("GoogleAccount", googleAccountSchema);