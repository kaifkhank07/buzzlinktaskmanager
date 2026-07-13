import { z } from "zod";

export const createCredentialSchema = z.object({
  body: z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().optional(),
    project: z.string().min(1, "Project is required"),
    username: z.string().min(1, "Username is required"),
    password: z.string().min(1, "Password is required"),
    url: z.preprocess(
      (val) => (val === "" ? undefined : val),
      z.string().url("Invalid URL").optional()
    ),
    createdBy: z.string().optional(),
  }),
});

export const createMultipleCredentialSchema = z.object({
  body: z.object({
    project: z.string().min(1),

    createdBy: z.string().optional(),

    credentials: z
      .array(
        z.object({
          name: z.string().min(1),
          description: z.string().optional(),
          username: z.string().optional(),
          password: z.string().optional(),
          url: z.preprocess(
            (v) => (v === "" ? undefined : v),
            z.string().url().optional()
          ),
        })
      )
      .min(1),
  }),
});

export const updateCredentialSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    description: z.string().optional(),
    project: z.string().optional(),
    username: z.string().optional(),
    password: z.string().optional(),
    url: z.preprocess(
      (val) => (val === "" ? undefined : val),
      z.string().url("Invalid URL").optional()
    ),
    createdBy: z.string().optional(),
  }),
});