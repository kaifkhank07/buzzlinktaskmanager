import CredentialAccess from "../models/credentialaccess.model.js";
import Credential from "../models/credential.model.js";
import User from "../models/user.model.js";
import Project from "../models/project.model.js";
import { decrypt } from "../utils/encryption.js";

const SECRET_KEY = process.env.CREDENTIAL_SECRET_KEY;

// ===========================
// Super Admin APIs
// ===========================

// Create Credential Access
export const adminCreateCredentialAccess = async (req, res) => {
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
        return res.status(500).json({
            success: false,
            message: "Internal Server Error.",
        });
    }
};

// Get All
export const adminGetCredentialAccesses = async (req, res) => {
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
export const adminGetCredentialAccessById = async (req, res) => {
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
export const adminUpdateCredentialAccess = async (req, res) => {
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
export const adminRevokeCredentialAccess = async (req, res) => {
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
        access.revokedBy = req.user.userId;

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
export const adminDeleteCredentialAccess = async (req, res) => {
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


// ===========================
// Frontend APIs (Admin/Employee)
// ===========================

// Create Credential Access (Frontend)
export const frontendCreateCredentialAccess = async (req, res) => {
    try {
        const { credential, user } = req.body;

        // Force Tenant Isolation: Check if credential's project and user belong to user's customer
        const credentialExists = await Credential.findOne({
            _id: credential,
            isDeleted: false,
        }).populate("project");

        if (!credentialExists || !credentialExists.project || credentialExists.project.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Credential not found.",
            });
        }

        const userExists = await User.findOne({
            _id: user,
            customer: req.user.customer,
            isDeleted: false,
        });

        if (!userExists) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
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
        return res.status(500).json({
            success: false,
            message: "Internal Server Error.",
        });
    }
};

// Get All (Frontend)
export const frontendGetCredentialAccesses = async (req, res) => {
    try {
        // Force Tenant Isolation: Only get accesses for users belonging to customer
        const users = await User.find({ customer: req.user.customer }, "_id");
        const userIds = users.map((u) => u._id);

        const accesses = await CredentialAccess.find({
            user: { $in: userIds },
        })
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

// Get Single (Frontend)
export const frontendGetCredentialAccessById = async (req, res) => {
    try {
        const access = await CredentialAccess.findById(req.params.id)
            .populate("credential")
            .populate("user")
            .populate("grantedBy", "name")
            .populate("revokedBy", "name");

        // Force Tenant Isolation
        if (!access || !access.user || access.user.customer?.toString() !== req.user.customer) {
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

// Update Credential Access (Frontend)
export const frontendUpdateCredentialAccess = async (req, res) => {
    try {
        const { id } = req.params;
        const { credential, user } = req.body;

        const access = await CredentialAccess.findById(id).populate("user");

        // Force Tenant Isolation
        if (!access || !access.user || access.user.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Credential access not found.",
            });
        }

        if (credential) {
            const credentialExists = await Credential.findOne({
                _id: credential,
                isDeleted: false,
            }).populate("project");

            if (!credentialExists || !credentialExists.project || credentialExists.project.customer?.toString() !== req.user.customer) {
                return res.status(404).json({
                    success: false,
                    message: "Credential not found.",
                });
            }
        }

        if (user) {
            const userExists = await User.findOne({
                _id: user,
                customer: req.user.customer,
                isDeleted: false,
            });

            if (!userExists) {
                return res.status(404).json({
                    success: false,
                    message: "User not found.",
                });
            }
        }

        const duplicate = await CredentialAccess.findOne({
            credential: credential || access.credential,
            user: user || access.user._id,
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
        access.user = user || access.user._id;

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

// Revoke Access (Frontend)
export const frontendRevokeCredentialAccess = async (req, res) => {
    try {
        const access = await CredentialAccess.findById(req.params.id).populate("user");

        // Force Tenant Isolation
        if (!access || !access.user || access.user.customer?.toString() !== req.user.customer) {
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
        access.revokedBy = req.user.userId;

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

// Delete (Frontend)
export const frontendDeleteCredentialAccess = async (req, res) => {
    try {
        const access = await CredentialAccess.findById(req.params.id).populate("user");

        // Force Tenant Isolation
        if (!access || !access.user || access.user.customer?.toString() !== req.user.customer) {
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
export const frontendGetMyCredentialAccesses = async (req, res) => {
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
                    select: "name customer",
                },
            })
            .populate("grantedBy", "name email")
            .sort({ [sortBy]: sortOrder })
            .skip(skip)
            .limit(limit);

        const data = accesses
            .filter((item) => item.credential && item.credential.project && item.credential.project.customer?.toString() === req.user.customer)
            .map((item) => {
                const credential = item.credential.toObject();

                return {
                    ...item.toObject(),
                    credential: {
                        ...credential,
                        password: decrypt(
                            credential.encryptedPassword,
                            credential.encryptedIv,
                            SECRET_KEY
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