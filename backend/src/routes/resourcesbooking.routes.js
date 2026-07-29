import express from "express";
import {
    adminCreateResourceBooking,
    adminDeleteResourceBooking,
    adminGetResourceBookingById,
    adminGetResourceBookings,
    adminUpdateResourceBooking,
    frontendCreateResourceBooking,
    frontendDeleteResourceBooking,
    frontendGetResourceBookingById,
    frontendGetResourceBookings,
    frontendUpdateResourceBooking,
} from "../controllers/resourcesbooking.controller.js";
import { authenticate, authorizeSuperAdmin } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";
import {
    createResourceBookingSchema,
    updateResourceBookingSchema,
} from "../validations/resourcebooking.validation.js";

const router = express.Router();

// Admin routes
router.post("/admin/create", authenticate, authorizeSuperAdmin, validate(createResourceBookingSchema), adminCreateResourceBooking);
router.get("/admin/list", authenticate, authorizeSuperAdmin, adminGetResourceBookings);
router.get("/admin/details/:id", authenticate, authorizeSuperAdmin, adminGetResourceBookingById);
router.put("/admin/details/:id", authenticate, authorizeSuperAdmin, validate(updateResourceBookingSchema), adminUpdateResourceBooking);
router.delete("/admin/details/:id", authenticate, authorizeSuperAdmin, adminDeleteResourceBooking);

// Frontend routes
router.post("/frontend/create", authenticate, validate(createResourceBookingSchema), frontendCreateResourceBooking);
router.get("/frontend/list", authenticate, frontendGetResourceBookings);
router.get("/frontend/details/:id", authenticate, frontendGetResourceBookingById);
router.put("/frontend/details/:id", authenticate, validate(updateResourceBookingSchema), frontendUpdateResourceBooking);
router.delete("/frontend/details/:id", authenticate, frontendDeleteResourceBooking);

export default router;
