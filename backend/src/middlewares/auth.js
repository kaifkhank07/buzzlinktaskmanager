import jwt from "jsonwebtoken";

export const authenticate = (req, res, next) => {
    const token = req.cookies?.token;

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
