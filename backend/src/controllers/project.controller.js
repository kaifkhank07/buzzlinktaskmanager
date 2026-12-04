import Project from "../models/project.model.js";
import Task from "../models/task.model.js";
import Credential from "../models/credential.model.js";
import CredentialAccess from "../models/credentialaccess.model.js";
import { formatCredentialResponse } from "../utils/credentialHelper.js";

const CREDENTIAL_SECRET_KEY = process.env.CREDENTIAL_SECRET_KEY;

// ===========================
// Super Admin APIs
// ===========================

// Create Project
export const adminCreateProject = async (req, res) => {
    try {
        const {
            name,
            description,
            type,
            status,
            startDate,
            endDate,
            client,
            customer,
        } = req.body;

        const project = await Project.create({
            name,
            description,
            type,
            status,
            startDate,
            endDate,
            client,
            customer,
            createdBy: req.user.userId,
        });

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Projects
export const adminGetProjects = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const search = req.query.search || "";
        const status = req.query.status || "";
        const type = req.query.type || "";

        const customerId = req.query.customerId;
        const isDeleted = req.query.isDeleted;

        const filter = {};

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
            ];
        }

        if (status) {
            filter.status = status;
        }

        if (type) {
            filter.type = type;
        }

        if (customerId) {
            filter.customer = customerId;
        }

        if (isDeleted !== undefined) {
            filter.isDeleted = isDeleted === "true";
        }

        const projects = await Project.find(filter)
            .populate("customer", "name customerId")
            .populate("client", "name clientId")
            .populate("createdBy", "name")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalProjects = await Project.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: projects,
            total: totalProjects,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Single Project
