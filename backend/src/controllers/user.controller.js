import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import RefreshToken from "../models/refreshtoken.model.js";
import Department from "../models/department.model.js";
import Role from "../models/role.model.js";
import Task from "../models/task.model.js";
import CredentialAccess from "../models/credentialaccess.model.js";
import { encrypt, decrypt } from "../utils/encryption.js";
import { formatCredentialResponse } from "../utils/credentialHelper.js";
import { sendOtpEmail } from "../utils/email.js";

const SECRET_KEY = process.env.USER_PASSWORD_SECRET_KEY;
const CREDENTIAL_SECRET_KEY = process.env.CREDENTIAL_SECRET_KEY;
const OTP_SECRET_KEY = process.env.OTP_SECRET_KEY;

const hashToken = (token) => {
    return crypto.createHash("sha256").update(token).digest("hex");
};

const getAccessSecret = () => process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
const getRefreshSecret = () => process.env.JWT_REFRESH_SECRET || (process.env.JWT_SECRET + "_refresh");

const ACCESS_TOKEN_EXPIRY = process.env.JWT_ACCESS_EXPIRES_IN || "15m";
const REFRESH_TOKEN_EXPIRY = process.env.JWT_REFRESH_EXPIRES_IN || "30d";
const ACCESS_TOKEN_MS = 15 * 60 * 1000; // 15 mins
const REFRESH_TOKEN_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// ===========================
// Super Admin APIs
// ===========================

// Create User
export const adminCreateUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            type,
            department,
            role,
            customer,
            phone,
            isActive,
        } = req.body;

        const emailExists = await User.findOne({
            email,
            isDeleted: false,
        });

        if (emailExists) {
            return res.status(409).json({
                success: false,
                message: "Email already exists",
            });
        }

        if (type !== "super-admin" && !customer) {
            return res.status(400).json({
                success: false,
                message: "Customer is required",
            });
        }

        const { encryptedText, iv } = encrypt(password, SECRET_KEY);

        const user = await User.create({
            name,
            email,
            password: encryptedText,
            passwordIv: iv,
            type,
            department: department === "" ? undefined : department,
            role: role === "" ? undefined : role,
            customer: customer === "" ? undefined : customer,
            phone,
            isActive,
        });

        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get All Users
export const adminGetUsers = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const search = req.query.search || "";
        const customerId = req.query.customerId;
        const isDeleted = req.query.isDeleted;

        const sortBy = req.query.sortBy || "createdAt";
        const order = req.query.order === "asc" ? 1 : -1;

        const query = {
            $or: [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { userId: { $regex: search, $options: "i" } },
            ],
        };

        // Filter by customer
        if (customerId) {
            query.customer = customerId;
        }

        // Filter by deleted status
        if (isDeleted !== undefined) {
            query.isDeleted = isDeleted === "true";
        }

        const total = await User.countDocuments(query);

        const users = await User.find(query)
            .populate("department", "name")
            .populate("role", "name")
            .populate("customer", "name customerId")
            .select("-password")
            .sort({ [sortBy]: order })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            total,
            page,
            limit,
            data: users,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get User
