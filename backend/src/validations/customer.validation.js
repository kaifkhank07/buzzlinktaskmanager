import { z } from "zod";

export const createCustomerSchema = z.object({
    body: z.object({
        customerId: z.string().min(1).optional(),
        name: z.string().min(2),
        email: z.string().email(),
        phone: z.string().optional(),
        isActive: z.boolean().optional(),
    }),
});

export const updateCustomerSchema = z.object({
    body: z.object({
        customerId: z.string().optional(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        isActive: z.boolean().optional(),
    }),
});