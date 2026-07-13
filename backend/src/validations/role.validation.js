import { z } from "zod";

export const createRoleSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, "Role name is required"),
    description: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});

export const updateRoleSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).optional(),
    description: z.string().optional(),
    isActive: z.boolean().optional(),
  }),
});