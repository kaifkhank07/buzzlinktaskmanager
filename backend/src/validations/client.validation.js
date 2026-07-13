import { z } from "zod";

export const createClientSchema = z.object({
    body: z.object({
        name: z.string().min(2),
        email: z.string().email(),
        phone: z.string().optional(),
        customer: z.string(),

        contactPerson: z.object({
            name: z.string().min(2),
            phone: z.string().optional(),
            email: z.string().email().or(z.literal("")).optional(),
        }),

        isActive: z.boolean().optional(),
    }),
});

export const updateClientSchema = z.object({
    body: z.object({
        name: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        customer: z.string().optional(),

        contactPerson: z.object({
            name: z.string().optional(),
            phone: z.string().optional(),
            email: z.string().email().or(z.literal("")).optional(),
        }).optional(),

        isActive: z.boolean().optional(),
    }),
});