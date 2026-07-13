import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import Department from "../models/department.model.js";
import Role from "../models/role.model.js";

// Create User
export const createUser = async (req, res) => {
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

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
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
export const getUsers = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const search = req.query.search || "";
        const customerId = req.query.customerId;
        const isDeleted = req.query.isDeleted;

        const sortBy = req.query.sortBy || "createdAt";
        const order = req.query.order === "asc" ? 1 : -1;

        const query = {
            // isDeleted: false,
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
export const getUserById = async (req, res) => {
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
export const updateUser = async (req, res) => {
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
            user.password = await bcrypt.hash(req.body.password, 10);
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
export const deleteUser = async (req, res) => {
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

        // user.deletedBy = req.user._id;

        await user.save();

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
export const restoreUser = async (req, res) => {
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

// Login User
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email and explicitly select password field
        const user = await User.findOne({
            email,
            isDeleted: false,
        }).select("+password");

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

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                userId: user._id,
                email: user.email,
                type: user.type,
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "7d",
            }
        );

        // Define cookie options
        const isProduction = process.env.NODE_ENV === "production";

        const cookieOptions = {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/",
        };

        // Set JWT in HTTP-only cookie
        res.cookie("token", token, cookieOptions);

        // Convert mongoose doc to object and remove password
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
            .populate("department", "name")
            .populate("role", "name")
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
            user.password = await bcrypt.hash(req.body.password, 10);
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

// Logout
export const logout = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/",
    });

    res.status(200).json({
        success: true,
        message: "Logged out successfully",
    });
};