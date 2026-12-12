import mongoose from "mongoose";

const generalCredentialSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            default: "",
            trim: true,
        },
        encryptedPassword: {
            type: String,
            default: "",
            trim: true,
        },
        encryptedIv: {
            type: String,
            default: "",
            trim: true,
        },
        url: {
            type: String,
            default: "",
            trim: true,
        },
    },
    { _id: false }
);

const adminAccessSchema = new mongoose.Schema(
    {
        url: {
            type: String,
            default: "",
            trim: true,
        },
        username: {
            type: String,
            default: "",
            trim: true,
        },
        encryptedPassword: {
            type: String,
            default: "",
            trim: true,
        },
        iv: {
            type: String,
            default: "",
            trim: true,
        },
    },
    { _id: false }
);

const serverHostingSchema = new mongoose.Schema(
    {
        provider: {
            type: String,
            default: "",
            trim: true,
        },
        host: {
            type: String,
            default: "",
            trim: true,
        },
        port: {
            type: String,
            default: "",
            trim: true,
        },
        panelUrl: {
            type: String,
            default: "",
            trim: true,
        },
        username: {
            type: String,
            default: "",
            trim: true,
        },
        encryptedPassword: {
            type: String,
            default: "",
            trim: true,
        },
        passwordIv: {
            type: String,
            default: "",
            trim: true,
        },
        encryptedSshKey: {
            type: String,
            default: "",
            trim: true,
        },
        sshKeyIv: {
            type: String,
            default: "",
            trim: true,
        },
        notes: {
            type: String,
            default: "",
            trim: true,
        },
    },
    { _id: false }
);

const sourceRepoSchema = new mongoose.Schema(
    {
        provider: {
            type: String,
            default: "",
            trim: true,
        },
        repoUrl: {
            type: String,
            default: "",
            trim: true,
        },
        branch: {
            type: String,
            default: "",
            trim: true,
        },
        username: {
            type: String,
            default: "",
            trim: true,
        },
        encryptedToken: {
            type: String,
            default: "",
            trim: true,
        },
        iv: {
            type: String,
            default: "",
            trim: true,
        },
    },
    { _id: false }
);

const cloudStorageSchema = new mongoose.Schema(
    {
        provider: {
            type: String,
            default: "",
            trim: true,
        },
        bucketName: {
            type: String,
            default: "",
            trim: true,
        },
        region: {
            type: String,
            default: "",
            trim: true,
        },
        endpointUrl: {
            type: String,
            default: "",
            trim: true,
        },
        accessKeyId: {
            type: String,
            default: "",
            trim: true,
        },
        encryptedSecretKey: {
            type: String,
            default: "",
            trim: true,
        },
        iv: {
            type: String,
            default: "",
            trim: true,
        },
    },
    { _id: false }
);

const envFileSchema = new mongoose.Schema(
    {
        fileName: {
            type: String,
            default: "",
            trim: true,
        },
        encryptedContent: {
            type: String,
            default: "",
            trim: true,
        },
        iv: {
            type: String,
            default: "",
            trim: true,
        },
        size: {
            type: Number,
            default: 0,
        },
        mimeType: {
            type: String,
            default: "",
            trim: true,
        },
        uploadedAt: {
            type: Date,
            default: null,
        },
    },
    { _id: false }
);

const developmentCredentialSchema = new mongoose.Schema(
    {
        livePublicUrl: {
            type: String,
            default: "",
            trim: true,
        },
        adminAccess: {
            type: adminAccessSchema,
            default: undefined,
        },
        serverHosting: {
            type: serverHostingSchema,
            default: undefined,
        },
        sourceRepo: {
            type: sourceRepoSchema,
            default: undefined,
        },
        cloudStorage: {
            type: cloudStorageSchema,
            default: undefined,
        },
        designUrl: {
            type: String,
            default: "",
            trim: true,
        },
        envFile: {
            type: envFileSchema,
            default: undefined,
        },
    },
    { _id: false }
);

const credentialSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        credentialType: {
            type: String,
            enum: ["general", "development"],
            default: "general",
        },

        scope: {
            type: String,
            enum: ["project", "company"],
            default: "project",
            required: true,
        },

        description: {
            type: String,
            default: "",
            trim: true,
        },

        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            default: null,
            index: true,
        },

        project: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            default: null,
        },

        general: {
            type: generalCredentialSchema,
            default: undefined,
        },

        development: {
            type: developmentCredentialSchema,
            default: undefined,
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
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

credentialSchema.index({ customer: 1, scope: 1, isDeleted: 1, createdAt: -1 });
credentialSchema.index({ project: 1, isDeleted: 1, createdAt: -1 });
credentialSchema.index({ credentialType: 1, isDeleted: 1 });

export default mongoose.model("Credential", credentialSchema);
