"use client";

import React, { useState } from "react";
import {
  Eye,
  EyeOff,
  Globe,
  ShieldCheck,
  Server,
  GitBranch,
  Cloud,
  Palette,
  FileCode2,
  Upload,
  Trash2,
} from "lucide-react";
import type {
  AdminAccess,
  ServerHosting,
  SourceRepo,
  CloudStorage,
  EnvFileMeta,
} from "@/context/CredentialContext";

export interface DevelopmentFormState {
  livePublicUrl: string;
  designUrl: string;
  adminAccess: AdminAccess;
  serverHosting: ServerHosting;
  sourceRepo: SourceRepo;
  cloudStorage: CloudStorage;
  envFileUpload?: File | null;
  envFileContent?: string;
  envFileName?: string;
  removeEnvFile?: boolean;
  existingEnvFile?: EnvFileMeta | null;
}

export const emptyDevelopmentFormState = (): DevelopmentFormState => ({
  livePublicUrl: "",
  designUrl: "",
  adminAccess: { url: "", username: "", password: "" },
  serverHosting: {
    provider: "",
    host: "",
    port: "",
    panelUrl: "",
    username: "",
    password: "",
    sshKey: "",
    notes: "",
  },
  sourceRepo: {
    provider: "",
    repoUrl: "",
    branch: "",
    username: "",
    token: "",
  },
  cloudStorage: {
    provider: "",
    bucketName: "",
    region: "",
    endpointUrl: "",
    accessKeyId: "",
    secretKey: "",
  },
  envFileUpload: null,
  envFileContent: "",
  envFileName: "",
  removeEnvFile: false,
  existingEnvFile: undefined,
});

interface Props {
  value: DevelopmentFormState;
  onChange: (next: DevelopmentFormState) => void;
  /** When true (bulk create JSON), reading a file populates envFileContent instead of File upload */
  readEnvFileAsText?: boolean;
}

