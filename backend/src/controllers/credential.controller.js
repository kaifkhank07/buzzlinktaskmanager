import Credential from "../models/credential.model.js";
import Project from "../models/project.model.js";
import { encrypt, decrypt } from "../utils/encryption.js";

const SECRET_KEY = process.env.CREDENTIAL_SECRET_KEY;

// ===========================
// Super Admin APIs
// ===========================

// Create Credential
export const adminCreateCredential = async (req, res) => {
    try {
        const {
            name,
            description,
            project,
            username,
            password,
            url,
            createdBy,
        } = req.body;

        const { encryptedText: encryptedPassword, iv: encryptedIv } = encrypt(password, SECRET_KEY);

        const credential = await Credential.create({
            name,
            description,
            project,
            username,
            url,
            createdBy: createdBy || req.user.userId,
            encryptedPassword,
            encryptedIv,
        });

        res.status(201).json({
            success: true,
            message: "Credential created successfully",
            data: credential,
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

        const names = credentials.map(c => c.name);

        if (new Set(names).size !== names.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate credential types are not allowed.",
            });
        }

        const docs = [];

        for (const item of credentials) {
            if (!item.name) continue;

            const { encryptedText: encryptedPassword, iv: encryptedIv } = encrypt(item.password || "", SECRET_KEY);

            docs.push({
                name: item.name,
                description: item.description,
                username: item.username,
                url: item.url,
                project,
                createdBy: createdBy || req.user.userId,
                encryptedPassword,
                encryptedIv,
            });
        }

        const created = await Credential.insertMany(docs);

        return res.status(201).json({
            success: true,
            message: "Credentials created successfully.",
            data: created,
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
        } = req.query;

        const query = {
            isDeleted: false,
        };

        if (search) {
            query.name = {
                $regex: search,
                $options: "i",
            };
        }

        const total = await Credential.countDocuments(query);

        const credentials = await Credential.find(query)
            .populate("project", "name")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 })
            .skip((page - 1) * Number(limit))
            .limit(Number(limit));

        const data = credentials.map((item) => ({
            ...item.toObject(),
            password: decrypt(
                item.encryptedPassword,
                item.encryptedIv,
                SECRET_KEY
            ),
        }));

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

        const data = {
            ...credential.toObject(),
            password: decrypt(
                credential.encryptedPassword,
                credential.encryptedIv,
                SECRET_KEY
            ),
        };

        res.status(200).json({
            success: true,
            data,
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
        const {
            name,
            description,
            project,
            username,
            password,
            url,
        } = req.body;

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

        credential.name = name;
        credential.description = description;
        credential.project = project;
        credential.username = username;
        credential.url = url;

        if (password) {
            const { encryptedText, iv } = encrypt(password, SECRET_KEY);
            credential.encryptedPassword = encryptedText;
            credential.encryptedIv = iv;
        }

        await credential.save();

        res.status(200).json({
            success: true,
            message: "Credential updated successfully",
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

        const decryptedPassword = decrypt(credential.encryptedPassword, credential.encryptedIv, SECRET_KEY);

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


// ===========================
// Frontend APIs (Admin/Employee)
// ===========================

// Create Credential (Frontend)
export const frontendCreateCredential = async (req, res) => {
    try {
        const {
            name,
            description,
            project,
            username,
            password,
            url,
        } = req.body;

        // Force Tenant Isolation: Check if project belongs to user's customer
        const projectDoc = await Project.findOne({ _id: project, customer: req.user.customer });
        if (!projectDoc) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized project access.",
            });
        }

        const { encryptedText: encryptedPassword, iv: encryptedIv } = encrypt(password, SECRET_KEY);

        const credential = await Credential.create({
            name,
            description,
            project,
            username,
            url,
            createdBy: req.user.userId,
            encryptedPassword,
            encryptedIv,
        });

        res.status(201).json({
            success: true,
            message: "Credential created successfully",
            data: credential,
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

        const names = credentials.map(c => c.name);

        if (new Set(names).size !== names.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate credential types are not allowed.",
            });
        }

        const docs = [];

        for (const item of credentials) {
            if (!item.name) continue;

            const { encryptedText: encryptedPassword, iv: encryptedIv } = encrypt(item.password || "", SECRET_KEY);

            docs.push({
                name: item.name,
                description: item.description,
                username: item.username,
                url: item.url,
                project,
                createdBy: req.user.userId,
                encryptedPassword,
                encryptedIv,
            });
        }

        const created = await Credential.insertMany(docs);

        return res.status(201).json({
            success: true,
            message: "Credentials created successfully.",
            data: created,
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
        } = req.query;

        // Force Tenant Isolation: Get all projects belonging to customer
        const projects = await Project.find({ customer: req.user.customer }, "_id");
        const projectIds = projects.map((p) => p._id);

        const query = {
            project: { $in: projectIds },
            isDeleted: false,
        };

        if (search) {
            query.name = {
                $regex: search,
                $options: "i",
            };
        }

        const total = await Credential.countDocuments(query);

        const credentials = await Credential.find(query)
            .populate("project", "name")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 })
            .skip((page - 1) * Number(limit))
            .limit(Number(limit));

        const data = credentials.map((item) => ({
            ...item.toObject(),
            password: decrypt(
                item.encryptedPassword,
                item.encryptedIv,
                SECRET_KEY
            ),
        }));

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

        const data = {
            ...credential.toObject(),
            password: decrypt(
                credential.encryptedPassword,
                credential.encryptedIv,
                SECRET_KEY
            ),
        };

        res.status(200).json({
            success: true,
            data,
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
        const {
            name,
            description,
            project,
            username,
            password,
            url,
        } = req.body;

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

        credential.name = name ?? credential.name;
        credential.description = description ?? credential.description;
        credential.project = project ?? credential.project;
        credential.username = username ?? credential.username;
        credential.url = url ?? credential.url;

        if (password) {
            const { encryptedText, iv } = encrypt(password, SECRET_KEY);
            credential.encryptedPassword = encryptedText;
            credential.encryptedIv = iv;
        }

        await credential.save();

        res.status(200).json({
            success: true,
            message: "Credential updated successfully",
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