export const adminGetProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("customer", "name customerId")
            .populate("client")
            .populate("createdBy", "name email");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        res.status(200).json({
            success: true,
            data: project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Project
export const adminUpdateProject = async (req, res) => {
    try {
        const project = await Project.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Project (Soft Delete)
export const adminDeleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        project.isDeleted = true;
        project.deletedAt = new Date();
        project.deletedBy = req.user.userId;

        await project.save();

        res.status(200).json({
            success: true,
            message: "Project deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Restore Project
export const adminRestoreProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        project.isDeleted = false;
        project.deletedAt = null;
        project.deletedBy = null;

        await project.save();

        res.status(200).json({
            success: true,
            message: "Project restored successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Permanently Delete All Soft-Deleted Projects
export const adminPurgeDeletedProjects = async (req, res) => {
    try {
        const result = await Project.deleteMany({ isDeleted: true });

        res.json({
            success: true,
            message: `${result.deletedCount} deleted project(s) permanently removed.`,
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

// Create Project (Frontend)
export const frontendCreateProject = async (req, res) => {
    try {
        const {
            name,
            description,
            type,
            status,
            startDate,
            endDate,
            client,
        } = req.body;

        // Force Tenant Isolation
        const customer = req.user.customer;

        const project = await Project.create({
            name,
            description,
            type,
            status,
            startDate,
            endDate,
            client,
            customer,
            createdBy: req.user.userId,
        });

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Projects (Frontend)
export const frontendGetProjects = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const search = req.query.search || "";
        const status = req.query.status || "";
        const type = req.query.type || "";
        const isDeleted = req.query.isDeleted;

        // Force Tenant Isolation
        const customer = req.user.customer;

        const filter = { customer };

        if (search) {
            filter.name = { $regex: search, $options: "i" };
        }

        if (status) {
            filter.status = status;
        }

        if (type) {
            filter.type = type;
        }

        if (isDeleted !== undefined) {
            filter.isDeleted = isDeleted === "true";
        }

        const projects = await Project.find(filter)
            .populate("customer", "name customerId")
            .populate("client", "name clientId")
            .populate("createdBy", "name")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const totalProjects = await Project.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: projects,
            total: totalProjects,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Single Project (Frontend)
export const frontendGetProjectById = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            customer: req.user.customer, // Tenant isolation
        })
            .populate("customer", "name customerId")
            .populate("client")
            .populate("createdBy", "name email");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        res.status(200).json({
            success: true,
            data: project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Project (Frontend)
export const frontendUpdateProject = async (req, res) => {
    try {
        const customer = req.user.customer;

        // Enforce tenant scoping during update
        const project = await Project.findOneAndUpdate(
            { _id: req.params.id, customer },
            {
                ...req.body,
                customer, // Override any customer changes
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: project,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Project (Frontend)
export const frontendDeleteProject = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            customer: req.user.customer, // Tenant isolation
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        project.isDeleted = true;
        project.deletedAt = new Date();
        project.deletedBy = req.user.userId;

        await project.save();

        res.status(200).json({
            success: true,
            message: "Project deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Restore Project (Frontend)
export const frontendRestoreProject = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            customer: req.user.customer, // Tenant isolation
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        project.isDeleted = false;
        project.deletedAt = null;
        project.deletedBy = null;

        await project.save();

        res.status(200).json({
            success: true,
            message: "Project restored successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get My Projects (Frontend)
export const frontendGetMyProjects = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const {
            search = "",
            status = "",
            type = "",
            isDeleted,
            sortBy = "createdAt",
            order = "desc",
        } = req.query;

        // Find project IDs from tasks assigned to current user
        const taskProjectIds = await Task.distinct("project", {
            assignedTo: req.user.userId,
            project: { $ne: null },
            isDeleted: false,
        });

        // Find project IDs from non-revoked credential accesses granted to current user
        const credentialIds = await CredentialAccess.distinct("credential", {
            user: req.user.userId,
            isRevoked: false,
        });

        const credentialProjectIds = credentialIds.length
            ? await Credential.distinct("project", {
                  _id: { $in: credentialIds },
                  project: { $ne: null },
                  isDeleted: false,
              })
            : [];

        const projectIds = [...taskProjectIds, ...credentialProjectIds];

        // Force Tenant Isolation
        const filter = {
            _id: { $in: projectIds },
            customer: req.user.customer, // Enforced
        };

        if (search) {
            filter.name = {
                $regex: search,
                $options: "i",
            };
        }

        if (status) {
            filter.status = status;
        }

        if (type) {
            filter.type = type;
        }

        if (isDeleted !== undefined) {
            filter.isDeleted = isDeleted === "true";
        }

        const allowedSortFields = ["name", "createdAt", "updatedAt"];
        const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
        const sortOrder = order === "asc" ? 1 : -1;

        const projects = await Project.find(filter)
            .populate("customer", "name customerId")
            .populate("client", "name clientId")
            .populate("createdBy", "name")
            .sort({ [sortField]: sortOrder })
            .skip(skip)
            .limit(limit);

        const totalProjects = await Project.countDocuments(filter);

        res.status(200).json({
            success: true,
            data: projects,
            total: totalProjects,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Project Related Tasks (Frontend & Admin)
export const frontendGetProjectTasks = async (req, res) => {
    try {
        const { id } = req.params;

        const tasks = await Task.find({
            project: id,
            isDeleted: false,
        })
            .populate("assignedTo", "name email type")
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

// Get Project Related Credentials (Frontend & Admin)
export const frontendGetProjectCredentials = async (req, res) => {
    try {
        const { id } = req.params;

        const project = await Project.findOne({ _id: id, isDeleted: false }, "_id customer");
        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        if (
            req.user?.type !== "super-admin" &&
            project.customer?.toString() !== req.user?.customer
        ) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        const credentials = await Credential.find({
            project: id,
            isDeleted: false,
        })
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        const data = credentials.map((cred) =>
            formatCredentialResponse(cred, CREDENTIAL_SECRET_KEY, {
                includeSecrets: false,
                includeEnvContent: false,
            })
        );

        const total = data.length;
        const general = data.filter((c) => c.credentialType === "general").length;
        const development = data.filter((c) => c.credentialType === "development").length;

        res.status(200).json({
            success: true,
            data,
            stats: {
                total,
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