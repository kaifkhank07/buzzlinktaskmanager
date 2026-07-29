import Customer from "../models/customer.model.js";

// ===========================
// Super Admin APIs
// ===========================

// Create Customer
export const adminCreateCustomer = async (req, res) => {
    try {
        const { name, email, phone, isActive } = req.body;

        const emailExists = await Customer.findOne({
            email,
            isDeleted: false,
        });

        if (emailExists) {
            return res.status(409).json({
                success: false,
                message: "Email already exists",
            });
        }

        const customer = await Customer.create({
            name,
            email,
            phone,
            isActive,
        });

        res.status(201).json({
            success: true,
            message: "Customer created successfully",
            data: customer,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get All Customers
export const adminGetCustomers = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const search = req.query.search || "";

        const sortBy = req.query.sortBy || "createdAt";
        const order = req.query.order === "asc" ? 1 : -1;

        const query = {
            isDeleted: false,
            $or: [
                { name: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { customerId: { $regex: search, $options: "i" } },
                { phone: { $regex: search, $options: "i" } },
            ],
        };

        const total = await Customer.countDocuments(query);

        const customers = await Customer.find(query)
            .sort({ [sortBy]: order })
            .skip((page - 1) * limit)
            .limit(limit);

        res.status(200).json({
            success: true,
            total,
            page,
            limit,
            data: customers,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Customer By ID
export const adminGetCustomerById = async (req, res) => {
    try {
        const customer = await Customer.findOne({
            _id: req.params.customerId,
            isDeleted: false,
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found",
            });
        }

        res.status(200).json({
            success: true,
            data: customer,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Customer
export const adminUpdateCustomer = async (req, res) => {
    try {
        const customer = await Customer.findOne({
            _id: req.params.customerId,
            isDeleted: false,
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found",
            });
        }

        if (req.body.email) {
            const emailExists = await Customer.findOne({
                email: req.body.email,
                _id: { $ne: req.params.customerId },
                isDeleted: false,
            });

            if (emailExists) {
                return res.status(409).json({
                    success: false,
                    message: "Email already exists",
                });
            }
        }

        if (req.body.customerId) {
            const customerIdExists = await Customer.findOne({
                customerId: req.body.customerId,
                _id: { $ne: req.params.customerId },
                isDeleted: false,
            });

            if (customerIdExists) {
                return res.status(409).json({
                    success: false,
                    message: "Customer ID already exists",
                });
            }
        }

        customer.customerId = req.body.customerId ?? customer.customerId;
        customer.name = req.body.name ?? customer.name;
        customer.email = req.body.email ?? customer.email;
        customer.phone = req.body.phone ?? customer.phone;
        customer.isActive = req.body.isActive ?? customer.isActive;

        await customer.save();

        res.status(200).json({
            success: true,
            message: "Customer updated successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Soft Delete Customer
export const adminDeleteCustomer = async (req, res) => {
    try {
        const customer = await Customer.findOne({
            _id: req.params.customerId,
            isDeleted: false,
        });

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found",
            });
        }

        customer.isDeleted = true;
        customer.deletedAt = new Date();

        await customer.save();

        res.status(200).json({
            success: true,
            message: "Customer deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};