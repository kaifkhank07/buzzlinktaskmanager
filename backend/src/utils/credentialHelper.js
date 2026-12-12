import path from "path";
import { encrypt, decrypt } from "./encryption.js";

/**
 * Sanitizes a display filename while preserving .env prefixes.
 */
export const sanitizeEnvFileName = (rawName = ".env") => {
    const base = path.basename(String(rawName || ".env")).replace(/[^a-zA-Z0-9._-]/g, "_");
    return base || ".env";
};

/**
 * Encrypts a secret when a non-empty value is supplied, otherwise preserves existing cipher/iv.
 */
const resolveEncryptedSecret = (plainValue, existingCipher = "", existingIv = "", secretKey) => {
    if (typeof plainValue === "string" && plainValue.length > 0) {
        const { encryptedText, iv } = encrypt(plainValue, secretKey);
        return { cipher: encryptedText, iv };
    }
    return {
        cipher: existingCipher || "",
        iv: existingIv || "",
    };
};

/**
 * Encrypts an uploaded .env file buffer or raw text content for MongoDB storage.
 */
const buildEncryptedEnvFile = ({ file, content, fileName, existingEnv, removeEnvFile, secretKey }) => {
    if (file) {
        const plainText = file.buffer.toString("utf8");
        const { encryptedText, iv } = encrypt(plainText, secretKey);
        return {
            fileName: sanitizeEnvFileName(file.originalname || ".env"),
            encryptedContent: encryptedText,
            iv,
            size: file.buffer.length,
            mimeType: file.mimetype || "text/plain",
            uploadedAt: new Date(),
        };
    }

    if (typeof content === "string" && content.trim().length > 0) {
        const { encryptedText, iv } = encrypt(content, secretKey);
        return {
            fileName: sanitizeEnvFileName(fileName || ".env"),
            encryptedContent: encryptedText,
            iv,
            size: Buffer.byteLength(content, "utf8"),
            mimeType: "text/plain",
            uploadedAt: new Date(),
        };
    }

    if (removeEnvFile === true || removeEnvFile === "true") {
        return undefined;
    }

    if (existingEnv?.encryptedContent) {
        return {
            fileName: existingEnv.fileName || ".env",
            encryptedContent: existingEnv.encryptedContent,
            iv: existingEnv.iv || "",
            size: existingEnv.size || 0,
            mimeType: existingEnv.mimeType || "text/plain",
            uploadedAt: existingEnv.uploadedAt || null,
        };
    }

    return undefined;
};

/**
 * Builds nested general or development credential payload for create/update.
 */
export const buildCredentialPayload = (body, { existing = null, file = null, secretKey } = {}) => {
    const credentialType = body.credentialType ?? existing?.credentialType ?? "general";
    const scope = body.scope ?? existing?.scope ?? "project";
    const project = scope === "company" ? null : (body.project ?? existing?.project ?? null);
    const customer = body.customer ?? existing?.customer ?? null;

    const base = {
        name: body.name ?? existing?.name,
        credentialType,
        scope,
        description: body.description ?? existing?.description ?? "",
        customer,
        project,
    };

    if (credentialType === "general") {
        const generalInput = body.general || {};
        const existingGeneral = existing?.general || {};
        const mainPass = resolveEncryptedSecret(
            generalInput.password,
            existingGeneral.encryptedPassword,
            existingGeneral.encryptedIv,
            secretKey
        );

        return {
            ...base,
            general: {
                username: generalInput.username ?? existingGeneral.username ?? "",
                encryptedPassword: mainPass.cipher,
                encryptedIv: mainPass.iv,
                url: generalInput.url ?? existingGeneral.url ?? "",
            },
            development: undefined,
        };
    }

    const devInput = body.development || {};
    const existingDev = existing?.development || {};

    const adminInput = devInput.adminAccess || {};
    const existingAdmin = existingDev.adminAccess || {};
    const adminPass = resolveEncryptedSecret(
        adminInput.password,
        existingAdmin.encryptedPassword,
        existingAdmin.iv,
        secretKey
    );

    const serverInput = devInput.serverHosting || {};
    const existingServer = existingDev.serverHosting || {};
    const serverPass = resolveEncryptedSecret(
        serverInput.password,
        existingServer.encryptedPassword,
        existingServer.passwordIv,
        secretKey
    );
    const serverSsh = resolveEncryptedSecret(
        serverInput.sshKey,
        existingServer.encryptedSshKey,
        existingServer.sshKeyIv,
        secretKey
    );

    const repoInput = devInput.sourceRepo || {};
    const existingRepo = existingDev.sourceRepo || {};
    const repoToken = resolveEncryptedSecret(
        repoInput.token,
        existingRepo.encryptedToken,
        existingRepo.iv,
        secretKey
    );

    const cloudInput = devInput.cloudStorage || {};
    const existingCloud = existingDev.cloudStorage || {};
    const cloudSecret = resolveEncryptedSecret(
        cloudInput.secretKey,
        existingCloud.encryptedSecretKey,
        existingCloud.iv,
        secretKey
    );

    const envFile = buildEncryptedEnvFile({
        file,
        content: devInput.envFileContent,
        fileName: devInput.envFileName,
        existingEnv: existingDev.envFile,
        removeEnvFile: devInput.removeEnvFile,
        secretKey,
    });

    const development = {
        livePublicUrl: devInput.livePublicUrl ?? existingDev.livePublicUrl ?? "",
        designUrl: devInput.designUrl ?? existingDev.designUrl ?? "",
        adminAccess: {
            url: adminInput.url ?? existingAdmin.url ?? "",
            username: adminInput.username ?? existingAdmin.username ?? "",
            encryptedPassword: adminPass.cipher,
            iv: adminPass.iv,
        },
        serverHosting: {
            provider: serverInput.provider ?? existingServer.provider ?? "",
            host: serverInput.host ?? existingServer.host ?? "",
            port: serverInput.port ?? existingServer.port ?? "",
            panelUrl: serverInput.panelUrl ?? existingServer.panelUrl ?? "",
            username: serverInput.username ?? existingServer.username ?? "",
            encryptedPassword: serverPass.cipher,
            passwordIv: serverPass.iv,
            encryptedSshKey: serverSsh.cipher,
            sshKeyIv: serverSsh.iv,
            notes: serverInput.notes ?? existingServer.notes ?? "",
        },
        sourceRepo: {
            provider: repoInput.provider ?? existingRepo.provider ?? "",
            repoUrl: repoInput.repoUrl ?? existingRepo.repoUrl ?? "",
            branch: repoInput.branch ?? existingRepo.branch ?? "",
            username: repoInput.username ?? existingRepo.username ?? "",
            encryptedToken: repoToken.cipher,
            iv: repoToken.iv,
        },
        cloudStorage: {
            provider: cloudInput.provider ?? existingCloud.provider ?? "",
            bucketName: cloudInput.bucketName ?? existingCloud.bucketName ?? "",
            region: cloudInput.region ?? existingCloud.region ?? "",
            endpointUrl: cloudInput.endpointUrl ?? existingCloud.endpointUrl ?? "",
            accessKeyId: cloudInput.accessKeyId ?? existingCloud.accessKeyId ?? "",
            encryptedSecretKey: cloudSecret.cipher,
            iv: cloudSecret.iv,
        },
        ...(envFile ? { envFile } : {}),
    };

    return {
        ...base,
        general: undefined,
        development,
    };
};