export default function DevelopmentCredentialFields({
  value,
  onChange,
  readEnvFileAsText = false,
}: Props) {
  const [secretsVisible, setSecretsVisible] = useState<Record<string, boolean>>({});

  const toggleSecret = (key: string) =>
    setSecretsVisible((prev) => ({ ...prev, [key]: !prev[key] }));

  const updateNested = <K extends "adminAccess" | "serverHosting" | "sourceRepo" | "cloudStorage">(
    section: K,
    field: string,
    fieldValue: string
  ) => {
    onChange({
      ...value,
      [section]: {
        ...(value[section] || {}),
        [field]: fieldValue,
      },
    });
  };

  const handleEnvFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (readEnvFileAsText) {
      const text = await file.text();
      onChange({
        ...value,
        envFileUpload: null,
        envFileContent: text,
        envFileName: file.name,
        removeEnvFile: false,
      });
    } else {
      onChange({
        ...value,
        envFileUpload: file,
        envFileName: file.name,
        removeEnvFile: false,
      });
    }
  };

  const handleRemoveEnv = () => {
    onChange({
      ...value,
      envFileUpload: null,
      envFileContent: "",
      envFileName: "",
      removeEnvFile: true,
    });
  };

  const inputClass =
    "w-full px-3.5 py-2.5 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/25";
  const labelClass = "block text-xs text-white/60 mb-1.5";
  const sectionClass = "rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3";

  const renderSecretInput = (
    secretKey: string,
    val: string,
    onValChange: (v: string) => void,
    placeholder = "••••••••"
  ) => (
    <div className="relative">
      <input
        type={secretsVisible[secretKey] ? "text" : "password"}
        value={val}
        onChange={(e) => onValChange(e.target.value)}
        placeholder={placeholder}
        className={`${inputClass} pr-10 font-mono`}
      />
      <button
        type="button"
        onClick={() => toggleSecret(secretKey)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
      >
        {secretsVisible[secretKey] ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );

  const selectedEnvLabel =
    value.envFileUpload?.name ||
    (value.envFileContent ? value.envFileName || ".env" : "") ||
    (!value.removeEnvFile && value.existingEnvFile?.hasFile ? value.existingEnvFile.fileName : "");

  return (
    <div className="space-y-4">
      {/* Live Public URL & Design URL */}
      <div className={sectionClass}>
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Globe size={16} className="text-blue-400" />
          <span>Public & Design URLs</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Live Public URL</label>
            <input
              type="text"
              value={value.livePublicUrl}
              onChange={(e) => onChange({ ...value, livePublicUrl: e.target.value })}
              placeholder="https://example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              <span className="inline-flex items-center gap-1">
                <Palette size={12} /> Design URL
              </span>
            </label>
            <input
              type="text"
              value={value.designUrl}
              onChange={(e) => onChange({ ...value, designUrl: e.target.value })}
              placeholder="https://www.figma.com/file/..."
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Admin Access */}
      <div className={sectionClass}>
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <ShieldCheck size={16} className="text-emerald-400" />
          <span>Admin Panel Credentials</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className={labelClass}>Admin URL</label>
            <input
              type="text"
              value={value.adminAccess?.url || ""}
              onChange={(e) => updateNested("adminAccess", "url", e.target.value)}
              placeholder="https://admin.example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Admin Username</label>
            <input
              type="text"
              value={value.adminAccess?.username || ""}
              onChange={(e) => updateNested("adminAccess", "username", e.target.value)}
              placeholder="admin@example.com"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Admin Password</label>
            {renderSecretInput(
              "adminPass",
              value.adminAccess?.password || "",
              (v) => updateNested("adminAccess", "password", v)
            )}
          </div>
        </div>
      </div>

      {/* Server & Hosting */}
      <div className={sectionClass}>
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Server size={16} className="text-amber-400" />
          <span>Server & Hosting</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className={labelClass}>Provider</label>
            <input
              type="text"
              value={value.serverHosting?.provider || ""}
              onChange={(e) => updateNested("serverHosting", "provider", e.target.value)}
              placeholder="AWS, DigitalOcean, Hostinger..."
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Host / IP</label>
            <input
              type="text"
              value={value.serverHosting?.host || ""}
              onChange={(e) => updateNested("serverHosting", "host", e.target.value)}
              placeholder="192.168.1.1 or server.host.com"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Port</label>
            <input
              type="text"
              value={value.serverHosting?.port || ""}
              onChange={(e) => updateNested("serverHosting", "port", e.target.value)}
              placeholder="22"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Control Panel URL</label>
            <input
              type="text"
              value={value.serverHosting?.panelUrl || ""}
              onChange={(e) => updateNested("serverHosting", "panelUrl", e.target.value)}
              placeholder="https://panel.hosting.com:2083"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Server Username</label>
            <input
              type="text"
              value={value.serverHosting?.username || ""}
              onChange={(e) => updateNested("serverHosting", "username", e.target.value)}
              placeholder="root / ubuntu"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Server Password</label>
            {renderSecretInput(
              "serverPass",
              value.serverHosting?.password || "",
              (v) => updateNested("serverHosting", "password", v)
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>SSH Key / PEM</label>
            <textarea
              rows={2}
              value={value.serverHosting?.sshKey || ""}
              onChange={(e) => updateNested("serverHosting", "sshKey", e.target.value)}
              placeholder="-----BEGIN OPENSSH PRIVATE KEY-----"
              className={`${inputClass} font-mono text-xs`}
            />
          </div>

          <div>
            <label className={labelClass}>Server Notes</label>
            <textarea
              rows={2}
              value={value.serverHosting?.notes || ""}
              onChange={(e) => updateNested("serverHosting", "notes", e.target.value)}
              placeholder="Deployment commands, firewall or DNS notes..."
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Source Repository */}
      <div className={sectionClass}>
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <GitBranch size={16} className="text-purple-400" />
          <span>Source Repository</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className={labelClass}>Git Provider</label>
            <input
              type="text"
              value={value.sourceRepo?.provider || ""}
              onChange={(e) => updateNested("sourceRepo", "provider", e.target.value)}
              placeholder="GitHub, GitLab, Bitbucket"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Repository URL</label>
            <input
              type="text"
              value={value.sourceRepo?.repoUrl || ""}
              onChange={(e) => updateNested("sourceRepo", "repoUrl", e.target.value)}
              placeholder="https://github.com/org/repo"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Branch</label>
            <input
              type="text"
              value={value.sourceRepo?.branch || ""}
              onChange={(e) => updateNested("sourceRepo", "branch", e.target.value)}
              placeholder="main"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Repo Username</label>
            <input
              type="text"
              value={value.sourceRepo?.username || ""}
              onChange={(e) => updateNested("sourceRepo", "username", e.target.value)}
              placeholder="git-user"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelClass}>Access Token / Password</label>
            {renderSecretInput(
              "repoToken",
              value.sourceRepo?.token || "",
              (v) => updateNested("sourceRepo", "token", v),
              "ghp_..."
            )}
          </div>
        </div>
      </div>

      {/* Cloud Storage */}
      <div className={sectionClass}>
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Cloud size={16} className="text-cyan-400" />
          <span>Cloud Storage Details</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className={labelClass}>Storage Provider</label>
            <input
              type="text"
              value={value.cloudStorage?.provider || ""}
              onChange={(e) => updateNested("cloudStorage", "provider", e.target.value)}
              placeholder="AWS S3, Cloudflare R2, Cloudinary"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Bucket / Container Name</label>
            <input
              type="text"
              value={value.cloudStorage?.bucketName || ""}
              onChange={(e) => updateNested("cloudStorage", "bucketName", e.target.value)}
              placeholder="my-app-assets"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Region</label>
            <input
              type="text"
              value={value.cloudStorage?.region || ""}
              onChange={(e) => updateNested("cloudStorage", "region", e.target.value)}
              placeholder="us-east-1"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Endpoint URL</label>
            <input
              type="text"
              value={value.cloudStorage?.endpointUrl || ""}
              onChange={(e) => updateNested("cloudStorage", "endpointUrl", e.target.value)}
              placeholder="https://s3.amazonaws.com"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Access Key ID</label>
            <input
              type="text"
              value={value.cloudStorage?.accessKeyId || ""}
              onChange={(e) => updateNested("cloudStorage", "accessKeyId", e.target.value)}
              placeholder="AKIA..."
              className={`${inputClass} font-mono`}
            />
          </div>

          <div>
            <label className={labelClass}>Secret Access Key</label>
            {renderSecretInput(
              "cloudSecret",
              value.cloudStorage?.secretKey || "",
              (v) => updateNested("cloudStorage", "secretKey", v)
            )}
          </div>
        </div>
      </div>

      {/* .env File Upload */}
      <div className={sectionClass}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <FileCode2 size={16} className="text-lime-400" />
            <span>Environment (.env) File</span>
          </div>
          {selectedEnvLabel && (
            <button
              type="button"
              onClick={handleRemoveEnv}
              className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 cursor-pointer"
            >
              <Trash2 size={13} />
              <span>Remove .env</span>
            </button>
          )}
        </div>

        <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-white/20 bg-white/[0.02] hover:border-white/40 transition cursor-pointer">
          <div className="flex items-center gap-3 text-sm text-zinc-300 truncate">
            <Upload size={16} className="text-zinc-400 shrink-0" />
            <span className="truncate">
              {selectedEnvLabel
                ? `Selected: ${selectedEnvLabel}`
                : "Upload .env file (.env, .env.local, .env.production)"}
            </span>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-lg bg-white/10 text-white shrink-0">
            Choose File
          </span>
          <input
            type="file"
            accept=".env,.txt,text/plain"
            onChange={handleEnvFileSelect}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}
