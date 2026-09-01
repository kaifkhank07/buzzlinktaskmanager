import mongoose from "mongoose";
import Counter from "./counter.model.js";

const customerSchema = new mongoose.Schema(
    {
        customerId: {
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
    },
    {
        timestamps: true,
    }
);

customerSchema.pre("validate", async function () {
    if (!this.isNew || this.customerId) {
        return;
    }

    const counter = await Counter.findOneAndUpdate(
        {
            name: "customer",
            customer: null,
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

    this.customerId = `CSTMR${String(counter.seq).padStart(5, "0")}`;
});

export default mongoose.model("Customer", customerSchema);