import mongoose from "mongoose";

const permissionSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            unique: true,
        },

        code: {
            type: String,
            required: true,
            trim: true,
            unique: true,
            lowercase: true,
        },

        module: {
            type: String,
            required: true,
            enum: [
                "client",
                "project",
                "task",
                "user",
                "resource",
                "booking",
                "credential"
            ]
        }
    },
    {
        timestamps: true
    });

export default mongoose.model("Permission", permissionSchema);