/**
 * Formats a Credential document for API responses, stripping all encrypted ciphers and IVs.
 * Decrypts sensitive values only when includeSecrets is true.
 */
export const formatCredentialResponse = (
    credentialDoc,
    secretKey,
    { includeSecrets = false, includeEnvContent = false } = {}
) => {
    const obj = typeof credentialDoc.toObject === "function" ? credentialDoc.toObject() : { ...credentialDoc };
    const credentialType = obj.credentialType || "general";
    const scope = obj.scope || (obj.project ? "project" : "company");

    const formatted = {
        _id: obj._id,
        name: obj.name,
        credentialType,
        scope,
        description: obj.description || "",
        customer: obj.customer || null,
        project: obj.project || null,
        createdBy: obj.createdBy,
        isDeleted: obj.isDeleted,
        deletedAt: obj.deletedAt,
        deletedBy: obj.deletedBy,
        createdAt: obj.createdAt,
        updatedAt: obj.updatedAt,
    };

    if (credentialType === "general") {
        const g = obj.general || {};
        formatted.general = {
            username: g.username || "",
            url: g.url || "",
            ...(includeSecrets
                ? { password: decrypt(g.encryptedPassword, g.encryptedIv, secretKey) }
                : { hasPassword: Boolean(g.encryptedPassword) }),
        };
        return formatted;
    }

    const d = obj.development || {};
    const admin = d.adminAccess || {};
    const server = d.serverHosting || {};
    const repo = d.sourceRepo || {};
    const cloud = d.cloudStorage || {};
    const env = d.envFile || null;

    formatted.development = {
        livePublicUrl: d.livePublicUrl || "",
        designUrl: d.designUrl || "",
        adminAccess: {
            url: admin.url || "",
            username: admin.username || "",
            ...(includeSecrets
                ? { password: decrypt(admin.encryptedPassword, admin.iv, secretKey) }
                : { hasPassword: Boolean(admin.encryptedPassword) }),
        },
        serverHosting: {
            provider: server.provider || "",
            host: server.host || "",
            port: server.port || "",
            panelUrl: server.panelUrl || "",
            username: server.username || "",
            notes: server.notes || "",
            ...(includeSecrets
                ? {
                      password: decrypt(server.encryptedPassword, server.passwordIv, secretKey),
                      sshKey: decrypt(server.encryptedSshKey, server.sshKeyIv, secretKey),
                  }
                : {
                      hasPassword: Boolean(server.encryptedPassword),
                      hasSshKey: Boolean(server.encryptedSshKey),
                  }),
        },
        sourceRepo: {
            provider: repo.provider || "",
            repoUrl: repo.repoUrl || "",
            branch: repo.branch || "",
            username: repo.username || "",
            ...(includeSecrets
                ? { token: decrypt(repo.encryptedToken, repo.iv, secretKey) }
                : { hasToken: Boolean(repo.encryptedToken) }),
        },
        cloudStorage: {
            provider: cloud.provider || "",
            bucketName: cloud.bucketName || "",
            region: cloud.region || "",
            endpointUrl: cloud.endpointUrl || "",
            accessKeyId: cloud.accessKeyId || "",
            ...(includeSecrets
                ? { secretKey: decrypt(cloud.encryptedSecretKey, cloud.iv, secretKey) }
                : { hasSecretKey: Boolean(cloud.encryptedSecretKey) }),
        },
        envFile: env?.encryptedContent
            ? {
                  fileName: env.fileName || ".env",
                  size: env.size || 0,
                  mimeType: env.mimeType || "text/plain",
                  uploadedAt: env.uploadedAt || null,
                  hasFile: true,
                  ...(includeSecrets && includeEnvContent
                      ? { content: decrypt(env.encryptedContent, env.iv, secretKey) }
                      : {}),
              }
            : null,
    };

    return formatted;
};
