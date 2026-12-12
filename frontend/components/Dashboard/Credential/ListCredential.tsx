"use client";

import React, { useEffect, useState } from "react";
import { useCredentialStore } from "@/context/CredentialContext";
import { useCredentialAccessStore } from "@/context/CredentialAccessContext";
import { useProjectStore } from "@/context/ProjectContext";
import { useUserStore } from "@/context/UserContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import Loading from "@/components/Dashboard/Utils/Loading";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";
import CreateCredential from "./CreateCredential";
import SearchableProjectSelect from "@/components/Dashboard/Task/SearchableProjectSelect";
import SearchableUserSelect from "@/components/Dashboard/Task/SearchableUserSelect";
import { Plus, Search, Eye, EyeOff, Copy, Check, ExternalLink, ChevronLeft, ChevronRight, RefreshCcw } from "lucide-react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

export default function ListCredential() {
  const router = useRouter();
  const {
    credentials,
    getCredentials,
    getCredential,
    credentialLoading,
    deleteCredential,
    totalCredentials,
  } = useCredentialStore();
  const { createCredentialAccess, credentialAccessLoading } = useCredentialAccessStore();
  const { getProjectsForSelect } = useProjectStore();
  const { getUsersForSelect } = useUserStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedCredentialId, setSelectedCredentialId] = useState<string | null>(null);
  const [assignTarget, setAssignTarget] = useState<{ _id: string; name: string } | null>(null);
  const [selectedUser, setSelectedUser] = useState("");

  // Pagination & Filtering State
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [credentialType, setCredentialType] = useState("");
  const [scope, setScope] = useState("");
  const [selectedProject, setSelectedProject] = useState("");

  const handleResetFilters = () => {
    setSearch("");
    setCredentialType("");
    setScope("");
    setSelectedProject("");
    setPage(1);
    setLimit(10);
  };

  // Manage visibility states for individual credential passwords
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, string>>({});
  // Manage copy states for animation feedback
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on new search
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    getProjectsForSelect();
  }, []);

  // Fetch credentials
  useEffect(() => {
    getCredentials({ page, limit, search: debouncedSearch, credentialType, scope, project: selectedProject });
  }, [page, limit, debouncedSearch, credentialType, scope, selectedProject]);

  const handleFilterChange = (setter: Function, value: any) => {
    setter(value);
    setPage(1); // Reset page on filter changes
  };

  const handleDelete = async () => {
    if (selectedCredentialId) {
      await deleteCredential(selectedCredentialId);
      setIsDeleteModalOpen(false);
      setSelectedCredentialId(null);
      getCredentials({ page, limit, search: debouncedSearch, credentialType, scope, project: selectedProject });
    }
  };

  const openAssignModal = (cred: { _id: string; name: string }) => {
    setAssignTarget(cred);
    setSelectedUser("");
    setIsAssignModalOpen(true);
    getUsersForSelect();
  };

  const closeAssignModal = () => {
    setIsAssignModalOpen(false);
    setAssignTarget(null);
    setSelectedUser("");
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTarget || !selectedUser) return;
    try {
      await createCredentialAccess(assignTarget._id, selectedUser);
      closeAssignModal();
    } catch {
      // Error toast is already handled in CredentialAccessContext
    }
  };

  const resolvePassword = async (cred: (typeof credentials)[number]) => {
    if (revealedPasswords[cred._id] !== undefined) {
      return revealedPasswords[cred._id];
    }
    try {
      const res = await getCredential(cred._id);
      const data = res?.data;
      const secret =
        data?.credentialType === "development"
          ? data?.development?.adminAccess?.password || ""
          : data?.general?.password || "";
      setRevealedPasswords((prev) => ({ ...prev, [cred._id]: secret }));
      return secret;
    } catch {
      return "";
    }
  };

  const togglePasswordVisibility = async (cred: (typeof credentials)[number]) => {
    const nextVisible = !visiblePasswords[cred._id];
    if (nextVisible && revealedPasswords[cred._id] === undefined) {
      await resolvePassword(cred);
    }
    setVisiblePasswords((prev) => ({ ...prev, [cred._id]: nextVisible }));
  };

  const handleCopyPassword = async (cred: (typeof credentials)[number]) => {
    const secret = await resolvePassword(cred);
    if (!secret) {
      toast.error("No password available to copy.");
      return;
    }
    await copyToClipboard(secret, "Password", cred._id);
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
    } catch (err) {
      toast.error("Failed to copy text.");
    }
  };

  const totalPages = Math.ceil(totalCredentials / limit) || 1;

  return (
    <div className="overflow-hidden bg-[#0c0f14] text-white flex flex-col min-h-screen">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 px-6 pt-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Credentials</h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-1">
            Store and retrieve sensitive credentials, tokens, and database logins.
          </p>
        </div>

        <button
          // onClick={() => setIsCreateModalOpen(true)}
          onClick={() => router.push("/dashboard/credential-create")}
          className="flex items-center gap-2 bg-white text-black px-4 py-2.5 rounded-xl font-semibold hover:bg-white/90 transition cursor-pointer shrink-0"
        >
          <Plus size={18} />
          <span>Add Credential</span>
        </button>
      </div>

      {/* FILTERS */}
      <div className="px-4 sm:px-6 py-4 border-b border-white/5 bg-[#0c0f14] shrink-0">
        <div className="grid grid-cols-2 lg:grid-cols-7 gap-4">
          {/* Search */}
          <div className="col-span-2 lg:col-span-2">
            <label className="block text-xs text-zinc-400 mb-1">
              Search
            </label>
            <input
              type="text"
              placeholder="Search credentials..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 h-11 sm:h-10"
            />
          </div>

          {/* Scope */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Scope
            </label>
            <select
              value={scope}
              onChange={(e) => {
                const nextScope = e.target.value;
                setScope(nextScope);
                if (nextScope === "company") {
                  setSelectedProject("");
                }
                setPage(1);
              }}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="" className="bg-[#12151c]">All Scopes</option>
              <option value="project" className="bg-[#12151c]">Project</option>
              <option value="company" className="bg-[#12151c]">Company</option>
            </select>
          </div>

          {/* Project */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Project
            </label>
            <SearchableProjectSelect
              value={selectedProject}
              onChange={(projectId) => handleFilterChange(setSelectedProject, projectId)}
              disabled={scope === "company"}
              className="py-2.5 sm:py-2 text-sm h-11 sm:h-10"
              placeholder={scope === "company" ? "N/A (Company)" : "All Projects"}
            />
          </div>

          {/* Credential Type */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Type
            </label>
            <select
              value={credentialType}
              onChange={(e) => handleFilterChange(setCredentialType, e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="" className="bg-[#12151c]">All Types</option>
              <option value="general" className="bg-[#12151c]">General</option>
              <option value="development" className="bg-[#12151c]">Development</option>
            </select>
          </div>

          {/* Limit / Page Size */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Credentials Per Page
            </label>
            <select
              value={limit}
              onChange={(e) => handleFilterChange(setLimit, Number(e.target.value))}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value={5} className="bg-[#12151c]">5</option>
              <option value={10} className="bg-[#12151c]">10</option>
              <option value={20} className="bg-[#12151c]">20</option>
              <option value={50} className="bg-[#12151c]">50</option>
            </select>
          </div>

          {/* Reset */}
          <div className="flex items-end">
            <button
              onClick={handleResetFilters}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white hover:bg-white/[0.08] transition cursor-pointer h-11 sm:h-10"
              title="Reset Filters"
            >
              <RefreshCcw size={16} />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* TABLE */}
      {credentialLoading && credentials.length === 0 ? (
        <div className="py-12 flex justify-center">
          <Loading />
        </div>
      ) : (
        <div className="p-6">
          <div className="overflow-x-auto border border-white/10 rounded-xl bg-white/[0.02]">
            <table className="w-full text-left text-sm text-zinc-400">
              <thead className="bg-white/5 text-white uppercase text-xs">
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl">Name</th>
                  <th className="px-6 py-4">Project</th>
                  <th className="px-6 py-4">Username</th>
                  <th className="px-6 py-4">Password</th>
                  <th className="px-6 py-4">URL</th>
                  <th className="px-6 py-4 rounded-tr-xl text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {credentials.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-zinc-500">
                      No credentials found.
                    </td>
                  </tr>
                ) : (
                  credentials.map((cred) => {
                    const isPassVisible = !!visiblePasswords[cred._id];
                    const isDev = cred.credentialType === "development";
                    const displayUsername = isDev
                      ? cred.development?.adminAccess?.username || ""
                      : cred.general?.username || "";
                    const hasPass = isDev
                      ? Boolean(cred.development?.adminAccess?.hasPassword)
                      : Boolean(cred.general?.hasPassword);
                    const revealedPass = revealedPasswords[cred._id] || "";
                    const displayUrl = isDev
                      ? cred.development?.livePublicUrl ||
                      cred.development?.adminAccess?.url ||
                      cred.development?.sourceRepo?.repoUrl ||
                      cred.development?.designUrl
                      : cred.general?.url;
                    const userCopyKey = `${cred._id}-Username`;
                    const passCopyKey = `${cred._id}-Password`;

                    return (
                      <tr key={cred._id} className="hover:bg-white/[0.02] transition">
                        <td className="px-6 py-4 font-medium text-white">
                          <div className="flex items-center gap-2">
                            <span>{cred.name}</span>
                            <span
                              className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${cred.credentialType === "development"
                                ? "border-indigo-500/40 bg-indigo-500/10 text-indigo-300"
                                : "border-white/10 bg-white/5 text-zinc-400"
                                }`}
                            >
                              {cred.credentialType || "general"}
                            </span>
                          </div>
                          {cred.description && (
                            <div className="text-xs text-zinc-500 mt-1 truncate max-w-xs" title={cred.description}>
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
                            <span className="text-zinc-250">{cred.project.name}</span>
                          ) : (
                            <span className="text-zinc-500">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-zinc-300 truncate max-w-[120px]">
                              {displayUsername || <em className="text-zinc-600">None</em>}
                            </span>
                            {displayUsername && (
                              <button
                                onClick={() => copyToClipboard(displayUsername, "Username", cred._id)}
                                className="text-zinc-500 hover:text-white transition cursor-pointer"
                                title="Copy username"
                              >
                                {copiedStates[userCopyKey] ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-zinc-300 font-mono">
                              {hasPass ? (
                                isPassVisible ? (revealedPass || "••••••••") : "••••••••"
                              ) : (
                                <em className="text-zinc-600 font-sans">None</em>
                              )}
                            </span>
                            {hasPass && (
                              <>
                                <button
                                  onClick={() => togglePasswordVisibility(cred)}
                                  className="text-zinc-500 hover:text-white transition cursor-pointer"
                                  title={isPassVisible ? "Hide password" : "Show password"}
                                >
                                  {isPassVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                                <button
                                  onClick={() => handleCopyPassword(cred)}
                                  className="text-zinc-500 hover:text-white transition cursor-pointer"
                                  title="Copy password"
                                >
                                  {copiedStates[passCopyKey] ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {displayUrl ? (
                            <a
                              href={displayUrl.startsWith("http") ? displayUrl : `https://${displayUrl}`}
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
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => router.push(`/dashboard/credential/${cred._id}`)}
                              className="rounded-md border border-blue-500 px-3 py-1 text-sm font-medium text-blue-400 transition hover:bg-blue-500 hover:text-white cursor-pointer"
                            >
                              View
                            </button>
                            <button
                              onClick={() => router.push(`/dashboard/credential/${cred._id}/edit`)}
                              className="rounded-md border border-amber-500 px-3 py-1 text-sm font-medium text-amber-400 transition hover:bg-amber-500 hover:text-white cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => openAssignModal({ _id: cred._id, name: cred.name })}
                              className="rounded-md border border-indigo-500 px-3 py-1 text-sm font-medium text-indigo-400 transition hover:bg-indigo-500 hover:text-white cursor-pointer"
                            >
                              Assign
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCredentialId(cred._id);
                                setIsDeleteModalOpen(true);
                              }}
                              className="rounded-md border border-red-500 px-3 py-1 text-sm font-medium text-red-400 transition hover:bg-red-500 hover:text-white cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION CONTROLS */}
          {totalCredentials > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-2">
              <span className="text-sm text-zinc-400">
                Showing {Math.min((page - 1) * limit + 1, totalCredentials)} - {Math.min(page * limit, totalCredentials)} of {totalCredentials} credentials
              </span>

              <div className="flex items-center gap-3">
                <button
                  disabled={page === 1 || credentialLoading}
                  onClick={() => setPage((prev) => prev - 1)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-semibold text-zinc-300 hover:text-white disabled:opacity-40 transition cursor-pointer"
                >
                  <ChevronLeft size={16} />
                  <span>Previous</span>
                </button>

                <span className="text-sm text-zinc-400">
                  Page {page} of {totalPages}
                </span>

                <button
                  disabled={page === totalPages || credentialLoading}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-semibold text-zinc-300 hover:text-white disabled:opacity-40 transition cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Credential"
      >
        <CreateCredential
          onClose={() => {
            setIsCreateModalOpen(false);
            getCredentials({ page, limit, search: debouncedSearch, credentialType, project: selectedProject });
          }}
        />
      </Modal>

      {/* Assign User Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={closeAssignModal}
        title="Assign Credential Access"
      >
        <form
          onSubmit={handleAssignSubmit}
          className="flex flex-col justify-between min-h-[360px] space-y-4"
        >
          <div className="space-y-4">
            {assignTarget && (
              <p className="text-sm text-zinc-400">
                Grant access to{" "}
                <span className="font-semibold text-white">{assignTarget.name}</span>
              </p>
            )}

            <div>
              <label className="block text-sm text-white/60 mb-2">
                Select User <span className="text-red-500">*</span>
              </label>
              <SearchableUserSelect
                value={selectedUser}
                onChange={(userId) => setSelectedUser(userId)}
                className="py-3 text-sm h-[46px]"
                placeholder="Search users..."
                dropdownDirection="down"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-white/5">
            <button
              type="button"
              onClick={closeAssignModal}
              className="w-full px-6 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-white transition cursor-pointer text-sm font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedUser || credentialAccessLoading}
              className="w-full px-6 py-2.5 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition disabled:opacity-50 cursor-pointer text-sm flex items-center justify-center gap-2"
            >
              <Plus size={16} />
              <span>{credentialAccessLoading ? "Assigning..." : "Grant Access"}</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Credential"
        message="Are you sure you want to delete this credential? This action cannot be undone."
      />
    </div>
  );
}
