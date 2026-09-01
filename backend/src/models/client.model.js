import mongoose from "mongoose";
import Counter from "./counter.model.js";

const clientSchema = new mongoose.Schema(
    {
        clientId: {
            type: String,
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
            required: true,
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
                lowercase: true,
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

/**
 * Client ID is unique within a customer.
 *
 * Customer A:
 *   CLINT00001
 *   CLINT00002
 *
 * Customer B:
 *   CLINT00001
 *   CLINT00002
 */
clientSchema.index(
    { customer: 1, clientId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            customer: {
                $type: "objectId",
            },
            clientId: {
                $type: "string",
            },
        },
    }
);

/**
 * Generate customer-specific Client ID.
 */
clientSchema.pre("validate", async function () {
    if (!this.isNew || this.clientId) {
        return;
    }

    if (!this.customer) {
        throw new Error(
            "Customer is required to generate clientId"
        );
    }

    const counter = await Counter.findOneAndUpdate(
        {
            name: "client",
            customer: this.customer,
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

    this.clientId = `CLINT${String(counter.seq).padStart(5, "0")}`;
});

export default mongoose.model("Client", clientSchema);