import Role from "../models/role.model.js";

// ===========================
// Super Admin APIs
// ===========================

// Create Role
export const adminCreateRole = async (req, res) => {
  try {
    const { name, description, isActive } = req.body;

    const existingRole = await Role.findOne({
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      isDeleted: false,
    });

    if (existingRole) {
      return res.status(409).json({
        success: false,
        message: "Role already exists",
      });
    }

    const role = await Role.create({
      name,
      description,
      isActive,
    });

    res.status(201).json({
      success: true,
      message: "Role created successfully",
      data: role,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Roles
export const adminGetRoles = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = req.query.search || "";
    const sortBy = req.query.sortBy || "createdAt";
    const order = req.query.order === "asc" ? 1 : -1;

    const query = {
      isDeleted: false,
      name: {
        $regex: search,
        $options: "i",
      },
    };

    const total = await Role.countDocuments(query);

    const roles = await Role.find(query)
      .sort({ [sortBy]: order })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      total,
      page,
      limit,
      data: roles,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Role
export const adminGetRoleById = async (req, res) => {
  try {
    const role = await Role.findOne({
      _id: req.params.roleId,
      isDeleted: false,
    });

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    res.status(200).json({
      success: true,
      data: role,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Role
export const adminUpdateRole = async (req, res) => {
  try {
    const role = await Role.findOne({
      _id: req.params.roleId,
      isDeleted: false,
    });

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    if (req.body.name) {
      const existingRole = await Role.findOne({
        name: { $regex: new RegExp(`^${req.body.name}$`, 'i') },
        _id: { $ne: req.params.roleId },
        isDeleted: false,
      });

      if (existingRole) {
        return res.status(409).json({
          success: false,
          message: "Role already exists",
        });
      }
    }

    role.name = req.body.name ?? role.name;
    role.description = req.body.description ?? role.description;
    role.isActive = req.body.isActive ?? role.isActive;

    await role.save();

    res.status(200).json({
      success: true,
      message: "Role updated successfully",
      data: role,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Soft Delete Role
export const adminDeleteRole = async (req, res) => {
  try {
    const role = await Role.findOne({
      _id: req.params.roleId,
      isDeleted: false,
    });

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found",
      });
    }

    role.isDeleted = true;
    role.deletedAt = new Date();
    role.deletedBy = req.user?._id || null;

    await role.save();

    res.status(200).json({
      success: true,
      message: "Role deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// ===========================
// Frontend APIs
// ===========================

// Get Active Roles
export const frontendGetRoles = async (req, res) => {
  try {
    const search = req.query.search || "";

    const roles = await Role.find({
      isActive: true,
      isDeleted: false,
      name: {
        $regex: search,
        $options: "i",
      },
    }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      data: roles,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};