import express from "express";
import {
    adminCreateCustomer,
    adminGetCustomers,
    adminGetCustomerById,
    adminUpdateCustomer,
    adminDeleteCustomer
} from "../controllers/customer.controller.js";
import { authenticate, authorizeSuperAdmin } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createCustomerSchema,
    updateCustomerSchema,
} from "../validations/customer.validation.js";

const router = express.Router();

// Admin routes
router.post("/admin/create", authenticate, authorizeSuperAdmin, validate(createCustomerSchema), adminCreateCustomer);
router.get("/admin/list", authenticate, authorizeSuperAdmin, adminGetCustomers);
router.get("/admin/details/:customerId", authenticate, authorizeSuperAdmin, adminGetCustomerById);
router.put("/admin/details/:customerId", authenticate, authorizeSuperAdmin, validate(updateCustomerSchema), adminUpdateCustomer);
router.delete("/admin/details/:customerId", authenticate, authorizeSuperAdmin, adminDeleteCustomer);

export default router;
