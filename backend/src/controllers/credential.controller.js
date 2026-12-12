import Credential from "../models/credential.model.js";
import Project from "../models/project.model.js";
import Customer from "../models/customer.model.js";
import CredentialAccess from "../models/credentialaccess.model.js";
import { hasUserPermission } from "../middlewares/auth.js";
import { decrypt } from "../utils/encryption.js";
import {
    buildCredentialPayload,
    formatCredentialResponse,
    sanitizeEnvFileName,
} from "../utils/credentialHelper.js";

const SECRET_KEY = process.env.CREDENTIAL_SECRET_KEY;

const resolveCredentialCustomerId = (credential) => {
    if (!credential) return "";
    if (credential.customer?._id) return credential.customer._id.toString();
    if (credential.customer) return credential.customer.toString();
    if (credential.project?.customer?._id) return credential.project.customer._id.toString();
    if (credential.project?.customer) return credential.project.customer.toString();
    return "";
};

const buildSearchFilter = (search, credentialType, scope) => {
    const conditions = [];

    if (credentialType && ["general", "development"].includes(credentialType)) {
        conditions.push({ credentialType });
    }

    if (scope === "company") {
        conditions.push({ scope: "company" });
    } else if (scope === "project") {
        conditions.push({
            $or: [{ scope: "project" }, { scope: { $exists: false } }],
        });
    }

    if (search) {
        const regex = { $regex: search, $options: "i" };
        conditions.push({
            $or: [
                { name: regex },
                { "general.username": regex },
                { "general.url": regex },
                { "development.livePublicUrl": regex },
                { "development.designUrl": regex },
                { "development.adminAccess.url": regex },
                { "development.sourceRepo.repoUrl": regex },
                { "development.serverHosting.provider": regex },
                { "development.serverHosting.host": regex },
                { "development.cloudStorage.provider": regex },
                { "development.cloudStorage.bucketName": regex },
            ],
        });
    }

    if (conditions.length === 0) return {};
    if (conditions.length === 1) return conditions[0];
    return { $and: conditions };
};

// ===========================
// Super Admin APIs
// ===========================

// Create Credential
export const adminCreateCredential = async (req, res) => {
    try {
        const scope = req.body.scope || "project";
        let resolvedCustomer = null;
        let resolvedProject = null;

        if (scope === "company") {
            if (!req.body.customer) {
                return res.status(400).json({
                    success: false,
                    message: "Customer is required for company credentials.",
                });
            }
            const customerDoc = await Customer.findOne({
                _id: req.body.customer,
                isDeleted: false,
            });
            if (!customerDoc) {
                return res.status(404).json({
                    success: false,
                    message: "Customer not found.",
                });
            }
            resolvedCustomer = customerDoc._id;
        } else {
            const projectDoc = await Project.findOne({
                _id: req.body.project,
                isDeleted: false,
            });
            if (!projectDoc) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found.",
                });
            }
            resolvedProject = projectDoc._id;
            resolvedCustomer = projectDoc.customer || null;
        }

        const payload = buildCredentialPayload(
            {
                ...req.body,
                scope,
                customer: resolvedCustomer,
                project: resolvedProject,
            },
            {
                file: req.file,
                secretKey: SECRET_KEY,
            }
        );

        const credential = await Credential.create({
            ...payload,
            createdBy: req.body.createdBy || req.user.userId,
        });

        res.status(201).json({
            success: true,
            message: "Credential created successfully",
            data: formatCredentialResponse(credential, SECRET_KEY, { includeSecrets: false }),
        });
    } catch (error) {
        console.error("Create credential error:", error);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Create Multiple Credentials
export const adminCreateMultipleCredentials = async (req, res) => {
    try {
        const { scope = "project", project, customer, createdBy, credentials } = req.body;
        let resolvedCustomer = null;
        let resolvedProject = null;

        if (scope === "company") {
            if (!customer) {
                return res.status(400).json({
                    success: false,
                    message: "Customer is required for company credentials.",
                });
            }
            const customerDoc = await Customer.findOne({ _id: customer, isDeleted: false });
            if (!customerDoc) {
                return res.status(404).json({
                    success: false,
                    message: "Customer not found.",
                });
            }
            resolvedCustomer = customerDoc._id;
        } else {
            if (!project) {
                return res.status(400).json({
                    success: false,
                    message: "Project is required.",
                });
            }
            const projectDoc = await Project.findOne({ _id: project, isDeleted: false });
            if (!projectDoc) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found.",
                });
            }
            resolvedProject = projectDoc._id;
            resolvedCustomer = projectDoc.customer || null;
        }

        const names = credentials.map((c) => c.name);
        if (new Set(names).size !== names.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate credential names are not allowed.",
            });
        }

        const docs = [];

        for (const item of credentials) {
            if (!item.name) continue;
            const payload = buildCredentialPayload(
                {
                    ...item,
                    scope,
                    customer: resolvedCustomer,
                    project: resolvedProject,
                },
                { secretKey: SECRET_KEY }
            );
            docs.push({
                ...payload,
                createdBy: createdBy || req.user.userId,
            });
        }

        const created = await Credential.insertMany(docs);

        return res.status(201).json({
            success: true,
            message: "Credentials created successfully.",
            data: created.map((doc) =>
                formatCredentialResponse(doc, SECRET_KEY, { includeSecrets: false })
            ),
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get All Credentials
export const adminGetCredentials = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = "",
            credentialType = "",
            scope = "",
            project = "",
            customer = "",
        } = req.query;

        const query = {
            isDeleted: false,
            ...buildSearchFilter(search, credentialType, scope),
            ...(project ? { project } : {}),
            ...(customer ? { customer } : {}),
        };

        const total = await Credential.countDocuments(query);

        const credentials = await Credential.find(query)
            .populate("customer", "name customerId")
            .populate("project", "name")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 })
            .skip((page - 1) * Number(limit))
            .limit(Number(limit));

        const data = credentials.map((item) =>
            formatCredentialResponse(item, SECRET_KEY, {
                includeSecrets: false,
                includeEnvContent: false,
            })
        );

        res.status(200).json({
            success: true,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit)),
            data,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Credential by ID
