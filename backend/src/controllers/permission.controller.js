import mongoose from "mongoose";
import Permission from "../models/permission.model.js";
import User from "../models/user.model.js";

// ===========================
// Super Admin APIs
// ===========================

// Create Permission
export const adminCreatePermission = async (req, res) => {
    try {
        const { name, code, module } = req.body;
        if (!name || !code || !module) {
            return res.status(400).json({
                success: false,
                message: "Name, code and module are required.",
            });
        }

        const exists = await Permission.findOne({
            $or: [
                { name: name.trim() },
                { code: code.trim().toLowerCase() },
            ],
        });

        if (exists) {
            return res.status(409).json({
                success: false,
                message: "Permission already exists.",
            });
        }

        const permission = await Permission.create({
            name: name.trim(),
            code: code.trim().toLowerCase(),
            module,
        });

        return res.status(201).json({
            success: true,
            message: "Permission created successfully.",
            data: permission,
        });
    } catch (error) {
        console.error("Create Permission Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};

// Get All Permissions
export const adminGetPermissions = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            search = "",
            module,
            sortBy = "module",
            order = "asc",
        } = req.query;

        const query = {};

        if (module) {
            query.module = module;
        }

        if (search) {
            query.$or = [
                {
                    name: {
                        $regex: search,
                        $options: "i",
                    },
                },
                {
                    code: {
                        $regex: search,
                        $options: "i",
                    },
                },
                {
                    module: {
                        $regex: search,
                        $options: "i",
                    },
                },
            ];
        }

        const total = await Permission.countDocuments(query);

        const permissions = await Permission.find(query)
            .sort({
                [sortBy]: order === "asc" ? 1 : -1,
            })
            .skip((Number(page) - 1) * Number(limit))
            .limit(Number(limit));

        return res.status(200).json({
            success: true,
            total,
            page: Number(page),
            limit: Number(limit),
            data: permissions,
        });
    } catch (error) {
        console.error("Get Permissions Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};

// Get Permission
export const adminGetPermissionById = async (req, res) => {
    try {
        const { permissionId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(permissionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid permission id.",
            });
        }

        const permission = await Permission.findById(permissionId);

        if (!permission) {
            return res.status(404).json({
                success: false,
                message: "Permission not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: permission,
        });
    } catch (error) {
        console.error("Get Permission Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};

// Update Permission
export const adminUpdatePermission = async (req, res) => {
    try {
        const { permissionId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(permissionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid permission id.",
            });
        }

        const permission = await Permission.findById(permissionId);

        if (!permission) {
            return res.status(404).json({
                success: false,
                message: "Permission not found.",
            });
        }

        if (req.body.name || req.body.code) {
            const exists = await Permission.findOne({
                _id: {
                    $ne: permissionId,
                },
                $or: [
                    {
                        name: req.body.name?.trim(),
                    },
                    {
                        code: req.body.code?.trim().toLowerCase(),
                    },
                ],
            });

            if (exists) {
                return res.status(409).json({
                    success: false,
                    message: "Permission already exists.",
                });
            }
        }

        permission.name = req.body.name?.trim() ?? permission.name;
        permission.code = req.body.code?.trim().toLowerCase() ?? permission.code;
        permission.module = req.body.module ?? permission.module;

        await permission.save();

        return res.status(200).json({
            success: true,
            message: "Permission updated successfully.",
            data: permission,
        });
    } catch (error) {
        console.error("Update Permission Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};

// Delete Permission
export const adminDeletePermission = async (req, res) => {
    try {
        const { permissionId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(permissionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid permission id.",
            });
        }

        const permission = await Permission.findByIdAndDelete(permissionId);

        if (!permission) {
            return res.status(404).json({
                success: false,
                message: "Permission not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Permission deleted successfully.",
        });
    } catch (error) {
        console.error("Delete Permission Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};

// Group By Module
export const adminGetPermissionsByModule = async (req, res) => {
    try {
        const permissions = await Permission.find()
            .sort({
                module: 1,
                name: 1,
            });

        const grouped = permissions.reduce((acc, permission) => {
            if (!acc[permission.module]) {
                acc[permission.module] = [];
            }
            acc[permission.module].push(permission);
            return acc;
        }, {});

        return res.status(200).json({
            success: true,
            data: grouped,
        });
    } catch (error) {
        console.error("Group Permission Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};

// Get User Permissions
export const adminGetUserPermissions = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId)
      .select("permissions")
      .populate("permissions", "_id");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      data: user.permissions.map((p) => p._id),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// Update User Permissions
export const adminUpdateUserPermissions = async (req, res) => {
  try {
    const { userId } = req.params;
    const { permissions } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      {
        permissions,
      },
      {
        new: true,
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.json({
      success: true,
      message: "Permissions updated successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// ===========================
// Frontend APIs (Admin/Employee)
// ===========================

export const frontendCreatePermission = adminCreatePermission;
export const frontendGetPermissions = adminGetPermissions;
export const frontendGetPermissionById = adminGetPermissionById;
export const frontendUpdatePermission = adminUpdatePermission;
export const frontendDeletePermission = adminDeletePermission;
export const frontendGetPermissionsByModule = adminGetPermissionsByModule;
export const frontendGetUserPermissions = adminGetUserPermissions;
export const frontendUpdateUserPermissions = adminUpdateUserPermissions;