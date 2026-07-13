import { z } from "zod";

export const createResourceBookingSchema = z.object({
    body: z.object({
        name: z.string().min(1, "Name is required"),
        description: z.string().optional(),
        // resource: z.string().min(1, "Resource is required"),
        resource: z.string().nullable().optional(),
        project: z.string().min(1, "Project is required"),
        bookedBy: z.string().optional(),
        startTime: z.coerce.date(),
        endTime: z.coerce.date(),
        status: z.enum([
            "pending",
            "approved",
            "rejected",
        ]).optional(),
    }),
});

export const updateResourceBookingSchema = z.object({
    body: z.object({
        name: z.string().optional(),
        description: z.string().optional(),
        resource: z.string().nullable().optional(),
        project: z.string().optional(),
        bookedBy: z.string().optional(),
        startTime: z.coerce.date().optional(),
        endTime: z.coerce.date().optional(),
        status: z.enum([
            "pending",
            "approved",
            "rejected",
        ]).optional(),
    }),
});