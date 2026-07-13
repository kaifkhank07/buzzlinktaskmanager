import express from "express";
import { createCustomer, deleteCustomer, getCustomerById, getCustomers, updateCustomer } from "../controllers/customer.controller.js";
import { authenticate } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createCustomerSchema,
    updateCustomerSchema,
} from "../validations/customer.validation.js";


const customerRouter = express.Router();

customerRouter.post("/create", validate(createCustomerSchema), createCustomer);

customerRouter.get("/list", getCustomers);

customerRouter.get("/details/:customerId", getCustomerById);

customerRouter.put("/details/:customerId", validate(updateCustomerSchema), updateCustomer);

customerRouter.delete("/details/:customerId", deleteCustomer);

export default customerRouter;