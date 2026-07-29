import mongoose from "mongoose";
import Counter from "./counter.model.js";

const userSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            unique: true,
            trim: true,
        },

        name: {
            type: String,
            required: true,
            trim: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        password: {
            type: String,
            required: true,
            select: false,
        },

        passwordIv: {
            type: String,
            default: "",
            trim: true,
            select: false,
        },

        type: {
            type: String,
            enum: ["super-admin", "admin", "employee"],
            required: true,
            default: "employee",
        },

        permissions: {
            type: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: "Permission"
            }],
            default: []
        },

        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Department",
            default: null,
        },

        role: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Role",
            required: function () {
                return this.type === "employee";
            },
            default: null,
        },

        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: function () {
                return this.type !== "super-admin";
            },
            default: null,
        },

        phone: {
            type: String,
            default: null,
            trim: true,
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

        forgotPasswordOtp: {
            type: String,
            default: null,
        },

        forgotPasswordOtpIv: {
            type: String,
            default: null,
        },

        forgotPasswordOtpExpiresAt: {
            type: Date,
            default: null,
        },

        forgotPasswordOtpAttempts: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);


userSchema.pre("validate", async function () {
    if (!this.isNew || this.userId) {
        return;
    }

    try {
        const counter = await Counter.findOneAndUpdate(
            { name: "user" },
            { $inc: { seq: 1 } },
            {
                new: true,
                upsert: true,
            }
        );

        this.userId = `USR${String(counter.seq).padStart(5, "0")}`;
    } catch (error) {
        throw error;
    }
});

export default mongoose.model("User", userSchema);