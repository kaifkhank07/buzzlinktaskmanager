import { z } from "zod";

export const createUserSchema = z.object({
    body: z.object({
        userId: z.string().min(1).optional(),
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(6),
        type: z.enum(["super-admin", "admin", "employee"]).optional(),
        department: z.string().optional().nullable().transform((val) => (val === "" ? undefined : val)),
        role: z.string().optional().nullable().transform((val) => (val === "" ? undefined : val)),
        customer: z.string().optional().nullable().transform((val) => (val === "" ? undefined : val)),
        phone: z.string().optional(),
        isActive: z.boolean().optional(),
    }),
});

export const updateUserSchema = z.object({
    body: z.object({
        userId: z.string().optional(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        password: z.string().min(6).optional(),
        type: z.enum(["super-admin", "admin", "employee"]).optional(),
        department: z.string().optional().nullable().transform((val) => (val === "" ? undefined : val)),
        role: z.string().optional().nullable().transform((val) => (val === "" ? undefined : val)),
        customer: z.string().optional().nullable().transform((val) => (val === "" ? undefined : val)),
        phone: z.string().optional(),
        isActive: z.boolean().optional(),
    }),
});

export const loginSchema = z.object({
    body: z.object({
        email: z.string().email(),
        password: z.string().min(1, "Password is required"),
    }),
});

export const forgotPasswordSchema = z.object({
    body: z.object({
        email: z.string().email("Invalid email format"),
    }),
});

export const verifyForgotPasswordOtpSchema = z.object({
    body: z.object({
        email: z.string().email("Invalid email format"),
        otp: z.string().regex(/^\d{6}$/, "OTP must be exactly 6 numeric digits"),
    }),
});

export const resetPasswordSchema = z.object({
    body: z.object({
        password: z.string().min(6, "Password must be at least 6 characters"),
    }),
});