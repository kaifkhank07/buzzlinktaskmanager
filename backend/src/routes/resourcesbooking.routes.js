import express from "express";
import {
    createResourceBooking,
    deleteResourceBooking,
    getResourceBooking,
    getResourceBookings,
    updateResourceBooking,
} from "../controllers/resourcesbooking.controller.js";
import { authenticate } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createResourceBookingSchema,
    updateResourceBookingSchema,
} from "../validations/resourcebooking.validation.js";

const resourcebookingRouter = express.Router();

resourcebookingRouter.post(
    "/create",
    authenticate,
    validate(createResourceBookingSchema),
    createResourceBooking
);

resourcebookingRouter.get(
    "/list",
    authenticate,
    getResourceBookings
);

resourcebookingRouter.get(
    "/details/:id",
    getResourceBooking
);

resourcebookingRouter.put(
    "/details/:id",
    authenticate,
    validate(updateResourceBookingSchema),
    updateResourceBooking
);

resourcebookingRouter.delete(
    "/details/:id",
    authenticate,
    deleteResourceBooking
);

export default resourcebookingRouter;