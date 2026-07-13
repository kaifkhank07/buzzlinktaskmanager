import { z } from "zod";

export const createCredentialAccessValidation = z.object({
  body: z.object({
    // project: z.string().min(1, "Project is required"),
    credential: z.string().min(1, "Credential is required"),
    user: z.string().min(1, "User is required"),
    grantedBy: z.string().optional(),
  }),
});

export const updateCredentialAccessValidation = z.object({
  body: z.object({
    // project: z.string().optional(),
    credential: z.string().optional(),
    user: z.string().optional(),
  }),
});

export const revokeCredentialAccessValidation = z.object({
  body: z.object({
    isRevoked: z.boolean().default(true),
    revokedBy: z.string().optional(),
  }),
});

export const credentialAccessIdValidation = z.object({
  params: z.object({
    id: z.string().min(1, "Credential Access ID is required"),
  }),
});