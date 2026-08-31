import { z } from "zod";

const statusEnum = [
    "to-do",
    "in-progress",
    "review",
    "completed",
];

const priorityEnum = [
    "low",
    "medium",
    "high",
    "urgent",
];

const optionalDate = z.preprocess(
    (value) => {
        if (value === "" || value === undefined) return null;
        return value;
    },
    z.union([z.coerce.date(), z.null()])
);

export const createTaskSchema = z.object({
    body: z.object({
        name: z.string().min(2),
        description: z.string().optional(),
        priority: z.enum(priorityEnum).optional(),
        status: z.enum(statusEnum).optional(),
        dueDate: optionalDate.optional(),
        assignedDate: optionalDate.optional(),
        completedDate: optionalDate.optional(),
        project: z.string(),
        assignedTo: z.string().optional().nullable().transform((val) => (val === "" ? undefined : val)),
        reviewBy: z.string().optional().nullable().transform((val) => (val === "" ? undefined : val)),
    }),
});

export const updateTaskSchema = z.object({
    body: z.object({
        name: z.string().min(2).optional(),
        description: z.string().optional(),
        priority: z.enum(priorityEnum).optional(),
        dueDate: optionalDate.optional(),
        assignedDate: optionalDate.optional(),
        completedDate: optionalDate.optional(),
        project: z.string().optional(),
        assignedTo: z.string().optional().nullable().transform((val) => (val === "" ? undefined : val)),
        reviewBy: z.string().optional().nullable().transform((val) => (val === "" ? undefined : val)),
    }),
});

export const updateTaskStatusSchema = z.object({
    body: z.object({
        status: z.enum(statusEnum),
        message: z.string().optional(),
    }),
});