import ResourceBooking from "../models/resourcesbooking.model.js";

// Create Resource Booking
export const createResourceBooking = async (req, res) => {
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
            status: { $ne: "rejected" }, // Ignore rejected bookings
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
export const getResourceBookings = async (req, res) => {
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
export const getResourceBooking = async (req, res) => {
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
export const updateResourceBooking = async (req, res) => {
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
export const deleteResourceBooking = async (req, res) => {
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