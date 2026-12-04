"use client";

import React, { useState } from "react";
import {
  Globe,
  ShieldCheck,
  Server,
  GitBranch,
  Cloud,
  Palette,
  FileCode2,
  Eye,
  EyeOff,
  Copy,
  Check,
  Download,
  ExternalLink,
} from "lucide-react";
import { toast } from "react-toastify";
import type { Credential } from "@/context/CredentialContext";

interface Props {
  credential: Credential;
  onDownloadEnv?: (credentialId: string, fileName?: string) => Promise<void>;
}

const normalizeUrl = (url: string) =>
  url.startsWith("http://") || url.startsWith("https://") ? url : `https://${url}`;

export default function DevelopmentCredentialView({ credential, onDownloadEnv }: Props) {
  const [visibleSecrets, setVisibleSecrets] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const toggleSecret = (key: string) =>
    setVisibleSecrets((prev) => ({ ...prev, [key]: !prev[key] }));

  const copyValue = async (text: string, key: string, label: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied!`);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      toast.error("Failed to copy.");
    }
  };

  const renderCopyRow = (label: string, value?: string, key?: string, isSecret = false) => {
    if (!value) return null;
    const rowKey = key || label;
    const isVisible = !isSecret || !!visibleSecrets[rowKey];

    return (
      <div className="flex flex-col gap-1">
        <span className="text-xs uppercase tracking-wide text-zinc-500">{label}</span>
        <div className="flex items-center justify-between gap-2 rounded-lg bg-black/25 border border-white/10 px-3 py-2 text-sm">
          <span className={`truncate ${isSecret ? "font-mono text-emerald-400" : "text-zinc-200"}`}>
            {isVisible ? value : "•".repeat(Math.min(value.length, 16))}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            {isSecret && (
              <button
                type="button"
                onClick={() => toggleSecret(rowKey)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                {isVisible ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            )}
            <button
              type="button"
              onClick={() => copyValue(value, rowKey, label)}
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              {copiedKey === rowKey ? (
                <Check size={15} className="text-green-400" />
              ) : (
                <Copy size={15} />
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderLinkRow = (label: string, url?: string) => {
    if (!url) return null;
    return (
      <div className="flex flex-col gap-1">
        <span className="text-xs uppercase tracking-wide text-zinc-500">{label}</span>
        <a
          href={normalizeUrl(url)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-blue-400 hover:underline break-all"
        >
          <span>{url}</span>
          <ExternalLink size={13} className="shrink-0" />
        </a>
      </div>
    );
  };

  const dev = credential.development;
  const { adminAccess, serverHosting, sourceRepo, cloudStorage, envFile } = dev || {};

  const hasAdmin = Boolean(adminAccess?.url || adminAccess?.username || adminAccess?.password);
  const hasServer = Boolean(
    serverHosting?.provider ||
      serverHosting?.host ||
      serverHosting?.port ||
      serverHosting?.panelUrl ||
      serverHosting?.username ||
      serverHosting?.password ||
      serverHosting?.sshKey ||
      serverHosting?.notes
  );
  const hasRepo = Boolean(
    sourceRepo?.provider ||
      sourceRepo?.repoUrl ||
      sourceRepo?.branch ||
      sourceRepo?.username ||
      sourceRepo?.token
  );
  const hasCloud = Boolean(
    cloudStorage?.provider ||
      cloudStorage?.bucketName ||
      cloudStorage?.region ||
      cloudStorage?.endpointUrl ||
      cloudStorage?.accessKeyId ||
      cloudStorage?.secretKey
  );
  const hasEnv = Boolean(envFile?.hasFile || envFile?.fileName || envFile?.content);

  return (
    <div className="space-y-4">
      {(dev?.livePublicUrl || dev?.designUrl) && (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {dev?.livePublicUrl && (
            <div className="flex items-start gap-2.5">
              <Globe size={16} className="text-blue-400 mt-0.5 shrink-0" />
              {renderLinkRow("Live Public URL", dev.livePublicUrl)}
            </div>
          )}
          {dev?.designUrl && (
            <div className="flex items-start gap-2.5">
              <Palette size={16} className="text-pink-400 mt-0.5 shrink-0" />
              {renderLinkRow("Design URL", dev.designUrl)}
            </div>
          )}
        </div>
      )}

      {hasAdmin && (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldCheck size={16} className="text-emerald-400" />
            <span>Admin Panel Access</span>
          </div>
          {renderLinkRow("Admin URL", adminAccess?.url)}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {renderCopyRow("Admin Username", adminAccess?.username, `${credential._id}-admin-user`)}
            {renderCopyRow("Admin Password", adminAccess?.password, `${credential._id}-admin-pass`, true)}
          </div>
        </div>
      )}

      {hasServer && (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Server size={16} className="text-amber-400" />
            <span>Server & Hosting</span>
          </div>
          {renderLinkRow("Control Panel URL", serverHosting?.panelUrl)}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {renderCopyRow("Provider", serverHosting?.provider, `${credential._id}-srv-prov`)}
            {renderCopyRow("Host / IP", serverHosting?.host, `${credential._id}-srv-host`)}
            {renderCopyRow("Port", serverHosting?.port, `${credential._id}-srv-port`)}
            {renderCopyRow("Username", serverHosting?.username, `${credential._id}-srv-user`)}
            {renderCopyRow("Password", serverHosting?.password, `${credential._id}-srv-pass`, true)}
          </div>
          {serverHosting?.sshKey &&
            renderCopyRow("SSH Key", serverHosting.sshKey, `${credential._id}-srv-ssh`, true)}
          {serverHosting?.notes && (
            <div>
              <span className="text-xs uppercase tracking-wide text-zinc-500">Notes</span>
              <p className="text-sm text-zinc-300 mt-1 whitespace-pre-wrap">{serverHosting.notes}</p>
            </div>
          )}
        </div>
      )}

      {hasRepo && (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <GitBranch size={16} className="text-purple-400" />
            <span>Source Repository</span>
          </div>
          {renderLinkRow("Repository URL", sourceRepo?.repoUrl)}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {renderCopyRow("Provider", sourceRepo?.provider, `${credential._id}-repo-prov`)}
            {renderCopyRow("Branch", sourceRepo?.branch, `${credential._id}-repo-branch`)}
            {renderCopyRow("Username", sourceRepo?.username, `${credential._id}-repo-user`)}
            {renderCopyRow("Access Token", sourceRepo?.token, `${credential._id}-repo-token`, true)}
          </div>
        </div>
      )}

      {hasCloud && (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Cloud size={16} className="text-cyan-400" />
            <span>Cloud Storage Details</span>
          </div>
          {renderLinkRow("Endpoint URL", cloudStorage?.endpointUrl)}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {renderCopyRow("Provider", cloudStorage?.provider, `${credential._id}-cloud-prov`)}
            {renderCopyRow("Bucket / Container", cloudStorage?.bucketName, `${credential._id}-cloud-bucket`)}
            {renderCopyRow("Region", cloudStorage?.region, `${credential._id}-cloud-region`)}
            {renderCopyRow("Access Key ID", cloudStorage?.accessKeyId, `${credential._id}-cloud-key`)}
            {renderCopyRow("Secret Access Key", cloudStorage?.secretKey, `${credential._id}-cloud-secret`, true)}
          </div>
        </div>
      )}

      {hasEnv && (
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <FileCode2 size={16} className="text-lime-400" />
              <span>Environment (.env) File</span>
              {envFile?.fileName && (
                <span className="text-xs px-2 py-0.5 rounded-md bg-white/10 text-zinc-300 font-mono">
                  {envFile.fileName}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {envFile?.content && (
                <button
                  type="button"
                  onClick={() => toggleSecret(`${credential._id}-env-content`)}
                  className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
                >
                  {visibleSecrets[`${credential._id}-env-content`] ? (
                    <>
                      <EyeOff size={13} />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye size={13} />
                      <span>Preview</span>
                    </>
                  )}
                </button>
              )}
              {envFile?.hasFile && onDownloadEnv && (
                <button
                  type="button"
                  onClick={() => onDownloadEnv(credential._id, envFile.fileName || ".env")}
                  className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-white text-black font-medium hover:bg-white/90 cursor-pointer"
                >
                  <Download size={13} />
                  <span>Download</span>
                </button>
              )}
            </div>
          </div>

          {envFile?.content && visibleSecrets[`${credential._id}-env-content`] && (
            <div className="relative">
              <pre className="rounded-lg bg-black/40 border border-white/10 p-3 text-xs font-mono text-zinc-200 overflow-x-auto max-h-60">
                {envFile.content}
              </pre>
              <button
                type="button"
                onClick={() =>
                  copyValue(envFile.content!, `${credential._id}-env-copy`, ".env contents")
                }
                className="absolute top-2 right-2 p-1.5 rounded-md bg-white/10 text-zinc-300 hover:text-white cursor-pointer"
                title="Copy .env contents"
              >
                {copiedKey === `${credential._id}-env-copy` ? (
                  <Check size={14} className="text-green-400" />
                ) : (
                  <Copy size={14} />
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
