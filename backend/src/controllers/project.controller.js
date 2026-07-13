import Project from "../models/project.model.js";
import Task from "../models/task.model.js";

// Create Project
export const createProject = async (req, res) => {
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
            createdBy: req.user._id,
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
export const getProjects = async (req, res) => {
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

        // Filter by customer
        if (customerId) {
            filter.customer = customerId;
        }

        // Filter by deleted status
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
export const getProject = async (req, res) => {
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
export const updateProject = async (req, res) => {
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
export const deleteProject = async (req, res) => {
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
        project.deletedBy = req.user._id;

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
export const restoreProject = async (req, res) => {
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

// Get my projects
export const getMyProjects = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const {
            search = "",
            status = "",
            type = "",
            isDeleted,
        } = req.query;

        // Find all project IDs where current user has tasks
        const projectIds = await Task.distinct("project", {
            assignedTo: req.user.userId,
            project: { $ne: null },
            isDeleted: false,
        });

        const filter = {
            _id: { $in: projectIds },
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