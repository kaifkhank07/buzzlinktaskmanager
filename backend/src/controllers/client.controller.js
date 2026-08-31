import Client from "../models/client.model.js";
import Project from "../models/project.model.js";

// ===========================
// Super Admin APIs
// ===========================

// Create Client
export const adminCreateClient = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            customer,
            contactPerson,
            isActive,
        } = req.body;

        const emailExists = await Client.findOne({
            email,
            customer,
            isDeleted: false,
        });

        if (emailExists) {
            return res.status(409).json({
                success: false,
                message: "Client already exists for this customer",
            });
        }

        const client = await Client.create({
            name,
            email,
            phone,
            customer,
            contactPerson,
            isActive,
        });

        res.status(201).json({
            success: true,
            message: "Client created successfully",
            data: client,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Clients
export const adminGetClients = async (req, res) => {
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
                { clientId: { $regex: search, $options: "i" } },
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

        const total = await Client.countDocuments(query);

        const clients = await Client.find(query)
            .populate("customer", "name customerId")
            .sort({ [sortBy]: order })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            total,
            page,
            limit,
            data: clients,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Client
export const adminGetClientById = async (req, res) => {
    try {
        const client = await Client.findOne({
            _id: req.params.clientId,
            isDeleted: false,
        }).populate("customer", "name customerId");

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found",
            });
        }

        res.status(200).json({
            success: true,
            data: client,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Client
export const adminUpdateClient = async (req, res) => {
    try {
        const client = await Client.findOne({
            _id: req.params.clientId,
            isDeleted: false,
        });

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found",
            });
        }

        const customer = req.body.customer ?? client.customer;
        const email = req.body.email ?? client.email;

        const emailExists = await Client.findOne({
            _id: { $ne: req.params.clientId },
            email,
            customer,
            isDeleted: false,
        });

        if (emailExists) {
            return res.status(409).json({
                success: false,
                message: "Client already exists for this customer",
            });
        }

        client.name = req.body.name ?? client.name;
        client.email = email;
        client.phone = req.body.phone ?? client.phone;
        client.customer = customer;
        client.contactPerson =
            req.body.contactPerson ?? client.contactPerson;
        client.isActive = req.body.isActive ?? client.isActive;

        await client.save();

        res.status(200).json({
            success: true,
            message: "Client updated successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Soft Delete
export const adminDeleteClient = async (req, res) => {
    try {
        const client = await Client.findOne({
            _id: req.params.clientId,
            isDeleted: false,
        });

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found",
            });
        }

        client.isDeleted = true;
        client.deletedAt = new Date();

        await client.save();

        res.status(200).json({
            success: true,
            message: "Client deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Restore Client
export const adminRestoreClient = async (req, res) => {
    try {
        const client = await Client.findOne({
            _id: req.params.clientId,
            isDeleted: true,
        });

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Deleted client not found",
            });
        }

        client.isDeleted = false;
        client.deletedAt = null;
        client.deletedBy = null;

        await client.save();

        res.status(200).json({
            success: true,
            message: "Client restored successfully",
            data: client,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Permanently Delete All Soft-Deleted Clients
export const adminPurgeDeletedClients = async (req, res) => {
    try {
        const result = await Client.deleteMany({ isDeleted: true });

        res.json({
            success: true,
            message: `${result.deletedCount} deleted client(s) permanently removed.`,
            deletedCount: result.deletedCount,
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

// Create Client (Frontend)
export const frontendCreateClient = async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            contactPerson,
            isActive,
        } = req.body;

        // Tenant Isolation
        const customer = req.user.customer;

        const emailExists = await Client.findOne({
            email,
            customer,
            isDeleted: false,
        });

        if (emailExists) {
            return res.status(409).json({
                success: false,
                message: "Client already exists for this customer",
            });
        }

        const client = await Client.create({
            name,
            email,
            phone,
            customer,
            contactPerson,
            isActive,
        });

        res.status(201).json({
            success: true,
            message: "Client created successfully",
            data: client,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Clients (Frontend)
export const frontendGetClients = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const search = req.query.search || "";
        const isDeleted = req.query.isDeleted;

        const sortBy = req.query.sortBy || "createdAt";
        const order = req.query.order === "asc" ? 1 : -1;

        // Tenant Isolation
        const customer = req.user.customer;

        const query = {
            customer,
            $or: [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { clientId: { $regex: search, $options: "i" } },
            ],
        };

        // Filter by deleted status
        if (isDeleted !== undefined) {
            query.isDeleted = isDeleted === "true";
        }

        const total = await Client.countDocuments(query);

        const clients = await Client.find(query)
            .populate("customer", "name customerId")
            .sort({ [sortBy]: order })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            total,
            page,
            limit,
            data: clients,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Client (Frontend)
export const frontendGetClientById = async (req, res) => {
    try {
        const client = await Client.findOne({
            _id: req.params.clientId,
            customer: req.user.customer, // Tenant isolation
            isDeleted: false,
        }).populate("customer", "name customerId");

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found",
            });
        }

        res.status(200).json({
            success: true,
            data: client,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Client (Frontend)
export const frontendUpdateClient = async (req, res) => {
    try {
        const client = await Client.findOne({
            _id: req.params.clientId,
            customer: req.user.customer, // Tenant isolation
            isDeleted: false,
        });

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found",
            });
        }

        const customer = req.user.customer; // Force Tenant isolation
        const email = req.body.email ?? client.email;

        const emailExists = await Client.findOne({
            _id: { $ne: req.params.clientId },
            email,
            customer,
            isDeleted: false,
        });

        if (emailExists) {
            return res.status(409).json({
                success: false,
                message: "Client already exists for this customer",
            });
        }

        client.name = req.body.name ?? client.name;
        client.email = email;
        client.phone = req.body.phone ?? client.phone;
        client.customer = customer;
        client.contactPerson =
            req.body.contactPerson ?? client.contactPerson;
        client.isActive = req.body.isActive ?? client.isActive;

        await client.save();

        res.status(200).json({
            success: true,
            message: "Client updated successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Soft Delete (Frontend)
export const frontendDeleteClient = async (req, res) => {
    try {
        const client = await Client.findOne({
            _id: req.params.clientId,
            customer: req.user.customer, // Tenant isolation
            isDeleted: false,
        });

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Client not found",
            });
        }

        client.isDeleted = true;
        client.deletedAt = new Date();

        await client.save();

        res.status(200).json({
            success: true,
            message: "Client deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Restore Client (Frontend)
export const frontendRestoreClient = async (req, res) => {
    try {
        const client = await Client.findOne({
            _id: req.params.clientId,
            customer: req.user.customer, // Tenant isolation
            isDeleted: true,
        });

        if (!client) {
            return res.status(404).json({
                success: false,
                message: "Deleted client not found",
            });
        }

        client.isDeleted = false;
        client.deletedAt = null;
        client.deletedBy = null;

        await client.save();

        res.status(200).json({
            success: true,
            message: "Client restored successfully",
            data: client,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Client Related Projects (Frontend & Admin)
export const frontendGetClientProjects = async (req, res) => {
    try {
        const { clientId } = req.params;

        const projects = await Project.find({
            client: clientId,
            isDeleted: false,
        })
            .populate("createdBy", "name email")
            .populate("customer", "name customerId")
            .sort({ createdAt: -1 });

        const total = projects.length;
        const active = projects.filter((p) => p.status === "active").length;
        const onHold = projects.filter((p) => p.status === "on-hold").length;
        const completed = projects.filter((p) => p.status === "completed").length;

        res.status(200).json({
            success: true,
            data: projects,
            stats: {
                total,
                active,
                onHold,
                completed,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};