"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useCredentialStore } from "@/context/CredentialContext";
import { useCredentialAccessStore } from "@/context/CredentialAccessContext";
import { useUserStore } from "@/context/UserContext";
import Loading from "@/components/Dashboard/Utils/Loading";
import SearchableUserSelect from "@/components/Dashboard/Task/SearchableUserSelect";
import DevelopmentCredentialView from "./DevelopmentCredentialView";
import {
  KeyRound,
  Users,
  Globe,
  User,
  ShieldCheck,
  Trash2,
  Ban,
  Plus,
  Edit,
  RotateCcw,
} from "lucide-react";

export default function CredentialDetails({
  credentialId,
}: {
  credentialId: string;
}) {
  const {
    currentCredential,
    getCredential,
    downloadEnvFile,
    credentialLoading,
  } = useCredentialStore();

  const {
    credentialAccesses,
    getCredentialAccesses,
    createCredentialAccess,
    revokeCredentialAccess,
    deleteCredentialAccess,
    credentialAccessLoading,
  } = useCredentialAccessStore();

  const { getUsersForSelect } = useUserStore();

  const [selectedUser, setSelectedUser] = useState("");

  useEffect(() => {
    Promise.all([
      getCredential(credentialId),
      getCredentialAccesses(),
      getUsersForSelect(),
    ]);
  }, [credentialId]);

  if (credentialLoading || !currentCredential) {
    return (
      <div className="flex justify-center py-20">
        <Loading />
      </div>
    );
  }

  const accesses = credentialAccesses.filter((item) => {
    if (!item.credential) return false;
    return typeof item.credential === "object"
      ? item.credential._id === credentialId
      : item.credential === credentialId;
  });

  const handleGrantAccess = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedUser) return;

    await createCredentialAccess(credentialId, selectedUser);

    setSelectedUser("");

    getCredentialAccesses();
  };

  return (
    <div className="space-y-6">

      {/* Credential Details */}

      <div className="bg-[#12151c] rounded-2xl border border-white/5 p-6">

        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <KeyRound className="text-indigo-400" />
            <h1 className="text-2xl font-bold text-white">
              {currentCredential.name}
            </h1>
            <span
              className={`text-xs uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${currentCredential.credentialType === "development"
                  ? "border-indigo-500/40 bg-indigo-500/10 text-indigo-300"
                  : "border-white/10 bg-white/5 text-zinc-400"
                }`}
            >
              {currentCredential.credentialType || "general"}
            </span>
            {currentCredential.scope === "company" ? (
              <span className="text-xs uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 text-emerald-300">
                Company
              </span>
            ) : currentCredential.project &&
              typeof currentCredential.project === "object" ? (
              <span className="text-xs px-2.5 py-0.5 rounded-full border border-white/10 bg-white/5 text-zinc-300">
                Project: {currentCredential.project.name}
              </span>
            ) : null}
          </div>

          <Link
            href={`/dashboard/credential/${credentialId}/edit`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-xl text-sm font-medium text-white transition"
          >
            <Edit size={15} className="text-amber-400" />
            <span>Edit</span>
          </Link>
        </div>

        <div className="space-y-4 text-sm">
          {currentCredential.description && (
            <p className="text-zinc-400">
              {currentCredential.description}
            </p>
          )}

          {currentCredential.credentialType === "development" ? (
            <DevelopmentCredentialView
              credential={currentCredential}
              onDownloadEnv={downloadEnvFile}
            />
          ) : (
            <>
              <div className="flex items-center gap-2 text-zinc-300">
                <User size={16} />
                Username :
                <span className="font-medium text-white">
                  {currentCredential.general?.username || "N/A"}
                </span>
              </div>

              {currentCredential.general?.url && (
                <div className="flex items-center gap-2 text-zinc-300">
                  <Globe size={16} />
                  <a
                    href={currentCredential.general.url}
                    target="_blank"
                    className="text-blue-400 hover:underline"
                  >
                    {currentCredential.general.url}
                  </a>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Access List */}

      <div className="bg-[#12151c] rounded-2xl border border-white/5 p-6">

        <div className="flex items-center gap-2 mb-6">
          <Users size={20} />
          <h2 className="text-xl font-semibold text-white">
            Credential Access
          </h2>

          <span className="bg-white/10 px-2 py-1 rounded-full text-xs">
            {accesses.length}
          </span>
        </div>

        {/* Grant Access */}

        <form
          onSubmit={handleGrantAccess}
          className="flex items-center gap-3 mb-8"
        >
          <div className="flex-1">
            <SearchableUserSelect
              value={selectedUser}
              onChange={(userId) => setSelectedUser(userId)}
              className="py-3 text-sm h-[46px]"
              placeholder="Search users..."
              dropdownDirection="up"
            />
          </div>

          <button
            type="submit"
            disabled={!selectedUser}
            className="bg-white text-black rounded-xl px-5 flex items-center gap-2 font-semibold text-sm h-[46px] hover:bg-white/90 transition disabled:opacity-50 cursor-pointer shrink-0"
          >
            <Plus size={18} />
            Grant
          </button>
        </form>

        {/* Access List */}

        <div className="space-y-4">

          {accesses.length === 0 ? (
            <div className="text-center text-zinc-500 py-10">
              No users have access.
            </div>
          ) : (
            accesses.map((access) => (
              <div
                key={access._id}
                className="border border-white/5 rounded-xl p-4 flex justify-between items-center"
              >
                <div>

                  <div className="flex items-center gap-2 text-white font-semibold">
                    <User size={16} />

                    {access.user && typeof access.user === "object"
                      ? access.user.name
                      : ""}
                  </div>

                  {access.user && typeof access.user === "object" && (
                    <p className="text-sm text-zinc-500">
                      {access.user.email}
                    </p>
                  )}

                  <div className="flex items-center gap-2 mt-2">

                    {access.isRevoked ? (
                      <span className="text-red-400 text-xs bg-red-500/10 px-2 py-1 rounded-full">
                        Revoked
                      </span>
                    ) : (
                      <span className="text-green-400 text-xs bg-green-500/10 px-2 py-1 rounded-full">
                        Active
                      </span>
                    )}

                  </div>

                </div>

                <div className="flex gap-3">

                  {access.isRevoked ? (
                    <button
                      onClick={async () => {
                        await revokeCredentialAccess(access._id, false);
                        getCredentialAccesses();
                      }}
                      className="text-emerald-400 hover:text-emerald-300 cursor-pointer"
                      title="Restore access"
                    >
                      <RotateCcw size={18} />
                    </button>
                  ) : (
                    <button
                      onClick={async () => {
                        await revokeCredentialAccess(access._id, true);
                        getCredentialAccesses();
                      }}
                      className="text-yellow-400 hover:text-yellow-300 cursor-pointer"
                      title="Revoke access"
                    >
                      <Ban size={18} />
                    </button>
                  )}

                  <button
                    onClick={async () => {
                      if (confirm("Delete this access?")) {
                        await deleteCredentialAccess(access._id);
                        getCredentialAccesses();
                      }
                    }}
                    className="text-red-400 hover:text-red-300"
                  >
                    <Trash2 size={18} />
                  </button>

                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}