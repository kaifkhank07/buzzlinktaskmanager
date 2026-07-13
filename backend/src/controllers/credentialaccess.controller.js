import CredentialAccess from "../models/credentialaccess.model.js";
import Credential from "../models/credential.model.js";

import crypto from "crypto";

const SECRET_KEY = process.env.CREDENTIAL_SECRET_KEY;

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

// Create Credential Access
export const createCredentialAccess = async (req, res) => {
    try {
        const { credential, user } = req.body;

        const credentialExists = await Credential.findOne({
            _id: credential,
            isDeleted: false,
        });

        if (!credentialExists) {
            return res.status(404).json({
                success: false,
                message: "Credential not found.",
            });
        }

        const alreadyExists = await CredentialAccess.findOne({
            credential,
            user,
            isRevoked: false,
        });

        if (alreadyExists) {
            return res.status(400).json({
                success: false,
                message: "Credential access already exists.",
            });
        }

        const access = await CredentialAccess.create({
            credential,
            user,
            grantedBy: req.user.userId,
        });

        return res.status(201).json({
            success: true,
            message: "Credential access granted successfully.",
            data: access,
        });
    } catch (error) {
        console.error(error);
        console.error(error.message);
        console.error(error.stack);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error.",
        });
    }
};

// Get All
export const getCredentialAccesses = async (req, res) => {
    try {
        const accesses = await CredentialAccess.find()
            .populate("credential", "name")
            .populate("user", "name email")
            .populate("grantedBy", "name")
            .populate("revokedBy", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: accesses,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

// Get Single
export const getCredentialAccess = async (req, res) => {
    try {
        const access = await CredentialAccess.findById(req.params.id)
            .populate("credential", "name")
            .populate("user", "name email")
            .populate("grantedBy", "name")
            .populate("revokedBy", "name");

        if (!access) {
            return res.status(404).json({
                success: false,
                message: "Access not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: access,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

// Update Credential Access
export const updateCredentialAccess = async (req, res) => {
    try {
        const { id } = req.params;
        const { credential, user } = req.body;

        const access = await CredentialAccess.findById(id);

        if (!access) {
            return res.status(404).json({
                success: false,
                message: "Credential access not found.",
            });
        }

        if (credential) {
            const credentialExists = await Credential.findOne({
                _id: credential,
                isDeleted: false,
            });

            if (!credentialExists) {
                return res.status(404).json({
                    success: false,
                    message: "Credential not found.",
                });
            }
        }

        const duplicate = await CredentialAccess.findOne({
            credential: credential || access.credential,
            user: user || access.user,
            isRevoked: false,
            _id: { $ne: id },
        });

        if (duplicate) {
            return res.status(400).json({
                success: false,
                message: "Credential access already exists.",
            });
        }

        access.credential = credential || access.credential;
        access.user = user || access.user;

        await access.save();

        return res.status(200).json({
            success: true,
            message: "Credential access updated successfully.",
            data: access,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error.",
        });
    }
};

// Revoke Access
export const revokeCredentialAccess = async (req, res) => {
    try {
        const access = await CredentialAccess.findById(req.params.id);

        if (!access) {
            return res.status(404).json({
                success: false,
                message: "Access not found",
            });
        }

        if (access.isRevoked) {
            return res.status(400).json({
                success: false,
                message: "Access already revoked",
            });
        }

        access.isRevoked = true;
        access.revokedAt = new Date();
        access.revokedBy = req.user._id;

        await access.save();

        return res.status(200).json({
            success: true,
            message: "Access revoked successfully",
            data: access,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

// Delete
export const deleteCredentialAccess = async (req, res) => {
    try {
        const access = await CredentialAccess.findById(req.params.id);

        if (!access) {
            return res.status(404).json({
                success: false,
                message: "Access not found",
            });
        }

        await access.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Access deleted successfully",
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error",
        });
    }
};

// Get credentials accessible by logged-in user
export const getMyCredentialAccesses = async (req, res) => {
    try {
        const userId = req.user.userId;

        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 12;
        const skip = (page - 1) * limit;

        const {
            search = "",
            project = "",
            sharedDate = "",
            sortBy = "createdAt",
            order = "desc",
        } = req.query;

        const filter = {
            user: userId,
            isRevoked: false,
        };

        if (sharedDate) {
            const start = new Date(sharedDate);
            start.setUTCHours(0, 0, 0, 0);

            const end = new Date(sharedDate);
            end.setUTCHours(23, 59, 59, 999);

            filter.createdAt = {
                $gte: start,
                $lte: end,
            };
        }

        const sortOrder = order === "asc" ? 1 : -1;

        let accesses = await CredentialAccess.find(filter)
            .populate({
                path: "credential",
                match: {
                    isDeleted: false,
                    ...(project && { project }),
                    ...(search && {
                        name: {
                            $regex: search,
                            $options: "i",
                        },
                    }),
                },
                populate: {
                    path: "project",
                    select: "name",
                },
            })
            .populate("grantedBy", "name email")
            .sort({ [sortBy]: sortOrder })
            .skip(skip)
            .limit(limit);

        const data = accesses
            .filter((item) => item.credential)
            .map((item) => {
                const credential = item.credential.toObject();

                return {
                    ...item.toObject(),
                    credential: {
                        ...credential,
                        password: decryptPassword(
                            credential.encryptedPassword,
                            credential.encryptedIv
                        ),
                    },
                };
            });

        const totalCredentials = await CredentialAccess.countDocuments(filter);

        return res.status(200).json({
            success: true,
            data,
            totalCredentials,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error.",
        });
    }
};