export const adminGetCredentialById = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        })
            .populate("customer", "name customerId")
            .populate("project", "name")
            .populate("createdBy", "name email");

        if (!credential) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        res.status(200).json({
            success: true,
            data: formatCredentialResponse(credential, SECRET_KEY, {
                includeSecrets: true,
                includeEnvContent: true,
            }),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Credential
export const adminUpdateCredential = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        });

        if (!credential) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        const targetScope = req.body.scope ?? credential.scope ?? "project";
        let resolvedCustomer = credential.customer || null;
        let resolvedProject = credential.project || null;

        if (targetScope === "company") {
            const targetCustomer = req.body.customer || credential.customer;
            if (!targetCustomer) {
                return res.status(400).json({
                    success: false,
                    message: "Customer is required for company credentials.",
                });
            }
            const customerDoc = await Customer.findOne({ _id: targetCustomer, isDeleted: false });
            if (!customerDoc) {
                return res.status(404).json({
                    success: false,
                    message: "Customer not found.",
                });
            }
            resolvedCustomer = customerDoc._id;
            resolvedProject = null;
        } else {
            const targetProject = req.body.project ?? credential.project;
            if (!targetProject) {
                return res.status(400).json({
                    success: false,
                    message: "Project is required for project credentials.",
                });
            }
            const projectDoc = await Project.findOne({ _id: targetProject, isDeleted: false });
            if (!projectDoc) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found.",
                });
            }
            resolvedProject = projectDoc._id;
            resolvedCustomer = projectDoc.customer || null;
        }

        const payload = buildCredentialPayload(
            {
                ...req.body,
                scope: targetScope,
                customer: resolvedCustomer,
                project: resolvedProject,
            },
            {
                existing: credential,
                file: req.file,
                secretKey: SECRET_KEY,
            }
        );

        credential.name = payload.name;
        credential.credentialType = payload.credentialType;
        credential.scope = payload.scope;
        credential.description = payload.description;
        credential.customer = payload.customer;
        credential.project = payload.project;
        credential.general = payload.general;
        credential.development = payload.development;

        await credential.save();

        res.status(200).json({
            success: true,
            message: "Credential updated successfully",
            data: formatCredentialResponse(credential, SECRET_KEY, { includeSecrets: false }),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Credential
export const adminDeleteCredential = async (req, res) => {
    try {
        const credential = await Credential.findByIdAndDelete(req.params.id);

        if (!credential) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        await CredentialAccess.deleteMany({ credential: credential._id });

        return res.status(200).json({
            success: true,
            message: "Credential deleted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Decrypt Credential Password (Super Admin only)
export const adminDecryptCredentialPassword = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        });

        if (!credential) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        const decryptedPassword =
            credential.credentialType === "development"
                ? decrypt(
                      credential.development?.adminAccess?.encryptedPassword,
                      credential.development?.adminAccess?.iv,
                      SECRET_KEY
                  )
                : decrypt(
                      credential.general?.encryptedPassword,
                      credential.general?.encryptedIv,
                      SECRET_KEY
                  );

        res.status(200).json({
            success: true,
            password: decryptedPassword,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Download .env file (Super Admin)
export const adminDownloadEnvFile = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        });

        const envFile = credential?.development?.envFile;
        if (!credential || credential.credentialType !== "development" || !envFile?.encryptedContent) {
            return res.status(404).json({
                success: false,
                message: ".env file not found",
            });
        }

        const decryptedContent = decrypt(envFile.encryptedContent, envFile.iv, SECRET_KEY);
        const downloadName = sanitizeEnvFileName(envFile.fileName || ".env");

        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.setHeader("Content-Disposition", `attachment; filename="${downloadName}"`);
        return res.status(200).send(decryptedContent);
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// ===========================
// Frontend APIs (Admin/Employee)
// ===========================

// Create Credential (Frontend)
export const frontendCreateCredential = async (req, res) => {
    try {
        const scope = req.body.scope || "project";
        const tenantCustomerId = req.user.customer;
        let resolvedProject = null;

        if (scope === "company") {
            const customerDoc = await Customer.findOne({
                _id: tenantCustomerId,
                isDeleted: false,
                isActive: true,
            });
            if (!customerDoc) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized customer access.",
                });
            }
        } else {
            const projectDoc = await Project.findOne({
                _id: req.body.project,
                customer: tenantCustomerId,
                isDeleted: false,
            });
            if (!projectDoc) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized project access.",
                });
            }
            resolvedProject = projectDoc._id;
        }

        const payload = buildCredentialPayload(
            {
                ...req.body,
                scope,
                customer: tenantCustomerId,
                project: resolvedProject,
            },
            {
                file: req.file,
                secretKey: SECRET_KEY,
            }
        );

        const credential = await Credential.create({
            ...payload,
            createdBy: req.user.userId,
        });

        res.status(201).json({
            success: true,
            message: "Credential created successfully",
            data: formatCredentialResponse(credential, SECRET_KEY, { includeSecrets: false }),
        });
    } catch (error) {
        console.error("Create credential error:", error);
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Create Multiple Credentials (Frontend)
export const frontendCreateMultipleCredentials = async (req, res) => {
    try {
        const { scope = "project", project, credentials } = req.body;
        const tenantCustomerId = req.user.customer;
        let resolvedProject = null;

        if (scope === "company") {
            const customerDoc = await Customer.findOne({
                _id: tenantCustomerId,
                isDeleted: false,
                isActive: true,
            });
            if (!customerDoc) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized customer access.",
                });
            }
        } else {
            if (!project) {
                return res.status(400).json({
                    success: false,
                    message: "Project is required.",
                });
            }

            const projectDoc = await Project.findOne({
                _id: project,
                customer: tenantCustomerId,
                isDeleted: false,
            });
            if (!projectDoc) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized project access.",
                });
            }
            resolvedProject = projectDoc._id;
        }

        const names = credentials.map((c) => c.name);
        if (new Set(names).size !== names.length) {
            return res.status(400).json({
                success: false,
                message: "Duplicate credential names are not allowed.",
            });
        }

        const docs = [];

        for (const item of credentials) {
            if (!item.name) continue;
            const payload = buildCredentialPayload(
                {
                    ...item,
                    scope,
                    customer: tenantCustomerId,
                    project: resolvedProject,
                },
                { secretKey: SECRET_KEY }
            );
            docs.push({
                ...payload,
                createdBy: req.user.userId,
            });
        }

        const created = await Credential.insertMany(docs);

        return res.status(201).json({
            success: true,
            message: "Credentials created successfully.",
            data: created.map((doc) =>
                formatCredentialResponse(doc, SECRET_KEY, { includeSecrets: false })
            ),
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get All Credentials (Frontend)
export const frontendGetCredentials = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search = "",
            credentialType = "",
            scope = "",
            project = "",
        } = req.query;

        const projects = await Project.find({ customer: req.user.customer }, "_id");
        const projectIds = projects.map((p) => p._id);

        if (project && !projectIds.some((id) => id.toString() === project)) {
            return res.status(200).json({
                success: true,
                total: 0,
                page: Number(page),
                totalPages: 0,
                data: [],
            });
        }

        const tenantClause = project
            ? { project }
            : {
                  $or: [{ customer: req.user.customer }, { project: { $in: projectIds } }],
              };

        const searchAndTypeFilter = buildSearchFilter(search, credentialType, scope);

        const query = {
            isDeleted: false,
            $and: [tenantClause, searchAndTypeFilter].filter((clause) => Object.keys(clause).length > 0),
        };

        const total = await Credential.countDocuments(query);

        const credentials = await Credential.find(query)
            .populate("customer", "name customerId")
            .populate("project", "name")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 })
            .skip((page - 1) * Number(limit))
            .limit(Number(limit));

        const data = credentials.map((item) =>
            formatCredentialResponse(item, SECRET_KEY, {
                includeSecrets: false,
                includeEnvContent: false,
            })
        );

        res.status(200).json({
            success: true,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit)),
            data,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Get Credential by ID (Frontend)