export const adminGetUserById = async (req, res) => {
    try {
        const user = await User.findOne({
            _id: req.params.userId,
            isDeleted: false,
        })
            .populate("department", "name")
            .populate("role", "name")
            .populate("customer", "name customerId")
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update User
export const adminUpdateUser = async (req, res) => {
    try {
        const user = await User.findOne({
            _id: req.params.userId,
            isDeleted: false,
        }).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // Validate customer based on user type
        const userType = req.body.type ?? user.type;
        const userCustomer =
            req.body.customer !== undefined
                ? req.body.customer
                : user.customer;

        if (userType !== "super-admin" && !userCustomer) {
            return res.status(400).json({
                success: false,
                message: "Customer is required",
            });
        }

        if (req.body.email) {
            const emailExists = await User.findOne({
                email: req.body.email,
                _id: { $ne: req.params.userId },
                isDeleted: false,
            });

            if (emailExists) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists",
                });
            }
        }

        if (req.body.userId) {
            const userIdExists = await User.findOne({
                userId: req.body.userId,
                _id: { $ne: req.params.userId },
                isDeleted: false,
            });

            if (userIdExists) {
                return res.status(409).json({
                    success: false,
                    message: "User ID already exists",
                });
            }
        }

        if (req.body.password) {
            const { encryptedText, iv } = encrypt(req.body.password, SECRET_KEY);
            user.password = encryptedText;
            user.passwordIv = iv;
        }

        user.userId = req.body.userId ?? user.userId;
        user.name = req.body.name ?? user.name;
        user.email = req.body.email ?? user.email;
        user.type = req.body.type ?? user.type;
        user.department = (req.body.department === "" ? undefined : req.body.department) ?? user.department;
        user.role = (req.body.role === "" ? undefined : req.body.role) ?? user.role;
        user.customer = (req.body.customer === "" ? undefined : req.body.customer) ?? user.customer;
        user.phone = req.body.phone ?? user.phone;
        user.isActive = req.body.isActive ?? user.isActive;

        await user.save();

        res.status(200).json({
            success: true,
            message: "User updated successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Soft Delete
export const adminDeleteUser = async (req, res) => {
    try {
        const user = await User.findOne({
            _id: req.params.userId,
            isDeleted: false,
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        user.isDeleted = true;
        user.deletedAt = new Date();
        user.deletedBy = req.user?.userId || null;

        await user.save();

        await CredentialAccess.updateMany(
            { user: user._id, isRevoked: false },
            {
                $set: {
                    isRevoked: true,
                    revokedAt: new Date(),
                    revokedBy: req.user?.userId || null,
                },
            }
        );

        res.status(200).json({
            success: true,
            message: "User deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Restore User
export const adminRestoreUser = async (req, res) => {
    try {
        const user = await User.findOne({
            _id: req.params.userId,
            isDeleted: true,
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Deleted user not found",
            });
        }

        user.isDeleted = false;
        user.deletedAt = null;
        user.deletedBy = null;

        await user.save();

        res.status(200).json({
            success: true,
            message: "User restored successfully",
            data: user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Decrypt User Password
export const adminDecryptUserPassword = async (req, res) => {
    try {
        const user = await User.findOne({
            _id: req.params.userId,
            isDeleted: false,
        }).select("+password +passwordIv");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (!user.passwordIv) {
            return res.status(400).json({
                success: false,
                message: "Password is stored as a non-decryptable hash. It will be encrypted after the user's next login.",
            });
        }

        const decryptedPassword = decrypt(user.password, user.passwordIv, SECRET_KEY);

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

// Create User (Frontend)
export const frontendCreateUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            type,
            department,
            role,
            phone,
            isActive,
        } = req.body;

        // Force tenant isolation
        const customer = req.user.customer;

        if (type === "super-admin") {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to create super-admin",
            });
        }

        const emailExists = await User.findOne({
            email,
            isDeleted: false,
        });

        if (emailExists) {
            return res.status(409).json({
                success: false,
                message: "Email already exists",
            });
        }

        const { encryptedText, iv } = encrypt(password, SECRET_KEY);

        const user = await User.create({
            name,
            email,
            password: encryptedText,
            passwordIv: iv,
            type: type || "employee",
            department: department === "" ? undefined : department,
            role: role === "" ? undefined : role,
            customer, // Overridden by tenant context
            phone,
            isActive,
        });

        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get All Users (Frontend)
export const frontendGetUsers = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const search = req.query.search || "";
        const isDeleted = req.query.isDeleted;

        const sortBy = req.query.sortBy || "createdAt";
        const order = req.query.order === "asc" ? 1 : -1;

        // Force tenant isolation
        const customerId = req.user.customer;

        const query = {
            customer: customerId, // Enforced
            $or: [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { userId: { $regex: search, $options: "i" } },
            ],
        };

        // Filter by deleted status
        if (isDeleted !== undefined) {
            query.isDeleted = isDeleted === "true";
        }

        const total = await User.countDocuments(query);

        const users = await User.find(query)
            .populate("department", "name")
            .populate("role", "name")
            .populate("customer", "name customerId")
            .select("-password")
            .sort({ [sortBy]: order })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            total,
            page,
            limit,
            data: users,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get User (Frontend)
export const frontendGetUserById = async (req, res) => {
    try {
        const user = await User.findOne({
            _id: req.params.userId,
            customer: req.user.customer, // Enforced
            isDeleted: false,
        })
            .populate("department", "name")
            .populate("role", "name")
            .populate("customer", "name customerId")
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update User (Frontend)
export const frontendUpdateUser = async (req, res) => {
    try {
        const user = await User.findOne({
            _id: req.params.userId,
            customer: req.user.customer, // Enforced
            isDeleted: false,
        }).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        const userType = req.body.type ?? user.type;
        if (userType === "super-admin") {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to make users super-admin",
            });
        }

        if (req.body.email) {
            const emailExists = await User.findOne({
                email: req.body.email,
                _id: { $ne: req.params.userId },
                isDeleted: false,
            });

            if (emailExists) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists",
                });
            }
        }

        if (req.body.userId) {
            const userIdExists = await User.findOne({
                userId: req.body.userId,
                _id: { $ne: req.params.userId },
                isDeleted: false,
            });

            if (userIdExists) {
                return res.status(409).json({
                    success: false,
                    message: "User ID already exists",
                });
            }
        }

        if (req.body.password) {
            const { encryptedText, iv } = encrypt(req.body.password, SECRET_KEY);
            user.password = encryptedText;
            user.passwordIv = iv;
        }

        user.userId = req.body.userId ?? user.userId;
        user.name = req.body.name ?? user.name;
        user.email = req.body.email ?? user.email;
        user.type = userType;
        user.department = (req.body.department === "" ? undefined : req.body.department) ?? user.department;
        user.role = (req.body.role === "" ? undefined : req.body.role) ?? user.role;
        user.phone = req.body.phone ?? user.phone;
        user.isActive = req.body.isActive ?? user.isActive;
        // customer remains untouched to maintain tenant isolation

        await user.save();

        res.status(200).json({
            success: true,
            message: "User updated successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Soft Delete (Frontend)
export const frontendDeleteUser = async (req, res) => {
    try {
        const user = await User.findOne({
            _id: req.params.userId,
            customer: req.user.customer, // Enforced
            isDeleted: false,
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        user.isDeleted = true;
        user.deletedAt = new Date();
        user.deletedBy = req.user.userId;

        await user.save();

        await CredentialAccess.updateMany(
            { user: user._id, isRevoked: false },
            {
                $set: {
                    isRevoked: true,
                    revokedAt: new Date(),
                    revokedBy: req.user?.userId || null,
                },
            }
        );

        res.status(200).json({
            success: true,
            message: "User deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Restore User (Frontend)
export const frontendRestoreUser = async (req, res) => {
    try {
        const user = await User.findOne({
            _id: req.params.userId,
            customer: req.user.customer, // Enforced
            isDeleted: true,
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Deleted user not found",
            });
        }

        user.isDeleted = false;
        user.deletedAt = null;
        user.deletedBy = null;

        await user.save();

        res.status(200).json({
            success: true,
            message: "User restored successfully",
            data: user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ===========================
// Shared Authentication & Profile APIs
// ===========================

// Login User
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({
            email,
            isDeleted: false,
        }).select("+password +passwordIv")
            .populate({
                path: "permissions",
                select: "name code module",
            })
            .populate({
                path: "role",
                select: "name",
            });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "User account is suspended",
            });
        }

        let isMatch = false;

        if (!user.passwordIv) {
            isMatch = await bcrypt.compare(password, user.password);
            if (isMatch) {
                try {
                    const { encryptedText, iv } = encrypt(password, SECRET_KEY);
                    user.password = encryptedText;
                    user.passwordIv = iv;
                    await user.save();
                    console.log(`[Migration] User ${user.email} password migrated from Bcrypt to AES-256-CBC.`);
                } catch (migrationError) {
                    console.error("Failed to migrate user password to AES:", migrationError);
                }
            }
        } else {
            const decryptedPassword = decrypt(user.password, user.passwordIv, SECRET_KEY);
            isMatch = password === decryptedPassword;
        }

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        let deviceId = req.cookies?.deviceId || req.headers["x-device-id"] || req.body?.deviceId;
        if (!deviceId) {
            deviceId = crypto.randomUUID();
        }

        const token = jwt.sign(
            {
                userId: user._id,
                email: user.email,
                type: user.type,
                customer: user.customer, // Added customer ID to JWT for frontend tenant check
            },
            getAccessSecret(),
            {
                expiresIn: ACCESS_TOKEN_EXPIRY,
            }
        );

        const refreshToken = jwt.sign(
            {
                userId: user._id,
                deviceId: deviceId,
            },
            getRefreshSecret(),
            {
                expiresIn: REFRESH_TOKEN_EXPIRY,
            }
        );

        const tokenHash = hashToken(refreshToken);
        const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MS);

        await RefreshToken.deleteMany({ user: user._id, deviceId });

        await RefreshToken.create({
            user: user._id,
            tokenHash,
            deviceId,
            userAgent: req.headers["user-agent"] || "",
            ip: req.ip || req.socket?.remoteAddress || "",
            expiresAt,
            lastUsedAt: new Date(),
        });

        const isProduction = process.env.NODE_ENV === "production";

        const accessCookieOptions = {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: ACCESS_TOKEN_MS,
            path: "/",
        };

        const refreshCookieOptions = {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: REFRESH_TOKEN_MS,
            path: "/", // Set to "/" because routes are under "/api/user/admin" and "/api/user/frontend"
        };

        const deviceCookieOptions = {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 365 * 24 * 60 * 60 * 1000,
            path: "/",
        };

        res.cookie("token", token, accessCookieOptions);
        res.cookie("refreshToken", refreshToken, refreshCookieOptions);
        res.cookie("deviceId", deviceId, deviceCookieOptions);

        const userData = user.toObject();
        delete userData.password;

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: userData,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get My Profile
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId)
            .populate({
                path: "permissions",
                select: "name code module",
            })
            .populate({
                path: "role",
                select: "name",
            })
            .populate({
                path: "department",
                select: "name",
            })
            .populate({
                path: "customer",
                select: "name customerId",
            })
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update My Profile
export const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (req.body.email && req.body.email !== user.email) {
            const exists = await User.findOne({
                email: req.body.email,
                _id: { $ne: user._id },
                isDeleted: false,
            });

            if (exists) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists",
                });
            }
        }

        if (req.body.password) {
            const { encryptedText, iv } = encrypt(req.body.password, SECRET_KEY);
            user.password = encryptedText;
            user.passwordIv = iv;
        }

        user.name = req.body.name ?? user.name;
        user.email = req.body.email ?? user.email;
        user.phone = req.body.phone ?? user.phone;

        await user.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Refresh Access Token
export const refreshToken = async (req, res) => {
    try {
        const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
        let deviceId = req.cookies?.deviceId || req.headers["x-device-id"];

        if (!incomingRefreshToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token is required",
            });
        }

        let decoded;
        try {
            decoded = jwt.verify(incomingRefreshToken, getRefreshSecret());
        } catch (err) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired refresh token",
            });
        }

        const userId = decoded.userId;
        deviceId = deviceId || decoded.deviceId;

        const user = await User.findOne({ _id: userId, isDeleted: false });
        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "User account is suspended or invalid",
            });
        }

        const incomingHash = hashToken(incomingRefreshToken);
        const existingTokenDoc = await RefreshToken.findOne({ user: userId, deviceId });

        if (!existingTokenDoc || existingTokenDoc.tokenHash !== incomingHash) {
            await RefreshToken.deleteMany({ user: userId });

            const isProduction = process.env.NODE_ENV === "production";
            res.clearCookie("token", { httpOnly: true, secure: isProduction, sameSite: isProduction ? "none" : "lax", path: "/" });
            res.clearCookie("refreshToken", { httpOnly: true, secure: isProduction, sameSite: isProduction ? "none" : "lax", path: "/" });

            return res.status(401).json({
                success: false,
                message: "Security violation: Refresh token reuse detected. All active sessions have been revoked.",
            });
        }

        await RefreshToken.deleteOne({ _id: existingTokenDoc._id });

        const newAccessToken = jwt.sign(
            {
                userId: user._id,
                email: user.email,
                type: user.type,
                customer: user.customer,
            },
            getAccessSecret(),
            { expiresIn: ACCESS_TOKEN_EXPIRY }
        );

        const newRefreshToken = jwt.sign(
            {
                userId: user._id,
                deviceId: deviceId,
            },
            getRefreshSecret(),
            { expiresIn: REFRESH_TOKEN_EXPIRY }
        );

        const newHash = hashToken(newRefreshToken);
        const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MS);

        await RefreshToken.create({
            user: user._id,
            tokenHash: newHash,
            deviceId,
            userAgent: req.headers["user-agent"] || "",
            ip: req.ip || req.socket?.remoteAddress || "",
            expiresAt,
            lastUsedAt: new Date(),
        });

        const isProduction = process.env.NODE_ENV === "production";

        res.cookie("token", newAccessToken, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: ACCESS_TOKEN_MS,
            path: "/",
        });

        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: REFRESH_TOKEN_MS,
            path: "/",
        });

        res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Logout (Current Device)
export const logout = async (req, res) => {
    try {
        const incomingRefreshToken = req.cookies?.refreshToken;
        const deviceId = req.cookies?.deviceId || req.headers["x-device-id"];

        if (req.user?.userId && deviceId) {
            await RefreshToken.deleteMany({ user: req.user.userId, deviceId });
        } else if (incomingRefreshToken) {
            const hash = hashToken(incomingRefreshToken);
            await RefreshToken.deleteMany({ tokenHash: hash });
        }

        const isProduction = process.env.NODE_ENV === "production";

        res.clearCookie("token", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            path: "/",
        });

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            path: "/",
        });

        res.status(200).json({
            success: true,
            message: "Logged out successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Logout All Devices
export const logoutAllDevices = async (req, res) => {
    try {
        if (req.user?.userId) {
            await RefreshToken.deleteMany({ user: req.user.userId });
        }

        const isProduction = process.env.NODE_ENV === "production";

        res.clearCookie("token", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            path: "/",
        });

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            path: "/",
        });

        res.status(200).json({
            success: true,
            message: "Logged out from all devices successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Forgot Password - Request OTP
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email, isDeleted: false });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "User account is suspended",
            });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const { encryptedText, iv } = encrypt(otp, OTP_SECRET_KEY);

        user.forgotPasswordOtp = encryptedText;
        user.forgotPasswordOtpIv = iv;
        user.forgotPasswordOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
        user.forgotPasswordOtpAttempts = 0;

        await user.save();

        try {
            await sendOtpEmail(user.email, user.name, otp);
        } catch (mailError) {
            console.error("Mail sending failed:", mailError);
            if (process.env.NODE_ENV !== "production") {
                console.log(`\n========================================`);
                console.log(`[DEV MODE ONLY] Verification OTP for ${user.email}: ${otp}`);
                console.log(`========================================\n`);
                return res.status(200).json({
                    success: true,
                    message: "OTP simulated successfully (logged to server console in dev mode)",
                });
            }
            return res.status(500).json({
                success: false,
                message: "Failed to send OTP email. Please try again later.",
            });
        }

        res.status(200).json({
            success: true,
            message: "OTP sent successfully to your email",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Verify OTP
export const verifyForgotPasswordOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({ email, isDeleted: false });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (!user.forgotPasswordOtp || !user.forgotPasswordOtpIv || !user.forgotPasswordOtpExpiresAt) {
            return res.status(400).json({
                success: false,
                message: "No active password reset request found for this user",
            });
        }

        if (new Date() > user.forgotPasswordOtpExpiresAt) {
            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new one.",
            });
        }

        const decryptedOtp = decrypt(user.forgotPasswordOtp, user.forgotPasswordOtpIv, OTP_SECRET_KEY);

        if (otp !== decryptedOtp) {
            user.forgotPasswordOtpAttempts += 1;

            if (user.forgotPasswordOtpAttempts >= 5) {
                user.forgotPasswordOtp = null;
                user.forgotPasswordOtpIv = null;
                user.forgotPasswordOtpExpiresAt = null;
                user.forgotPasswordOtpAttempts = 0;
                await user.save();

                return res.status(400).json({
                    success: false,
                    message: "Too many attempts. Request a new OTP.",
                });
            }

            await user.save();

            const remainingAttempts = 5 - user.forgotPasswordOtpAttempts;
            return res.status(400).json({
                success: false,
                message: `Invalid OTP. You have ${remainingAttempts} attempts remaining.`,
            });
        }

        user.forgotPasswordOtp = null;
        user.forgotPasswordOtpIv = null;
        user.forgotPasswordOtpExpiresAt = null;
        user.forgotPasswordOtpAttempts = 0;
        await user.save();

        const resetToken = jwt.sign(
            {
                userId: user._id,
                purpose: "reset-password",
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "15m",
            }
        );

        res.status(200).json({
            success: true,
            message: "OTP verified successfully",
            token: resetToken,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Reset Password
export const resetPassword = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication token required",
            });
        }

        const token = authHeader.split(" ")[1];
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired reset token",
            });
        }

        if (decoded.purpose !== "reset-password") {
            return res.status(403).json({
                success: false,
                message: "Invalid token purpose",
            });
        }

        const { password } = req.body;
        const { encryptedText, iv } = encrypt(password, SECRET_KEY);

        const user = await User.findById(decoded.userId);
        if (!user || user.isDeleted) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        user.password = encryptedText;
        user.passwordIv = iv;
        await user.save();

        await RefreshToken.deleteMany({ user: user._id });

        res.status(200).json({
            success: true,
            message: "Password reset successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get User Related Tasks (Frontend & Admin)
export const frontendGetUserTasks = async (req, res) => {
    try {
        const { userId } = req.params;

        // Fetch all non-deleted tasks assigned to this user
        const tasks = await Task.find({
            assignedTo: userId,
            isDeleted: false,
        })
            .populate("project", "name type status")
            .populate("createdBy", "name email")
            .sort({ dueDate: 1, createdAt: -1 });

        const total = tasks.length;
        const completed = tasks.filter((t) => t.status === "completed").length;
        const inProgress = tasks.filter((t) => t.status === "in-progress").length;
        const todo = tasks.filter((t) => t.status === "to-do").length;
        const review = tasks.filter((t) => t.status === "review").length;

        res.status(200).json({
            success: true,
            data: tasks,
            stats: {
                total,
                completed,
                inProgress,
                todo,
                review,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get User Shared Credentials (Frontend & Admin)
export const frontendGetUserCredentials = async (req, res) => {
    try {
        const { userId } = req.params;

        const targetUser = await User.findOne({ _id: userId, isDeleted: false }, "_id customer");
        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (
            req.user?.type !== "super-admin" &&
            targetUser.customer?.toString() !== req.user?.customer
        ) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        const accesses = await CredentialAccess.find({
            user: userId,
            isRevoked: false,
        })
            .populate({
                path: "credential",
                match: { isDeleted: false },
                populate: {
                    path: "project",
                    select: "name type status customer",
                },
            })
            .populate("grantedBy", "name email")
            .sort({ createdAt: -1 });

        const validAccesses = accesses.filter((item) => {
            if (!item.credential) return false;
            if (req.user?.type !== "super-admin") {
                const credCustomer =
                    item.credential.customer?.toString() ||
                    item.credential.project?.customer?.toString();
                return credCustomer === req.user?.customer;
            }
            return true;
        });

        const data = validAccesses.map((item) => ({
            ...item.toObject(),
            credential: formatCredentialResponse(item.credential, CREDENTIAL_SECRET_KEY, {
                includeSecrets: false,
                includeEnvContent: false,
            }),
        }));

        const total = data.length;
        const project = data.filter((a) => a.credential.scope !== "company").length;
        const company = data.filter((a) => a.credential.scope === "company").length;
        const general = data.filter((a) => a.credential.credentialType === "general").length;
        const development = data.filter((a) => a.credential.credentialType === "development").length;

        res.status(200).json({
            success: true,
            data,
            stats: {
                total,
                project,
                company,
                general,
                development,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};