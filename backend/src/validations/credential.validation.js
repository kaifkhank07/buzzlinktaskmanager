import { z } from "zod";

const optionalUrlSchema = z.preprocess(
  (val) => (val === "" || val === null ? undefined : val),
  z.string().url("Invalid URL").optional()
);

const optionalIdSchema = z.preprocess(
  (val) => (val === "" || val === null ? undefined : val),
  z.string().optional()
);

const parseJsonObject = (val) => {
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return undefined;
    try {
      return JSON.parse(trimmed);
    } catch {
      return val;
    }
  }
  return val;
};

const generalSchema = z.preprocess(
  parseJsonObject,
  z
    .object({
      username: z.string().optional(),
      password: z.string().optional(),
      url: optionalUrlSchema,
    })
    .strict()
    .optional()
);

const adminAccessSchema = z
  .object({
    url: optionalUrlSchema,
    username: z.string().optional(),
    password: z.string().optional(),
  })
  .strict()
  .optional();

const serverHostingSchema = z
  .object({
    provider: z.string().optional(),
    host: z.string().optional(),
    port: z.string().optional(),
    panelUrl: optionalUrlSchema,
    username: z.string().optional(),
    password: z.string().optional(),
    sshKey: z.string().optional(),
    notes: z.string().optional(),
  })
  .strict()
  .optional();

const sourceRepoSchema = z
  .object({
    provider: z.string().optional(),
    repoUrl: optionalUrlSchema,
    branch: z.string().optional(),
    username: z.string().optional(),
    token: z.string().optional(),
  })
  .strict()
  .optional();

const cloudStorageSchema = z
  .object({
    provider: z.string().optional(),
    bucketName: z.string().optional(),
    region: z.string().optional(),
    endpointUrl: optionalUrlSchema,
    accessKeyId: z.string().optional(),
    secretKey: z.string().optional(),
  })
  .strict()
  .optional();

const developmentSchema = z.preprocess(
  parseJsonObject,
  z
    .object({
      livePublicUrl: optionalUrlSchema,
      designUrl: optionalUrlSchema,
      adminAccess: adminAccessSchema,
      serverHosting: serverHostingSchema,
      sourceRepo: sourceRepoSchema,
      cloudStorage: cloudStorageSchema,
      envFileContent: z.string().optional(),
      envFileName: z.string().optional(),
      removeEnvFile: z
        .preprocess((v) => (v === "true" ? true : v === "false" ? false : v), z.boolean().optional()),
    })
    .strict()
    .optional()
);

export const createCredentialSchema = z.object({
  body: z
    .object({
      name: z.string().min(1, "Name is required"),
      credentialType: z.enum(["general", "development"]).default("general").optional(),
      scope: z.enum(["project", "company"]).default("project").optional(),
      description: z.string().optional(),
      project: optionalIdSchema,
      customer: optionalIdSchema,
      general: generalSchema,
      development: developmentSchema,
      createdBy: optionalIdSchema,
    })
    .strict()
    .superRefine((data, ctx) => {
      const scope = data.scope || "project";
      if (scope === "project" && !data.project) {
        ctx.addIssue({
          code: "custom",
          path: ["project"],
          message: "Project is required",
        });
      }
      if (scope === "company" && data.project) {
        ctx.addIssue({
          code: "custom",
          path: ["project"],
          message: "Project cannot be assigned to a company credential",
        });
      }

      const type = data.credentialType || "general";
      if (type === "general") {
        if (!data.general?.username || !data.general.username.trim()) {
          ctx.addIssue({
            code: "custom",
            path: ["general", "username"],
            message: "Username is required",
          });
        }
        if (!data.general?.password || !data.general.password.trim()) {
          ctx.addIssue({
            code: "custom",
            path: ["general", "password"],
            message: "Password is required",
          });
        }
      }
    }),
});

export const createMultipleCredentialSchema = z.object({
  body: z
    .object({
      scope: z.enum(["project", "company"]).default("project").optional(),
      project: optionalIdSchema,
      customer: optionalIdSchema,
      createdBy: optionalIdSchema,
      credentials: z
        .array(
          z
            .object({
              name: z.string().min(1, "Name is required"),
              credentialType: z.enum(["general", "development"]).default("general").optional(),
              scope: z.enum(["project", "company"]).optional(),
              description: z.string().optional(),
              general: generalSchema,
              development: developmentSchema,
            })
            .strict()
        )
        .min(1),
    })
    .strict()
    .superRefine((data, ctx) => {
      const scope = data.scope || "project";
      if (scope === "project" && !data.project) {
        ctx.addIssue({
          code: "custom",
          path: ["project"],
          message: "Project is required",
        });
      }
      if (scope === "company" && data.project) {
        ctx.addIssue({
          code: "custom",
          path: ["project"],
          message: "Project cannot be assigned to company credentials",
        });
      }
    }),
});

export const updateCredentialSchema = z.object({
  body: z
    .object({
      name: z.string().optional(),
      credentialType: z.enum(["general", "development"]).optional(),
      scope: z.enum(["project", "company"]).optional(),
      description: z.string().optional(),
      project: optionalIdSchema,
      customer: optionalIdSchema,
      general: generalSchema,
      development: developmentSchema,
      createdBy: optionalIdSchema,
    })
    .strict()
    .superRefine((data, ctx) => {
      if (data.scope === "company" && data.project) {
        ctx.addIssue({
          code: "custom",
          path: ["project"],
          message: "Project cannot be assigned to a company credential",
        });
      }
    }),
});
