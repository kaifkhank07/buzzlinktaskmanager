import Credential from "../models/credential.model.js";
import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

// 32 characters
const SECRET_KEY = process.env.CREDENTIAL_SECRET_KEY;

// Encrypt Password
const encryptPassword = (password) => {
    if (!password) {
        return {
            encryptedPassword: "",
            encryptedIv: "",
        };
    }

    const iv = crypto.randomBytes(16);

    const cipher = crypto.createCipheriv(
        "aes-256-cbc",
        Buffer.from(SECRET_KEY),
        iv
    );

    let encrypted = cipher.update(password, "utf8", "hex");
    encrypted += cipher.final("hex");

    return {
        encryptedPassword: encrypted,
        encryptedIv: iv.toString("hex"),
    };
};

// Decrypt Password
const decryptPassword = (encryptedPassword, encryptedIv) => {
    if (!encryptedPassword || !encryptedIv) return "";

    const decipher = crypto.createDecipheriv(
        "aes-256-cbc",
        Buffer.from(SECRET_KEY),
        Buffer.from(encryptedIv, "hex")
    );

    let decrypted = decipher.update(encryptedPassword, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
};

// Create Credential
export const createCredential = async (req, res) => {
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

        const encrypted = encryptPassword(password);

        const credential = await Credential.create({
            name,
            description,
            project,
            username,
            url,
            createdBy,
            ...encrypted,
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
export const createMultipleCredentials = async (req, res) => {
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

            const encrypted = encryptPassword(item.password || "");

            docs.push({
                name: item.name,
                description: item.description,
                username: item.username,
                url: item.url,
                project,
                createdBy,
                ...encrypted,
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
export const getCredentials = async (req, res) => {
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
            password: decryptPassword(
                item.encryptedPassword,
                item.encryptedIv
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
export const getCredential = async (req, res) => {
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
            password: decryptPassword(
                credential.encryptedPassword,
                credential.encryptedIv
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
export const updateCredential = async (req, res) => {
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
            const encrypted = encryptPassword(password);
            credential.encryptedPassword = encrypted.encryptedPassword;
            credential.encryptedIv = encrypted.encryptedIv;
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
// export const deleteCredential = async (req, res) => {
//     try {
//         const credential = await Credential.findById(req.params.id);

//         if (!credential) {
//             return res.status(404).json({
//                 success: false,
//                 message: "Credential not found",
//             });
//         }

//         credential.isDeleted = true;
//         credential.deletedAt = new Date();
//         credential.deletedBy = req.user._id;

//         await credential.save();

//         res.status(200).json({
//             success: true,
//             message: "Credential deleted successfully",
//         });
//     } catch (error) {
//         res.status(500).json({
//             success: false,
//             message: error.message,
//         });
//     }
// };
export const deleteCredential = async (req, res) => {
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