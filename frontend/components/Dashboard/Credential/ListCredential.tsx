"use client";

import React, { useEffect, useState } from "react";
import { useCredentialStore, Credential } from "@/context/CredentialContext";
import Loading from "@/components/Dashboard/Utils/Loading";
import Modal from "@/components/Dashboard/Utils/Modal";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";
import CreateCredential from "./CreateCredential";
import EditCredential from "./EditCredential";
import { Plus, Search, Eye, EyeOff, Copy, Check, ExternalLink } from "lucide-react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

export default function ListCredential() {
  const router = useRouter();
  const {
    credentials,
    getCredentials,
    credentialLoading,
    deleteCredential,
    totalCredentials,
  } = useCredentialStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedCredentialId, setSelectedCredentialId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  // Manage visibility states for individual credential passwords
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  // Manage copy states for animation feedback
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on new search
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch credentials
  useEffect(() => {
    getCredentials({ page, limit, search: debouncedSearch });
  }, [page, debouncedSearch]);

  const handleDelete = async () => {
    if (selectedCredentialId) {
      await deleteCredential(selectedCredentialId);
      setIsDeleteModalOpen(false);
      setSelectedCredentialId(null);
      getCredentials({ page, limit, search: debouncedSearch });
    }
  };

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
    } catch (err) {
      toast.error("Failed to copy text.");
    }
  };

  const totalPages = Math.ceil(totalCredentials / limit);

  return (
    <section className="min-h-screen bg-[#0c0f14] text-white p-4 sm:p-6 lg:p-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Credentials</h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-1">
            Store and retrieve sensitive credentials, tokens, and database logins.
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          // onClick={() => router.push("/dashboard/credential-create")}
          className="flex items-center gap-2 bg-white text-black px-4 py-2.5 rounded-xl font-semibold hover:bg-white/90 transition cursor-pointer"
        >
          <Plus size={18} />
          <span>Add Credential</span>
        </button>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="bg-[#12151c] border border-white/5 p-4 rounded-2xl mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={18} />
            <input
              type="text"
              placeholder="Search credentials..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20"
            />
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-[#12151c] border border-white/5 rounded-2xl overflow-hidden">
        {credentialLoading && credentials.length === 0 ? (
          <div className="py-20 flex justify-center"><Loading /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 text-white/60 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Project</th>
                  <th className="px-6 py-4">Username</th>
                  <th className="px-6 py-4">Password</th>
                  <th className="px-6 py-4">URL</th>
                  <th className="px-6 py-4 text-center">Actions</th>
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
                    const userCopyKey = `${cred._id}-Username`;
                    const passCopyKey = `${cred._id}-Password`;

                    return (
                      <tr key={cred._id} className="hover:bg-white/[0.02] transition">
                        <td className="px-6 py-4 font-medium text-white">
                          <div>{cred.name}</div>
                          {cred.description && (
                            <div className="text-xs text-zinc-500 mt-1 truncate max-w-xs" title={cred.description}>
                              {cred.description}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-zinc-300">
                          {typeof cred.project === "object" && cred.project ? (
                            <span className="text-zinc-200">{cred.project.name}</span>
                          ) : (
                            <span className="text-zinc-500">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-zinc-300 truncate max-w-[120px]">
                              {cred.username || <em className="text-zinc-600">None</em>}
                            </span>
                            {cred.username && (
                              <button
                                onClick={() => copyToClipboard(cred.username!, "Username", cred._id)}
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
                              {isPassVisible ? (
                                cred.password || <em className="text-zinc-600">None</em>
                              ) : (
                                "••••••••"
                              )}
                            </span>
                            {cred.password && (
                              <>
                                <button
                                  onClick={() => togglePasswordVisibility(cred._id)}
                                  className="text-zinc-500 hover:text-white transition cursor-pointer"
                                  title={isPassVisible ? "Hide password" : "Show password"}
                                >
                                  {isPassVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                                <button
                                  onClick={() => copyToClipboard(cred.password!, "Password", cred._id)}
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
                          {cred.url ? (
                            <a
                              href={cred.url.startsWith("http") ? cred.url : `https://${cred.url}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-blue-400 hover:underline transition"
                            >
                              <span className="truncate max-w-[150px]">{cred.url}</span>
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
                              onClick={() => {
                                setSelectedCredentialId(cred._id);
                                setIsEditModalOpen(true);
                              }}
                              className="rounded-md border border-amber-500 px-3 py-1 text-sm font-medium text-amber-400 transition hover:bg-amber-500 hover:text-white cursor-pointer"
                            >
                              Edit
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
        )}
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-white/10 rounded-xl bg-[#12151c] text-white disabled:opacity-50 transition hover:bg-white/5"
          >
            Previous
          </button>
          <span className="text-sm text-zinc-400">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 border border-white/10 rounded-xl bg-[#12151c] text-white disabled:opacity-50 transition hover:bg-white/5"
          >
            Next
          </button>
        </div>
      )}

      {/* MODALS */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Credential"
      >
        <CreateCredential onClose={() => setIsCreateModalOpen(false)} />
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Credential"
      >
        {selectedCredentialId && (
          <EditCredential
            credentialId={selectedCredentialId}
            onClose={() => setIsEditModalOpen(false)}
          />
        )}
      </Modal>

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Credential"
        message="Are you sure you want to delete this credential? This action cannot be undone."
      />
    </section>
  );
}
