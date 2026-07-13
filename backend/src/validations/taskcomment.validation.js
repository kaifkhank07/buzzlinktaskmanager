import { z } from "zod";

export const createTaskCommentSchema = z.object({
    body: z.object({
        text: z
            .string()
            .trim()
            .min(1, "Comment is required")
            .max(1000, "Comment cannot exceed 1000 characters"),
    }),
});

export const updateTaskCommentSchema = z.object({
    body: z.object({
        text: z
            .string()
            .trim()
            .min(1, "Comment is required")
            .max(1000, "Comment cannot exceed 1000 characters"),
    }),
});