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
        if (resource) {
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

        if (newResource) {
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
        if (project) {
            const projectDoc = await Project.findOne({ _id: project, customer: req.user.customer });
            if (!projectDoc) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized project access.",
                });
            }
        }

        if (resource) {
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

        // Force Tenant Isolation: Find resources & projects belonging to customer
        const resources = await Resources.find({ customer: req.user.customer }, "_id");
        const resourceIds = resources.map((r) => r._id);

        const projects = await Project.find({ customer: req.user.customer }, "_id");
        const projectIds = projects.map((p) => p._id);

        const query = {
            $or: [
                { resource: { $in: resourceIds } },
                { project: { $in: projectIds } },
            ],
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

        const isResourceOwner = booking?.resource && booking.resource.customer?.toString() === req.user.customer;
        const isProjectOwner = booking?.project && booking.project.customer?.toString() === req.user.customer;

        // Force Tenant Isolation
        if (!booking || (!isResourceOwner && !isProjectOwner)) {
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
        const booking = await ResourceBooking.findById(req.params.id)
            .populate("resource")
            .populate("project");

        const isResourceOwner = booking?.resource && booking.resource.customer?.toString() === req.user.customer;
        const isProjectOwner = booking?.project && booking.project.customer?.toString() === req.user.customer;

        // Force Tenant Isolation
        if (!booking || (!isResourceOwner && !isProjectOwner)) {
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

        const currentResourceStr = booking.resource?._id?.toString() || null;
        const newResource = resource !== undefined ? resource : currentResourceStr;
        const newStartTime = startTime ?? booking.startTime;
        const newEndTime = endTime ?? booking.endTime;

        // If changing resource, verify it belongs to user's customer
        if (resource && resource !== currentResourceStr) {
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

        if (newResource) {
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
        const booking = await ResourceBooking.findById(req.params.id)
            .populate("resource")
            .populate("project");

        const isResourceOwner = booking?.resource && booking.resource.customer?.toString() === req.user.customer;
        const isProjectOwner = booking?.project && booking.project.customer?.toString() === req.user.customer;

        // Force Tenant Isolation
        if (!booking || (!isResourceOwner && !isProjectOwner)) {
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
// Public Availability API (Read-Only)
// ===========================
export const publicGetBookingAvailability = async (req, res) => {
    try {
        const { year, month } = req.query;

        const currentDate = new Date();
        const targetYear = year ? parseInt(year, 10) : currentDate.getFullYear();
        const targetMonth = month ? parseInt(month, 10) - 1 : currentDate.getMonth();

        // Month start & end boundary
        const rangeStart = new Date(Date.UTC(targetYear, targetMonth, 1, 0, 0, 0, 0));
        const rangeEnd = new Date(Date.UTC(targetYear, targetMonth + 1, 0, 23, 59, 59, 999));

        // Fetch non-rejected bookings that overlap with this month
        const bookings = await ResourceBooking.find({
            status: { $ne: "rejected" },
            startTime: { $lt: rangeEnd },
            endTime: { $gt: rangeStart },
        }).lean();

        const daysInMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
        const availability = [];
        const now = new Date();

        for (let day = 1; day <= daysInMonth; day++) {
            const monthStr = String(targetMonth + 1).padStart(2, "0");
            const dayStr = String(day).padStart(2, "0");
            const dateStr = `${targetYear}-${monthStr}-${dayStr}`;

            // First Half (12:00 AM -> 03:00 PM)
            const firstHalfStart = new Date(targetYear, targetMonth, day, 0, 0, 0, 0);
            const firstHalfEnd = new Date(targetYear, targetMonth, day, 15, 0, 0, 0);

            // Second Half (03:00 PM -> 12:00 AM next day)
            const secondHalfStart = new Date(targetYear, targetMonth, day, 15, 0, 0, 0);
            const secondHalfEnd = new Date(targetYear, targetMonth, day + 1, 0, 0, 0, 0);

            // Check if slots are in the past
            const isFirstHalfPast = firstHalfEnd <= now;
            const isSecondHalfPast = secondHalfEnd <= now;

            // Overlap condition: existing.startTime < slotEnd && existing.endTime > slotStart
            const isFirstHalfBlocked = isFirstHalfPast || bookings.some((b) => {
                const bStart = new Date(b.startTime);
                const bEnd = new Date(b.endTime);
                return bStart < firstHalfEnd && bEnd > firstHalfStart;
            });

            const isSecondHalfBlocked = isSecondHalfPast || bookings.some((b) => {
                const bStart = new Date(b.startTime);
                const bEnd = new Date(b.endTime);
                return bStart < secondHalfEnd && bEnd > secondHalfStart;
            });

            availability.push({
                date: dateStr,
                firstHalf: isFirstHalfBlocked ? "blocked" : "available",
                secondHalf: isSecondHalfBlocked ? "blocked" : "available",
            });
        }

        return res.status(200).json({
            success: true,
            data: availability,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};