export const frontendGetCredentialById = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        })
            .populate("customer", "name customerId")
            .populate("project")
            .populate("createdBy", "name email");

        if (!credential || resolveCredentialCustomerId(credential) !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        res.status(200).json({
            success: true,
            data: formatCredentialResponse(credential, SECRET_KEY, {
                includeSecrets: true,
                includeEnvContent: true,
            }),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Update Credential (Frontend)
export const frontendUpdateCredential = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        }).populate("project");

        if (!credential || resolveCredentialCustomerId(credential) !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        const targetScope = req.body.scope ?? credential.scope ?? "project";
        let resolvedProject = credential.project?._id || credential.project || null;

        if (targetScope === "company") {
            resolvedProject = null;
        } else {
            const targetProjectId = req.body.project ?? resolvedProject?.toString();
            if (!targetProjectId) {
                return res.status(400).json({
                    success: false,
                    message: "Project is required for project credentials.",
                });
            }

            const projectDoc = await Project.findOne({
                _id: targetProjectId,
                customer: req.user.customer,
                isDeleted: false,
            });
            if (!projectDoc) {
                return res.status(403).json({
                    success: false,
                    message: "Unauthorized project access.",
                });
            }
            resolvedProject = projectDoc._id;
        }

        const payload = buildCredentialPayload(
            {
                ...req.body,
                scope: targetScope,
                customer: req.user.customer,
                project: resolvedProject,
            },
            {
                existing: credential,
                file: req.file,
                secretKey: SECRET_KEY,
            }
        );

        credential.name = payload.name;
        credential.credentialType = payload.credentialType;
        credential.scope = payload.scope;
        credential.description = payload.description;
        credential.customer = payload.customer;
        credential.project = payload.project;
        credential.general = payload.general;
        credential.development = payload.development;

        await credential.save();

        res.status(200).json({
            success: true,
            message: "Credential updated successfully",
            data: formatCredentialResponse(credential, SECRET_KEY, { includeSecrets: false }),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Delete Credential (Frontend)
export const frontendDeleteCredential = async (req, res) => {
    try {
        const credential = await Credential.findById(req.params.id).populate("project");

        if (!credential || resolveCredentialCustomerId(credential) !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        await Credential.findByIdAndDelete(req.params.id);
        await CredentialAccess.deleteMany({ credential: credential._id });

        res.status(200).json({
            success: true,
            message: "Credential deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// Download .env file (Frontend)
export const frontendDownloadEnvFile = async (req, res) => {
    try {
        const credential = await Credential.findOne({
            _id: req.params.id,
            isDeleted: false,
        }).populate("project");

        if (!credential || resolveCredentialCustomerId(credential) !== req.user.customer) {
            return res.status(404).json({
                success: false,
                message: "Credential not found",
            });
        }

        // Allow credential managers OR employees with an active non-revoked CredentialAccess
        const isManager = hasUserPermission(req.authUser, "create_credential");
        if (!isManager) {
            const hasAccess = await CredentialAccess.exists({
                credential: credential._id,
                user: req.user.userId,
                isRevoked: false,
            });
            if (!hasAccess) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have permission to download this .env file.",
                });
            }
        }

        const envFile = credential.development?.envFile;
        if (credential.credentialType !== "development" || !envFile?.encryptedContent) {
            return res.status(404).json({
                success: false,
                message: ".env file not found",
            });
        }

        const decryptedContent = decrypt(envFile.encryptedContent, envFile.iv, SECRET_KEY);
        const downloadName = sanitizeEnvFileName(envFile.fileName || ".env");

        res.setHeader("Content-Type", "text/plain; charset=utf-8");
        res.setHeader("Content-Disposition", `attachment; filename="${downloadName}"`);
        return res.status(200).send(decryptedContent);
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
