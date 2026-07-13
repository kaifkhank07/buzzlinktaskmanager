"use client";

import React, { useEffect, useState } from "react";
import { useCredentialStore } from "@/context/CredentialContext";
import { useCredentialAccessStore } from "@/context/CredentialAccessContext";
import { useUserStore } from "@/context/UserContext";
import Loading from "@/components/Dashboard/Utils/Loading";
import {
  KeyRound,
  Users,
  Globe,
  User,
  ShieldCheck,
  Trash2,
  Ban,
  Plus,
} from "lucide-react";

export default function CredentialDetails({
  credentialId,
}: {
  credentialId: string;
}) {
  const {
    currentCredential,
    getCredential,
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

  const { users, getUsers } = useUserStore();

  const [selectedUser, setSelectedUser] = useState("");

  useEffect(() => {
    Promise.all([
      getCredential(credentialId),
      getCredentialAccesses(),
      getUsers(),
    ]);
  }, [credentialId]);

  if (credentialLoading || !currentCredential) {
    return (
      <div className="flex justify-center py-20">
        <Loading />
      </div>
    );
  }

  const accesses = credentialAccesses.filter(
    (item) =>
      typeof item.credential === "object" &&
      item.credential._id === credentialId
  );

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

        <div className="flex items-center gap-3 mb-5">
          <KeyRound className="text-indigo-400" />
          <h1 className="text-2xl font-bold text-white">
            {currentCredential.name}
          </h1>
        </div>

        <div className="space-y-3 text-sm">

          <div className="flex items-center gap-2 text-zinc-300">
            <User size={16} />
            Username :
            <span className="font-medium text-white">
              {currentCredential.username}
            </span>
          </div>

          {currentCredential.url && (
            <div className="flex items-center gap-2 text-zinc-300">
              <Globe size={16} />
              <a
                href={currentCredential.url}
                target="_blank"
                className="text-blue-400 hover:underline"
              >
                {currentCredential.url}
              </a>
            </div>
          )}

          {currentCredential.description && (
            <p className="text-zinc-400">
              {currentCredential.description}
            </p>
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
          className="flex gap-3 mb-8"
        >
          <select
            value={selectedUser}
            onChange={(e) => setSelectedUser(e.target.value)}
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white"
          >
            <option value="">Select User</option>

            {users.map((user) => (
              <option key={user._id} value={user._id}>
                {user.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={!selectedUser}
            className="bg-white text-black rounded-xl px-5 flex items-center gap-2"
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

                    {typeof access.user === "object"
                      ? access.user.name
                      : ""}
                  </div>

                  {typeof access.user === "object" && (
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

                  {!access.isRevoked && (
                    <button
                      onClick={async () => {
                        await revokeCredentialAccess(access._id);
                        getCredentialAccesses();
                      }}
                      className="text-yellow-400 hover:text-yellow-300"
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