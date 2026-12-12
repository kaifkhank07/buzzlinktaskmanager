import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const authenticate = (req, res, next) => {
    const token = req.cookies?.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication required",
        });
    }

    try {
        const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
        const decoded = jwt.verify(token, secret);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token",
        });
    }
};

export const authorizeSuperAdmin = (req, res, next) => {
    if (req.user?.type !== "super-admin") {
        return res.status(403).json({
            success: false,
            message: "Unauthorized. Super Admin access required.",
        });
    }
    next();
};

export const loadActiveAuthUser = async (req) => {
    const user = await User.findOne({
        _id: req.user?.userId,
        isDeleted: false,
        isActive: true,
    })
        .select("_id type customer permissions isActive isDeleted")
        .populate("permissions", "code")
        .populate("customer", "isActive isDeleted");

    if (!user) {
        return { errorStatus: 401, errorMessage: "User account is inactive or not found." };
    }

    if (user.type !== "super-admin") {
        if (!user.customer || user.customer.isDeleted || !user.customer.isActive) {
            return { errorStatus: 403, errorMessage: "Customer account is inactive or unavailable." };
        }
    }

    return { user };
};

export const hasUserPermission = (userDoc, permissionCode) => {
    if (!userDoc) return false;
    if (userDoc.type === "super-admin" || userDoc.type === "admin") {
        return true;
    }
    return Boolean(userDoc.permissions?.some((perm) => perm.code === permissionCode));
};

export const authenticateActiveUser = async (req, res, next) => {
    try {
        const { user, errorStatus, errorMessage } = await loadActiveAuthUser(req);
        if (!user) {
            return res.status(errorStatus).json({
                success: false,
                message: errorMessage,
            });
        }
        req.authUser = user;
        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

export const authorizePermission = (permissionCode) => async (req, res, next) => {
    try {
        const { user, errorStatus, errorMessage } = await loadActiveAuthUser(req);
        if (!user) {
            return res.status(errorStatus).json({
                success: false,
                message: errorMessage,
            });
        }

        if (!hasUserPermission(user, permissionCode)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to perform this action.",
            });
        }

        req.authUser = user;
        next();
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
