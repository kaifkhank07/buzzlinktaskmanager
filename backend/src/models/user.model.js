import mongoose from "mongoose";
import Counter from "./counter.model.js";

const userSchema = new mongoose.Schema(
    {
        userId: {
            type: String,
            trim: true,
        },

        name: {
            type: String,
            required: true,
            lowercase: true,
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
            type: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Permission",
                },
            ],
            default: [],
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

/**
 * Admin / Employee
 *
 * Same userId can exist for different customers:
 *
 * Customer A -> USR00001
 * Customer B -> USR00001
 *
 * But within the same customer:
 *
 * Customer A -> USR00001
 * Customer A -> USR00002
 *
 * are unique.
 */
userSchema.index(
    { customer: 1, userId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            customer: { $type: "objectId" },
            userId: { $type: "string" },
        },
    }
);

/**
 * Super-admin userId must be globally unique.
 *
 * Super-admins don't have a customer.
 */
userSchema.index(
    { userId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            type: "super-admin",
            userId: { $type: "string" },
        },
    }
);

/**
 * Generate User ID
 *
 * Super-admin:
 *   USR00001
 *   USR00002
 *
 * Customer A:
 *   USR00001
 *   USR00002
 *
 * Customer B:
 *   USR00001
 *   USR00002
 */
userSchema.pre("validate", async function () {
    // Don't generate another ID if one already exists.
    if (!this.isNew || this.userId) {
        return;
    }

    /**
     * Super-admin doesn't belong to a customer.
     * Therefore use null as the customer key.
     *
     * Admin/employee use their customer ID.
     */
    const customerId =
        this.type === "super-admin"
            ? null
            : this.customer;

    /**
     * Admin and employee must belong to a customer.
     */
    if (this.type !== "super-admin" && !customerId) {
        throw new Error(
            "Customer is required for admin and employee users"
        );
    }

    const counter = await Counter.findOneAndUpdate(
        {
            name: "user",
            customer: customerId,
        },
        {
            $inc: {
                seq: 1,
            },
        },
        {
            new: true,
            upsert: true,
            setDefaultsOnInsert: true,
        }
    );

    this.userId = `USR${String(counter.seq).padStart(5, "0")}`;
});

export default mongoose.model("User", userSchema);