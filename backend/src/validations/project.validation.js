import { z } from "zod";

const optionalDate = z
    .union([z.string(), z.date(), z.null()])
    .transform((value) => {
        if (value === "" || value === null) return null;
        return new Date(value);
    });

export const createProjectSchema = z.object({
    body: z.object({
        name: z.string().min(2),
        description: z.string().optional(),
        type: z.enum([
            "video",
            "graphics",
            "social",
            "web",
            "podcast",
            "erp",
            "other",
        ]).optional(),
        status: z.enum([
            "active",
            "on-hold",
            "completed",
        ]).optional(),
        startDate: optionalDate.optional(),
        endDate: optionalDate.optional(),
        client: z.string(),
        customer: z.string().optional(),
        createdBy: z.string().optional(),
    }),
});

export const updateProjectSchema = z.object({
    body: z.object({
        name: z.string().min(2).optional(),
        description: z.string().optional(),
        type: z.enum([
            "video",
            "graphics",
            "social",
            "web",
            "podcast",
            "erp",
            "other",
        ]).optional(),
        status: z.enum([
            "active",
            "on-hold",
            "completed",
        ]).optional(),
        startDate: optionalDate.optional(),
        endDate: optionalDate.optional(),
        client: z.string().optional(),
        customer: z.string().optional(),
    }),
});