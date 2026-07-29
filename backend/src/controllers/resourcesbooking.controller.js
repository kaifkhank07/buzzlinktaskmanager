import ResourceBooking from "../models/resourcesbooking.model.js";
import Resources from "../models/resources.model.js";
import Project from "../models/project.model.js";

// ===========================
// Super Admin APIs
// ===========================

// Create Resource Booking
export const adminCreateResourceBooking = async (req, res) => {
    try {
        const {
            name,
            description,
            resource,
            project,
            bookedBy,
            startTime,
            endTime,
            status,
        } = req.body;

        // Check for overlapping booking of the same resource
        const existingBooking = await ResourceBooking.findOne({
            resource,
            status: { $ne: "rejected" },
            startTime: { $lt: endTime },
            endTime: { $gt: startTime },
        });

        if (existingBooking) {
            return res.status(409).json({
                success: false,
                message: "This resource is already booked for the selected time.",
            });
        }

        const booking = await ResourceBooking.create({
            name,
            description,
            resource,
            project,
            bookedBy,
            startTime,
            endTime,
            status,
        });

        return res.status(201).json({
            success: true,
            message: "Resource booking created successfully.",
            data: booking,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get All Resource Bookings
export const adminGetResourceBookings = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = "",
            status,
        } = req.query;

        const query = {};

        if (search) {
            query.name = {
                $regex: search,
                $options: "i",
            };
        }

        if (status) {
            query.status = status;
        }

        const total = await ResourceBooking.countDocuments(query);

        const bookings = await ResourceBooking.find(query)
            .populate("resource", "name")
            .populate("project", "name")
            .populate("bookedBy", "name email")
            .sort({ createdAt: -1 })
            .skip((page - 1) * Number(limit))
            .limit(Number(limit));

        return res.status(200).json({
            success: true,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit)),
            data: bookings,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Single Resource Booking
export const adminGetResourceBookingById = async (req, res) => {
    try {
        const booking = await ResourceBooking.findById(req.params.id)
            .populate("resource", "name")
            .populate("project", "name")
            .populate("bookedBy", "name email");

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: booking,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Resource Booking
export const adminUpdateResourceBooking = async (req, res) => {
    try {
        const booking = await ResourceBooking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
            });
        }

        const {
            name,
            description,
            resource,
            project,
            bookedBy,
            startTime,
            endTime,
            status,
        } = req.body;

        const newResource = resource ?? booking.resource;
        const newStartTime = startTime ?? booking.startTime;
        const newEndTime = endTime ?? booking.endTime;

        const existingBooking = await ResourceBooking.findOne({
            _id: { $ne: booking._id },
            resource: newResource,
            status: { $ne: "rejected" },
            startTime: { $lt: newEndTime },
            endTime: { $gt: newStartTime },
        });

        if (existingBooking) {
            return res.status(409).json({
                success: false,
                message: "This resource is already booked for the selected time.",
            });
        }

        booking.name = name ?? booking.name;
        booking.description = description ?? booking.description;
        booking.resource = resource ?? booking.resource;
        booking.project = project ?? booking.project;
        booking.bookedBy = bookedBy ?? booking.bookedBy;
        booking.startTime = startTime ?? booking.startTime;
        booking.endTime = endTime ?? booking.endTime;
        booking.status = status ?? booking.status;

        await booking.save();

        return res.status(200).json({
            success: true,
            message: "Booking updated successfully.",
            data: booking,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Resource Booking
export const adminDeleteResourceBooking = async (req, res) => {
    try {
        const booking = await ResourceBooking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
            });
        }

        await ResourceBooking.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Booking deleted successfully.",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};


// ===========================
// Frontend APIs (Admin/Employee)
// ===========================

// Create Resource Booking (Frontend)
export const frontendCreateResourceBooking = async (req, res) => {
    try {
        const {
            name,
            description,
            resource,
            project,
            bookedBy,
            startTime,
            endTime,
            status,
        } = req.body;

        // Force Tenant Isolation: Check if project & resource belong to user's customer
        const projectDoc = await Project.findOne({ _id: project, customer: req.user.customer });
        if (!projectDoc) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized project access.",
            });
        }

        const resourceDoc = await Resources.findOne({ _id: resource, customer: req.user.customer });
        if (!resourceDoc) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized resource access.",
            });
        }

        // Check for overlapping booking of the same resource
        const existingBooking = await ResourceBooking.findOne({
            resource,
            status: { $ne: "rejected" },
            startTime: { $lt: endTime },
            endTime: { $gt: startTime },
        });

        if (existingBooking) {
            return res.status(409).json({
                success: false,
                message: "This resource is already booked for the selected time.",
            });
        }

        const booking = await ResourceBooking.create({
            name,
            description,
            resource,
            project,
            bookedBy: bookedBy || req.user.userId,
            startTime,
            endTime,
            status,
        });

        return res.status(201).json({
            success: true,
            message: "Resource booking created successfully.",
            data: booking,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get All Resource Bookings (Frontend)
export const frontendGetResourceBookings = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = "",
            status,
        } = req.query;

        // Force Tenant Isolation: Find resources belonging to customer
        const resources = await Resources.find({ customer: req.user.customer }, "_id");
        const resourceIds = resources.map((r) => r._id);

        const query = {
            resource: { $in: resourceIds },
        };

        if (search) {
            query.name = {
                $regex: search,
                $options: "i",
            };
        }

        if (status) {
            query.status = status;
        }

        const total = await ResourceBooking.countDocuments(query);

        const bookings = await ResourceBooking.find(query)
            .populate("resource", "name")
            .populate("project", "name")
            .populate("bookedBy", "name email")
            .sort({ createdAt: -1 })
            .skip((page - 1) * Number(limit))
            .limit(Number(limit));

        return res.status(200).json({
            success: true,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit)),
            data: bookings,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Single Resource Booking (Frontend)
export const frontendGetResourceBookingById = async (req, res) => {
    try {
        const booking = await ResourceBooking.findById(req.params.id)
            .populate("resource")
            .populate("project")
            .populate("bookedBy", "name email");

        // Force Tenant Isolation
        if (!booking || !booking.resource || booking.resource.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
            });
        }

        return res.status(200).json({
            success: true,
            data: booking,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Resource Booking (Frontend)
export const frontendUpdateResourceBooking = async (req, res) => {
    try {
        const booking = await ResourceBooking.findById(req.params.id).populate("resource");

        // Force Tenant Isolation
        if (!booking || !booking.resource || booking.resource.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
            });
        }

        const {
            name,
            description,
            resource,
            project,
            bookedBy,
            startTime,
            endTime,
            status,
        } = req.body;

        const newResource = resource ?? booking.resource._id.toString();
        const newStartTime = startTime ?? booking.startTime;
        const newEndTime = endTime ?? booking.endTime;

        // If changing resource, verify it belongs to user's customer
        if (resource && resource !== booking.resource._id.toString()) {
            const resourceDoc = await Resources.findOne({ _id: resource, customer: req.user.customer });
            if (!resourceDoc) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized resource access.",
                });
            }
        }

        // If changing project, verify it belongs to user's customer
        if (project) {
            const projectDoc = await Project.findOne({ _id: project, customer: req.user.customer });
            if (!projectDoc) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized project access.",
                });
            }
        }

        const existingBooking = await ResourceBooking.findOne({
            _id: { $ne: booking._id },
            resource: newResource,
            status: { $ne: "rejected" },
            startTime: { $lt: newEndTime },
            endTime: { $gt: newStartTime },
        });

        if (existingBooking) {
            return res.status(409).json({
                success: false,
                message: "This resource is already booked for the selected time.",
            });
        }

        booking.name = name ?? booking.name;
        booking.description = description ?? booking.description;
        booking.resource = newResource;
        booking.project = project ?? booking.project;
        booking.bookedBy = bookedBy ?? booking.bookedBy;
        booking.startTime = startTime ?? booking.startTime;
        booking.endTime = endTime ?? booking.endTime;
        booking.status = status ?? booking.status;

        await booking.save();

        return res.status(200).json({
            success: true,
            message: "Booking updated successfully.",
            data: booking,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Resource Booking (Frontend)
export const frontendDeleteResourceBooking = async (req, res) => {
    try {
        const booking = await ResourceBooking.findById(req.params.id).populate("resource");

        // Force Tenant Isolation
        if (!booking || !booking.resource || booking.resource.customer?.toString() !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Booking not found.",
            });
        }

        await ResourceBooking.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Booking deleted successfully.",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};