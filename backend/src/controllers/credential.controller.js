import Credential from "../models/credential.model.js";
import Project from "../models/project.model.js";
import { decrypt } from "../utils/encryption.js";
import {
    buildCredentialPayload,
    formatCredentialResponse,
    sanitizeEnvFileName,
} from "../utils/credentialHelper.js";

const SECRET_KEY = process.env.CREDENTIAL_SECRET_KEY;

const buildSearchFilter = (search, credentialType) => {
    const filter = {};
    if (credentialType && ["general", "development"].includes(credentialType)) {
        filter.credentialType = credentialType;
    }
    if (search) {
        const regex = { $regex: search, $options: "i" };
        filter.$or = [
            { name: regex },
            { "general.username": regex },
            { "general.url": regex },
            { "development.livePublicUrl": regex },
            { "development.designUrl": regex },
            { "development.adminAccess.url": regex },
            { "development.sourceRepo.repoUrl": regex },
            { "development.serverHosting.provider": regex },
            { "development.serverHosting.host": regex },
            { "development.cloudStorage.provider": regex },
            { "development.cloudStorage.bucketName": regex },
        ];
    }
    return filter;
};

// ===========================
// Super Admin APIs
// ===========================

// Create Credential
export const adminCreateCredential = async (req, res) => {
    try {
        const payload = buildCredentialPayload(req.body, {
            file: req.file,
            secretKey: SECRET_KEY,
        });

        const credential = await Credential.create({
            ...payload,
            createdBy: req.body.createdBy || req.user.userId,
        });

        res.status(201).json({
            success: true,
            message: "Credential created successfully",
            data: formatCredentialResponse(credential, SECRET_KEY, { includeSecrets: false }),
        });
    } catch (error) {
        console.error("Create credential error:", error);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Create Multiple Credentials
export const adminCreateMultipleCredentials = async (req, res) => {
    try {
        const { project, createdBy, credentials } = req.body;

        if (!project) {
            return res.status(400).json({
                success: false,
                message: "Project is required.",
            });
        }

        const names = credentials.map((c) => c.name);

        if (new Set(names).size !== names.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate credential names are not allowed.",
            });
        }

        const docs = [];

        for (const item of credentials) {
            if (!item.name) continue;
            const payload = buildCredentialPayload(
                { ...item, project },
                { secretKey: SECRET_KEY }
            );
            docs.push({
                ...payload,
                createdBy: createdBy || req.user.userId,
            });
        }

        const created = await Credential.insertMany(docs);

        return res.status(201).json({
            success: true,
            message: "Credentials created successfully.",
            data: created.map((doc) =>
                formatCredentialResponse(doc, SECRET_KEY, { includeSecrets: false })
            ),
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get All Credentials
export const adminGetCredentials = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = "",
            credentialType = "",
            project = "",
        } = req.query;

        const query = {
            isDeleted: false,
            ...buildSearchFilter(search, credentialType),
            ...(project ? { project } : {}),
        };

        const total = await Credential.countDocuments(query);

        const credentials = await Credential.find(query)
            .populate("project", "name")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 })
            .skip((page - 1) * Number(limit))
            .limit(Number(limit));

        const data = credentials.map((item) =>
            formatCredentialResponse(item, SECRET_KEY, {
                includeSecrets: false,
                includeEnvContent: false,
            })
        );

        res.status(200).json({
            success: true,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit)),
            data,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Credential by ID
export const adminGetCredentialById = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        })
            .populate("project", "name")
            .populate("createdBy", "name email");

        if (!credential) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        res.status(200).json({
            success: true,
            data: formatCredentialResponse(credential, SECRET_KEY, {
                includeSecrets: true,
                includeEnvContent: true,
            }),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Credential
export const adminUpdateCredential = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        });

        if (!credential) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        const payload = buildCredentialPayload(req.body, {
            existing: credential,
            file: req.file,
            secretKey: SECRET_KEY,
        });

        credential.name = payload.name;
        credential.credentialType = payload.credentialType;
        credential.description = payload.description;
        credential.project = payload.project;
        credential.general = payload.general;
        credential.development = payload.development;

        await credential.save();

        res.status(200).json({
            success: true,
            message: "Credential updated successfully",
            data: formatCredentialResponse(credential, SECRET_KEY, { includeSecrets: false }),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Credential
export const adminDeleteCredential = async (req, res) => {
    try {
        const credential = await Credential.findByIdAndDelete(req.params.id);

        if (!credential) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Credential deleted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Decrypt Credential Password (Super Admin only)
export const adminDecryptCredentialPassword = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        });

        if (!credential) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        const decryptedPassword =
            credential.credentialType === "development"
                ? decrypt(
                      credential.development?.adminAccess?.encryptedPassword,
                      credential.development?.adminAccess?.iv,
                      SECRET_KEY
                  )
                : decrypt(
                      credential.general?.encryptedPassword,
                      credential.general?.encryptedIv,
                      SECRET_KEY
                  );

        res.status(200).json({
            success: true,
            password: decryptedPassword,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Download .env file (Super Admin)
export const adminDownloadEnvFile = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        });

        const envFile = credential?.development?.envFile;
        if (!credential || credential.credentialType !== "development" || !envFile?.encryptedContent) {
            return res.status(404).json({
                success: false,
                message: ".env file not found",
            });
        }

        const decryptedContent = decrypt(envFile.encryptedContent, envFile.iv, SECRET_KEY);
        const downloadName = sanitizeEnvFileName(envFile.fileName || ".env");

        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.setHeader("Content-Disposition", `attachment; filename="${downloadName}"`);
        return res.status(200).send(decryptedContent);
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ===========================
// Frontend APIs (Admin/Employee)
// ===========================

// Create Credential (Frontend)
export const frontendCreateCredential = async (req, res) => {
    try {
        const { project } = req.body;

        // Force Tenant Isolation: Check if project belongs to user's customer
        const projectDoc = await Project.findOne({ _id: project, customer: req.user.customer });
        if (!projectDoc) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized project access.",
            });
        }

        const payload = buildCredentialPayload(req.body, {
            file: req.file,
            secretKey: SECRET_KEY,
        });

        const credential = await Credential.create({
            ...payload,
            createdBy: req.user.userId,
        });

        res.status(201).json({
            success: true,
            message: "Credential created successfully",
            data: formatCredentialResponse(credential, SECRET_KEY, { includeSecrets: false }),
        });
    } catch (error) {
        console.error("Create credential error:", error);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Create Multiple Credentials (Frontend)
export const frontendCreateMultipleCredentials = async (req, res) => {
    try {
        const { project, credentials } = req.body;

        if (!project) {
            return res.status(400).json({
                success: false,
                message: "Project is required.",
            });
        }

        // Force Tenant Isolation: Check if project belongs to user's customer
        const projectDoc = await Project.findOne({ _id: project, customer: req.user.customer });
        if (!projectDoc) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized project access.",
            });
        }

        const names = credentials.map((c) => c.name);

        if (new Set(names).size !== names.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate credential names are not allowed.",
            });
        }

        const docs = [];

        for (const item of credentials) {
            if (!item.name) continue;
            const payload = buildCredentialPayload(
                { ...item, project },
                { secretKey: SECRET_KEY }
            );
            docs.push({
                ...payload,
                createdBy: req.user.userId,
            });
        }

        const created = await Credential.insertMany(docs);

        return res.status(201).json({
            success: true,
            message: "Credentials created successfully.",
            data: created.map((doc) =>
                formatCredentialResponse(doc, SECRET_KEY, { includeSecrets: false })
            ),
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get All Credentials (Frontend)
export const frontendGetCredentials = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = "",
            credentialType = "",
            project = "",
        } = req.query;

        // Force Tenant Isolation: Get all projects belonging to customer
        const projects = await Project.find({ customer: req.user.customer }, "_id");
        const projectIds = projects.map((p) => p._id);

        if (project && !projectIds.some((id) => id.toString() === project)) {
            return res.status(200).json({
                success: true,
                total: 0,
                page: Number(page),
                totalPages: 0,
                data: [],
            });
        }

        const query = {
            project: project ? project : { $in: projectIds },
            isDeleted: false,
            ...buildSearchFilter(search, credentialType),
        };

        const total = await Credential.countDocuments(query);

        const credentials = await Credential.find(query)
            .populate("project", "name")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 })
            .skip((page - 1) * Number(limit))
            .limit(Number(limit));

        const data = credentials.map((item) =>
            formatCredentialResponse(item, SECRET_KEY, {
                includeSecrets: false,
                includeEnvContent: false,
            })
        );

        res.status(200).json({
            success: true,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit)),
            data,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Credential by ID (Frontend)
