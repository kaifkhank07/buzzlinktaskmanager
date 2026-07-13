import { z } from "zod";

const resourceTypes = [
    "camera",
    "studio",
    "audio",
    "lighting",
    "other",
    "",
];

export const createResourceSchema = z.object({
    body: z.object({
        name: z.string().min(2, "Name is required."),
        description: z.string().optional(),
        type: z.enum(resourceTypes).optional(),
        customer: z.string().optional(),
        isActive: z.boolean().optional(),
    }),
});

export const updateResourceSchema = z.object({
    body: z.object({
        name: z.string().min(2).optional(),
        description: z.string().optional(),
        type: z.enum(resourceTypes).optional(),
        customer: z.string().optional(),
        isActive: z.boolean().optional(),
    }),
});