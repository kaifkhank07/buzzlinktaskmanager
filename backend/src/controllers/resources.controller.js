import Resources from "../models/resources.model.js";

// ===========================
// Super Admin APIs
// ===========================

// Create Resource
export const adminCreateResource = async (req, res) => {
    try {
        const {
            name,
            description,
            type,
            customer,
            isActive,
        } = req.body;

        // Check duplicate resource name for same customer
        const existingResource = await Resources.findOne({
            customer,
            name: { $regex: `^${name}$`, $options: "i" },
            isDeleted: false,
        });

        if (existingResource) {
            return res.status(400).json({
                success: false,
                message: "Resource with this name already exists for this customer.",
            });
        }

        const resource = await Resources.create({
            name,
            description,
            type,
            customer,
            isActive,
        });

        return res.status(201).json({
            success: true,
            message: "Resource created successfully.",
            data: resource,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Resources
export const adminGetResources = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const search = req.query.search || "";
        const customerId = req.query.customerId;
        const isDeleted = req.query.isDeleted;

        const filter = {};

        if (search) {
            filter.name = {
                $regex: search,
                $options: "i",
            };
        }

        // Filter by customer
        if (customerId) {
            filter.customer = customerId;
        }

        // Filter by deleted status
        if (isDeleted !== undefined) {
            filter.isDeleted = isDeleted === "true";
        }

        const totalResources = await Resources.countDocuments(filter);

        const resources = await Resources.find(filter)
            .populate("customer", "name customerId")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return res.status(200).json({
            success: true,
            totalResources,
            totalPages: Math.ceil(totalResources / limit),
            currentPage: page,
            data: resources,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Single Resource
export const adminGetResourceById = async (req, res) => {
    try {
        const resource = await Resources.findById(req.params.id)
            .populate("customer", "name customerId");

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: "Resource not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: resource,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Resource
export const adminUpdateResource = async (req, res) => {
    try {
        const {
            name,
            description,
            type,
            customer,
            isActive,
        } = req.body;

        const resource = await Resources.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: "Resource not found.",
            });
        }

        // Check duplicate resource name for same customer
        const existingResource = await Resources.findOne({
            _id: { $ne: req.params.id },
            customer: customer || resource.customer,
            name: { $regex: `^${name}$`, $options: "i" },
            isDeleted: false,
        });

        if (existingResource) {
            return res.status(400).json({
                success: false,
                message: "Resource with this name already exists for this customer.",
            });
        }

        resource.name = name ?? resource.name;
        resource.description = description ?? resource.description;
        resource.type = type ?? resource.type;
        resource.customer = customer ?? resource.customer;

        if (typeof isActive === "boolean") {
            resource.isActive = isActive;
        }

        await resource.save();

        return res.status(200).json({
            success: true,
            message: "Resource updated successfully.",
            data: resource,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Resource (Soft Delete)
export const adminDeleteResource = async (req, res) => {
    try {
        const resource = await Resources.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: "Resource not found.",
            });
        }

        resource.isDeleted = true;
        resource.deletedAt = new Date();
        resource.deletedBy = req.user.userId;

        await resource.save();

        res.status(200).json({
            success: true,
            message: "Resource deleted successfully.",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Restore Resource
export const adminRestoreResource = async (req, res) => {
    try {
        const resource = await Resources.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: "Resource not found.",
            });
        }

        resource.isDeleted = false;
        resource.deletedAt = null;
        resource.deletedBy = null;

        await resource.save();

        res.status(200).json({
            success: true,
            message: "Resource restored successfully.",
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

// Create Resource (Frontend)
export const frontendCreateResource = async (req, res) => {
    try {
        const {
            name,
            description,
            type,
            isActive,
        } = req.body;

        // Force Tenant Isolation
        const customer = req.user.customer;

        // Check duplicate resource name for same customer
        const existingResource = await Resources.findOne({
            customer,
            name: { $regex: `^${name}$`, $options: "i" },
            isDeleted: false,
        });

        if (existingResource) {
            return res.status(400).json({
                success: false,
                message: "Resource with this name already exists for this customer.",
            });
        }

        const resource = await Resources.create({
            name,
            description,
            type,
            customer,
            isActive,
        });

        return res.status(201).json({
            success: true,
            message: "Resource created successfully.",
            data: resource,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Resources (Frontend)
export const frontendGetResources = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const search = req.query.search || "";
        const isDeleted = req.query.isDeleted;

        // Force Tenant Isolation
        const customer = req.user.customer;

        const filter = { customer };

        if (search) {
            filter.name = {
                $regex: search,
                $options: "i",
            };
        }

        // Filter by deleted status
        if (isDeleted !== undefined) {
            filter.isDeleted = isDeleted === "true";
        }

        const totalResources = await Resources.countDocuments(filter);

        const resources = await Resources.find(filter)
            .populate("customer", "name customerId")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        return res.status(200).json({
            success: true,
            totalResources,
            totalPages: Math.ceil(totalResources / limit),
            currentPage: page,
            data: resources,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Single Resource (Frontend)
export const frontendGetResourceById = async (req, res) => {
    try {
        // Force Tenant Isolation
        const resource = await Resources.findOne({
            _id: req.params.id,
            customer: req.user.customer,
        }).populate("customer", "name customerId");

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: "Resource not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: resource,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Resource (Frontend)
export const frontendUpdateResource = async (req, res) => {
    try {
        const {
            name,
            description,
            type,
            isActive,
        } = req.body;

        // Force Tenant Isolation
        const customer = req.user.customer;

        const resource = await Resources.findOne({
            _id: req.params.id,
            customer,
        });

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: "Resource not found.",
            });
        }

        // Check duplicate resource name for same customer
        const existingResource = await Resources.findOne({
            _id: { $ne: req.params.id },
            customer,
            name: { $regex: `^${name}$`, $options: "i" },
            isDeleted: false,
        });

        if (existingResource) {
            return res.status(400).json({
                success: false,
                message: "Resource with this name already exists for this customer.",
            });
        }

        resource.name = name ?? resource.name;
        resource.description = description ?? resource.description;
        resource.type = type ?? resource.type;
        resource.customer = customer; // Enforce tenant isolation

        if (typeof isActive === "boolean") {
            resource.isActive = isActive;
        }

        await resource.save();

        return res.status(200).json({
            success: true,
            message: "Resource updated successfully.",
            data: resource,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Resource (Frontend)
export const frontendDeleteResource = async (req, res) => {
    try {
        // Force Tenant Isolation
        const resource = await Resources.findOne({
            _id: req.params.id,
            customer: req.user.customer,
        });

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: "Resource not found.",
            });
        }

        resource.isDeleted = true;
        resource.deletedAt = new Date();
        resource.deletedBy = req.user.userId;

        await resource.save();

        res.status(200).json({
            success: true,
            message: "Resource deleted successfully.",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Restore Resource (Frontend)
export const frontendRestoreResource = async (req, res) => {
    try {
        // Force Tenant Isolation
        const resource = await Resources.findOne({
            _id: req.params.id,
            customer: req.user.customer,
        });

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: "Resource not found.",
            });
        }

        resource.isDeleted = false;
        resource.deletedAt = null;
        resource.deletedBy = null;

        await resource.save();

        res.status(200).json({
            success: true,
            message: "Resource restored successfully.",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};