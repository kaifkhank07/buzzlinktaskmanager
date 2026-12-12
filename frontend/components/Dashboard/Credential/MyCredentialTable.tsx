"use client";

import React, { useState } from "react";
import {
  Eye,
  EyeOff,
  Copy,
  Check,
  ExternalLink,
  Calendar,
  User,
  Globe,
  FolderKanban,
} from "lucide-react";
import { toast } from "react-toastify";
import type { CredentialAccess } from "@/context/CredentialAccessContext";
import type { Credential } from "@/context/CredentialContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import DevelopmentCredentialView from "./DevelopmentCredentialView";

interface MyCredentialTableProps {
  accesses: CredentialAccess[];
  onDownloadEnv: (credentialId: string, fileName?: string) => Promise<void>;
}

export default function MyCredentialTable({
  accesses,
  onDownloadEnv,
}: MyCredentialTableProps) {
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
  const [selectedAccess, setSelectedAccess] = useState<CredentialAccess | null>(null);

  const togglePasswordVisibility = (id: string) => {
    setVisiblePasswords((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = async (text: string, type: string, id: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${type} copied to clipboard!`);

      const copyKey = `${id}-${type}`;
      setCopiedStates((prev) => ({ ...prev, [copyKey]: true }));
      setTimeout(() => {
        setCopiedStates((prev) => ({ ...prev, [copyKey]: false }));
      }, 2000);
    } catch {
      toast.error("Failed to copy text.");
    }
  };

  const validAccesses = accesses.filter(
    (item) => typeof item.credential === "object" && item.credential !== null
  );

  const selectedCredential: Credential | null =
    selectedAccess &&
    typeof selectedAccess.credential === "object" &&
    selectedAccess.credential !== null
      ? selectedAccess.credential
      : null;

  return (
    <>
      <div className="overflow-x-auto border border-white/10 rounded-xl bg-white/[0.02]">
        <table className="w-full text-left text-sm text-zinc-400">
          <thead className="bg-white/5 text-white uppercase text-xs">
            <tr>
              <th className="px-6 py-4 rounded-tl-xl">Name</th>
              <th className="px-6 py-4">Scope / Project</th>
              <th className="px-6 py-4">Username</th>
              <th className="px-6 py-4">Password</th>
              <th className="px-6 py-4">URL</th>
              <th className="px-6 py-4">Shared By</th>
              <th className="px-6 py-4 rounded-tr-xl text-center">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5">
            {validAccesses.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-zinc-500">
                  No credentials have been shared with you.
                </td>
              </tr>
            ) : (
              validAccesses.map((access) => {
                const cred = access.credential as Credential;
                const isDev = cred.credentialType === "development";
                const isPassVisible = !!visiblePasswords[access._id];

                const displayUsername = isDev
                  ? cred.development?.adminAccess?.username || ""
                  : cred.general?.username || "";

                const displayPassword = isDev
                  ? cred.development?.adminAccess?.password || ""
                  : cred.general?.password || "";

                const displayUrl = isDev
                  ? cred.development?.livePublicUrl ||
                    cred.development?.adminAccess?.url ||
                    cred.development?.sourceRepo?.repoUrl ||
                    cred.development?.designUrl ||
                    ""
                  : cred.general?.url || "";

                const userCopyKey = `${access._id}-Username`;
                const passCopyKey = `${access._id}-Password`;

                return (
                  <tr key={access._id} className="hover:bg-white/[0.02] transition">
                    <td className="px-6 py-4 font-medium text-white">
                      <div className="flex items-center gap-2">
                        <span>{cred.name}</span>
                        <span
                          className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                            isDev
                              ? "border-indigo-500/40 bg-indigo-500/10 text-indigo-300"
                              : "border-white/10 bg-white/5 text-zinc-400"
                          }`}
                        >
                          {cred.credentialType || "general"}
                        </span>
                      </div>
                      {cred.description && (
                        <div
                          className="text-xs text-zinc-500 mt-1 truncate max-w-xs"
                          title={cred.description}
                        >
                          {cred.description}
                        </div>
                      )}
                    </td>

                    <td className="px-6 py-4 text-zinc-300">
                      {cred.scope === "company" ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
                          Company
                        </span>
                      ) : typeof cred.project === "object" && cred.project ? (
                        <span>{cred.project.name}</span>
                      ) : (
                        <span className="text-zinc-500">N/A</span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-300 truncate max-w-[140px]">
                          {displayUsername || <em className="text-zinc-600">None</em>}
                        </span>
                        {displayUsername && (
                          <button
                            type="button"
                            onClick={() =>
                              copyToClipboard(displayUsername, "Username", access._id)
                            }
                            className="text-zinc-500 hover:text-white transition cursor-pointer"
                            title="Copy username"
                          >
                            {copiedStates[userCopyKey] ? (
                              <Check size={14} className="text-green-400" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-300 font-mono">
                          {displayPassword ? (
                            isPassVisible ? (
                              displayPassword
                            ) : (
                              "••••••••"
                            )
                          ) : (
                            <em className="text-zinc-600 font-sans">None</em>
                          )}
                        </span>
                        {displayPassword && (
                          <>
                            <button
                              type="button"
                              onClick={() => togglePasswordVisibility(access._id)}
                              className="text-zinc-500 hover:text-white transition cursor-pointer"
                              title={isPassVisible ? "Hide password" : "Show password"}
                            >
                              {isPassVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                copyToClipboard(displayPassword, "Password", access._id)
                              }
                              className="text-zinc-500 hover:text-white transition cursor-pointer"
                              title="Copy password"
                            >
                              {copiedStates[passCopyKey] ? (
                                <Check size={14} className="text-green-400" />
                              ) : (
                                <Copy size={14} />
                              )}
                            </button>
                          </>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      {displayUrl ? (
                        <a
                          href={
                            displayUrl.startsWith("http")
                              ? displayUrl
                              : `https://${displayUrl}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-blue-400 hover:underline transition"
                        >
                          <span className="truncate max-w-[150px]">{displayUrl}</span>
                          <ExternalLink size={12} className="shrink-0" />
                        </a>
                      ) : (
                        <span className="text-zinc-500">N/A</span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <div className="text-zinc-300">
                        {typeof access.grantedBy === "object" && access.grantedBy
                          ? access.grantedBy.name
                          : "N/A"}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-zinc-500 mt-0.5">
                        <Calendar size={11} />
                        <span>{new Date(access.createdAt).toLocaleDateString()}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedAccess(access)}
                        className="rounded-md border border-blue-500 px-3 py-1 text-sm font-medium text-blue-400 transition hover:bg-blue-500 hover:text-white cursor-pointer"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* View Credential Details Modal */}
      <Modal
        isOpen={Boolean(selectedAccess && selectedCredential)}
        onClose={() => setSelectedAccess(null)}
        title={selectedCredential?.name || "Credential Details"}
        maxWidth={
          selectedCredential?.credentialType === "development"
            ? "max-w-3xl"
            : "max-w-xl"
        }
      >
        {selectedAccess && selectedCredential && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
              <span
                className={`uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                  selectedCredential.credentialType === "development"
                    ? "border-indigo-500/40 bg-indigo-500/10 text-indigo-300"
                    : "border-white/10 bg-white/5 text-zinc-300"
                }`}
              >
                {selectedCredential.credentialType || "general"}
              </span>

              {selectedCredential.scope === "company" ? (
                <span className="px-2 py-0.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 uppercase tracking-wider">
                  Company
                </span>
              ) : (
                selectedCredential.project &&
                typeof selectedCredential.project === "object" && (
                  <span className="inline-flex items-center gap-1.5">
                    <FolderKanban size={14} />
                    {selectedCredential.project.name}
                  </span>
                )
              )}

              <span className="inline-flex items-center gap-1.5">
                <Calendar size={14} />
                Shared on {new Date(selectedAccess.createdAt).toLocaleDateString()}
              </span>
            </div>

            {selectedCredential.description && (
              <p className="text-zinc-300">{selectedCredential.description}</p>
            )}

            {selectedCredential.credentialType === "development" ? (
              <DevelopmentCredentialView
                credential={selectedCredential}
                onDownloadEnv={onDownloadEnv}
              />
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-zinc-500 mb-1">
                    Username
                  </p>
                  <div className="flex items-center justify-between rounded-lg bg-black/20 border border-white/10 px-3 py-2">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <User size={15} className="text-white shrink-0" />
                      <span className="truncate text-white">
                        {selectedCredential.general?.username || "N/A"}
                      </span>
                    </div>
                    {selectedCredential.general?.username && (
                      <button
                        type="button"
                        onClick={() =>
                          copyToClipboard(
                            selectedCredential.general?.username || "",
                            "Username",
                            `${selectedAccess._id}-modal`
                          )
                        }
                        className="text-zinc-400 hover:text-white transition cursor-pointer"
                      >
                        {copiedStates[`${selectedAccess._id}-modal-Username`] ? (
                          <Check size={16} className="text-green-400" />
                        ) : (
                          <Copy size={16} />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wide text-zinc-500 mb-1">
                    Password
                  </p>
                  <div className="flex items-center justify-between rounded-lg bg-black/20 border border-white/10 px-3 py-2 gap-3">
                    <span className="font-mono text-green-400 break-all flex-1">
                      {visiblePasswords[`${selectedAccess._id}-modal`]
                        ? selectedCredential.general?.password || "N/A"
                        : "•".repeat(selectedCredential.general?.password?.length || 8)}
                    </span>
                    {selectedCredential.general?.password && (
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            togglePasswordVisibility(`${selectedAccess._id}-modal`)
                          }
                          className="text-zinc-400 hover:text-white transition cursor-pointer"
                        >
                          {visiblePasswords[`${selectedAccess._id}-modal`] ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            copyToClipboard(
                              selectedCredential.general?.password || "",
                              "Password",
                              `${selectedAccess._id}-modal`
                            )
                          }
                          className="text-zinc-400 hover:text-white transition cursor-pointer"
                        >
                          {copiedStates[`${selectedAccess._id}-modal-Password`] ? (
                            <Check size={16} className="text-green-400" />
                          ) : (
                            <Copy size={16} />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {selectedCredential.general?.url && (
                  <div>
                    <p className="text-xs uppercase tracking-wide text-zinc-500 mb-1">
                      Website
                    </p>
                    <a
                      href={selectedCredential.general.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-400 hover:underline break-all"
                    >
                      <Globe size={15} />
                      {selectedCredential.general.url}
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
