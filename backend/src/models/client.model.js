import mongoose from "mongoose";
import Counter from "./counter.model.js";

const clientSchema = new mongoose.Schema(
    {
        clientId: {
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
            lowercase: true,
            trim: true,
        },

        phone: {
            type: String,
            default: null,
            trim: true,
        },

        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
        },

        contactPerson: {
            name: {
                type: String,
                required: true,
                trim: true,
            },
            phone: {
                type: String,
                default: null,
                trim: true,
            },
            email: {
                type: String,
                default: null,
                trim: true,
            },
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


clientSchema.pre("validate", async function () {
    if (!this.isNew || this.clientId) {
        return;
    }

    try {
        const counter = await Counter.findOneAndUpdate(
            { name: "client" },
            { $inc: { seq: 1 } },
            {
                // new: true,
                upsert: true,
                returnDocument: "after",
            }
        );

        this.clientId = `CLINT${String(counter.seq).padStart(5, "0")}`;
    } catch (error) {
        throw error;
    }
});

export default mongoose.model("Client", clientSchema);