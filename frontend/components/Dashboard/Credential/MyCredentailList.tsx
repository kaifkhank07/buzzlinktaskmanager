"use client";

import React, { useEffect, useState } from "react";
import {
  KeyRound,
  User,
  Globe,
  FolderKanban,
  Calendar,
  Copy,
  Check,
  Eye,
  EyeOff,
  RefreshCcw,
} from "lucide-react";

import Loading from "@/components/Dashboard/Utils/Loading";
import { useCredentialAccessStore } from "@/context/CredentialAccessContext";
import { useCredentialStore } from "@/context/CredentialContext";
import { useProjectStore } from "@/context/ProjectContext";
import SearchableProjectSelect from "@/components/Dashboard/Task/SearchableProjectSelect";
import DevelopmentCredentialView from "./DevelopmentCredentialView";
import MyCredentialTable from "./MyCredentialTable";

export default function MyCredentialList() {
  const {
    myCredentialAccesses,
    getMyCredentialAccesses,
    credentialAccessLoading,
  } = useCredentialAccessStore();
  const { downloadEnvFile } = useCredentialStore();
  const { getMyProjectsForSelect } = useProjectStore();

  const [search, setSearch] = useState("");
  const [scope, setScope] = useState("");
  const [project, setProject] = useState("");
  const [sharedDate, setSharedDate] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");

  const handleResetFilters = () => {
    setSearch("");
    setScope("");
    setProject("");
    setSharedDate("");
    setSortBy("createdAt");
    setOrder("desc");
  };

  // Kept for commented card UI reference
  const [visiblePasswords, setVisiblePasswords] = useState<
    Record<string, boolean>
  >({});

  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    getMyProjectsForSelect();
  }, []);

  useEffect(() => {
    getMyCredentialAccesses({
      search,
      scope,
      project,
      sharedDate,
      sortBy,
      order,
    });
  }, [search, scope, project, sharedDate, sortBy, order]);

  const copyToClipboard = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);

    setCopiedField(key);

    setTimeout(() => {
      setCopiedField(null);
    }, 1500);
  };

  return (
    <section className="min-h-screen overflow-hidden bg-[#0c0f14] text-white">

      {/* Header */}
      <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 px-4 py-5 sm:px-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            My Credentials
          </h2>

          <p className="text-sm sm:text-base text-zinc-400">
            Credentials shared with you.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="px-4 sm:px-6 py-4 border-b border-white/5 bg-[#0c0f14]">
        <div className="grid grid-cols-2 lg:grid-cols-7 gap-4">

          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs text-zinc-400 mb-1">
              Search
            </label>

            <input
              type="text"
              placeholder="Credential name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 h-11 sm:h-10"
            />
          </div>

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
                  setProject("");
                }
              }}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="" className="bg-[#12151c]">
                All Scopes
              </option>
              <option value="project" className="bg-[#12151c]">
                Project
              </option>
              <option value="company" className="bg-[#12151c]">
                Company
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Project
            </label>

            <SearchableProjectSelect
              mode="my"
              value={project}
              onChange={setProject}
              className="py-2.5 sm:py-2 text-sm h-11 sm:h-10"
              placeholder="All Projects"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Shared Date
            </label>

            <input
              type="date"
              value={sharedDate}
              onChange={(e) => setSharedDate(e.target.value)}
              style={{ colorScheme: "dark" }}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Sort By
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="createdAt" className="bg-[#12151c]">
                Shared Date
              </option>

              <option value="updatedAt" className="bg-[#12151c]">
                Updated Date
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Order
            </label>

            <select
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="desc" className="bg-[#12151c]">
                Descending
              </option>

              <option value="asc" className="bg-[#12151c]">
                Ascending
              </option>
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

      {credentialAccessLoading && myCredentialAccesses.length === 0 ? (
        <div className="py-12 flex justify-center">
          <Loading />
        </div>
      ) : (
        <div className="p-6">
          <MyCredentialTable
            accesses={myCredentialAccesses}
            onDownloadEnv={downloadEnvFile}
          />

          {/* Commented previous Card UI
          {myCredentialAccesses.length === 0 ? (
            <div className="bg-[#12151c] border border-white/5 rounded-2xl py-16 flex flex-col items-center">
              <KeyRound size={50} className="text-white/20 mb-4" />

              <p className="text-zinc-400">
                No credentials have been shared with you.
              </p>
            </div>
          ) : (
            <div className="grid xl:grid-cols-3 lg:grid-cols-2 gap-6">
              {myCredentialAccesses.map((access) => {
                const credential =
                  typeof access.credential === "object"
                    ? access.credential
                    : null;

                if (!credential) return null;

                return (
                  <div
                    key={access._id}
                    className="bg-[#12151c] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition"
                  >
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                        <KeyRound className="text-indigo-400" size={22} />
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg font-semibold text-white">
                            {credential.name}
                          </h2>
                          {credential.credentialType === "development" && (
                            <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-indigo-500/40 bg-indigo-500/10 text-indigo-300">
                              development
                            </span>
                          )}
                        </div>

                        {credential.project &&
                          typeof credential.project === "object" && (
                            <div className="flex items-center gap-2 text-sm text-zinc-400 mt-1">
                              <FolderKanban size={14} />
                              <span>{credential.project.name}</span>
                            </div>
                          )}
                      </div>
                    </div>

                    <div className="space-y-4">

                      {credential.description && (
                        <div>
                          <p className="text-xs uppercase tracking-wide text-zinc-500 mb-1">
                            Description
                          </p>

                          <p className="text-sm text-zinc-300">
                            {credential.description}
                          </p>
                        </div>
                      )}

                      {credential.credentialType === "development" ? (
                        <DevelopmentCredentialView
                          credential={credential}
                          onDownloadEnv={downloadEnvFile}
                        />
                      ) : (
                        <>
                          // Username
                          <div>
                            <p className="text-xs uppercase tracking-wide text-zinc-500 mb-1">
                              Username
                            </p>

                            <div className="flex items-center justify-between rounded-lg bg-black/20 border border-white/10 px-3 py-2">
                              <div className="flex items-center gap-2 overflow-hidden">
                                <User size={15} className="text-white shrink-0" />

                                <span className="truncate text-white">
                                  {credential.general?.username}
                                </span>
                              </div>

                              <button
                                onClick={() =>
                                  copyToClipboard(
                                    credential.general?.username || "",
                                    `${access._id}-username`
                                  )
                                }
                                className="text-zinc-400 hover:text-white transition"
                              >
                                {copiedField === `${access._id}-username` ? (
                                  <Check size={16} className="text-green-400" />
                                ) : (
                                  <Copy size={16} />
                                )}
                              </button>
                            </div>
                          </div>

                          // Password
                          <div>
                            <p className="text-xs uppercase tracking-wide text-zinc-500 mb-1">
                              Password
                            </p>

                            <div className="flex items-center justify-between rounded-lg bg-black/20 border border-white/10 px-3 py-2 gap-3">
                              <span className="font-mono text-green-400 break-all flex-1">
                                {visiblePasswords[access._id]
                                  ? credential.general?.password
                                  : "•".repeat(
                                    credential.general?.password?.length || 8
                                  )}
                              </span>

                              <div className="flex items-center gap-3 shrink-0">
                                <button
                                  onClick={() =>
                                    setVisiblePasswords((prev) => ({
                                      ...prev,
                                      [access._id]: !prev[access._id],
                                    }))
                                  }
                                  className="text-zinc-400 hover:text-white transition"
                                >
                                  {visiblePasswords[access._id] ? (
                                    <EyeOff size={16} />
                                  ) : (
                                    <Eye size={16} />
                                  )}
                                </button>

                                <button
                                  onClick={() =>
                                    copyToClipboard(
                                      credential.general?.password || "",
                                      `${access._id}-password`
                                    )
                                  }
                                  className="text-zinc-400 hover:text-white transition"
                                >
                                  {copiedField === `${access._id}-password` ? (
                                    <Check size={16} className="text-green-400" />
                                  ) : (
                                    <Copy size={16} />
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>

                          // Website
                          {credential.general?.url && (
                            <div>
                              <p className="text-xs uppercase tracking-wide text-zinc-500 mb-1">
                                Website
                              </p>

                              <a
                                href={credential.general.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 text-blue-400 hover:underline break-all"
                              >
                                <Globe size={15} />
                                {credential.general.url}
                              </a>
                            </div>
                          )}
                        </>
                      )}

                      // Shared By
                      {access.grantedBy &&
                        typeof access.grantedBy === "object" && (
                          <div>
                            <p className="text-xs uppercase tracking-wide text-zinc-500 mb-1">
                              Shared By
                            </p>

                            <p className="text-zinc-300">
                              {access.grantedBy.name}
                            </p>
                          </div>
                        )}

                      // Shared Date
                      <div className="pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-zinc-500">
                        <Calendar size={14} />
                        Shared on{" "}
                        {new Date(access.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          */}
        </div>
      )}
    </section>
  );
}
