import mongoose from "mongoose";

const credentialAccessSchema = new mongoose.Schema(
    {
        // project: {
        //     type: mongoose.Schema.Types.ObjectId,
        //     ref: "Project",
        //     required: true,
        // },

        credential: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Credential",
            required: true,
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        grantedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        isRevoked: {
            type: Boolean,
            default: false,
        },

        revokedAt: {
            type: Date,
            default: null,
        },

        revokedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model("CredentialAccess", credentialAccessSchema);