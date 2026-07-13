import mongoose from "mongoose";

const resourcebookingSchema = new mongoose.Schema(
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

        resource: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Resources",
            default: null,
        },

        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
        },

        bookedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        startTime: {
            type: Date,
            default: null,
        },

        endTime: {
            type: Date,
            default: null,
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "approved",
        }
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("ResourceBooking", resourcebookingSchema);