export const frontendGetCredentialById = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        })
            .populate("project")
            .populate("createdBy", "name email");

        // Force Tenant Isolation
        if (!credential || !credential.project || credential.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        res.status(200).json({
            success: true,
            data: formatCredentialResponse(credential, SECRET_KEY, {
                includeSecrets: true,
                includeEnvContent: true,
            }),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Credential (Frontend)
export const frontendUpdateCredential = async (req, res) => {
    try {
        const { project } = req.body;

        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        }).populate("project");

        // Force Tenant Isolation
        if (!credential || !credential.project || credential.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        // If project is changing, check if new project belongs to user's customer
        if (project && project !== credential.project._id.toString()) {
            const projectDoc = await Project.findOne({ _id: project, customer: req.user.customer });
            if (!projectDoc) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized project access.",
                });
            }
        }

        const payload = buildCredentialPayload(req.body, {
            existing: credential,
            file: req.file,
            secretKey: SECRET_KEY,
        });

        credential.name = payload.name;
        credential.credentialType = payload.credentialType;
        credential.description = payload.description;
        credential.project = payload.project;
        credential.general = payload.general;
        credential.development = payload.development;

        await credential.save();

        res.status(200).json({
            success: true,
            message: "Credential updated successfully",
            data: formatCredentialResponse(credential, SECRET_KEY, { includeSecrets: false }),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Credential (Frontend)
export const frontendDeleteCredential = async (req, res) => {
    try {
        const credential = await Credential.findById(req.params.id).populate("project");

        // Force Tenant Isolation
        if (!credential || !credential.project || credential.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        await Credential.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: "Credential deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Download .env file (Frontend)
export const frontendDownloadEnvFile = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        }).populate("project");

        // Force Tenant Isolation
        if (!credential || !credential.project || credential.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        const envFile = credential.development?.envFile;
        if (credential.credentialType !== "development" || !envFile?.encryptedContent) {
            return res.status(404).json({
                success: false,
                message: ".env file not found",
            });
        }

        const decryptedContent = decrypt(envFile.encryptedContent, envFile.iv, SECRET_KEY);
        const downloadName = sanitizeEnvFileName(envFile.fileName || ".env");

        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.setHeader("Content-Disposition", `attachment; filename="${downloadName}"`);
        return res.status(200).send(decryptedContent);
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
