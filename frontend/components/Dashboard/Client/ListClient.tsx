"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useClientStore } from "@/context/ClientContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import Loading from "@/components/Dashboard/Utils/Loading";
import CreateClient from "@/components/Dashboard/Client/CreateClient";
import EditClient from "@/components/Dashboard/Client/EditClient";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";

export default function ListClient() {
  const router = useRouter();
  const { clients, getClients, clientLoading, deleteClient } = useClientStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    getClients();
  }, []);

  return (
    <section className="min-h-screen overflow-hidden bg-[#0c0f14] text-white">
      {/* HEADER */}
      <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 px-4 py-5 sm:px-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Clients</h2>
          <p className="text-sm sm:text-base text-zinc-400">Manage your clients</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer"
        >
          Add New Client
        </button>
      </div>

      {/* Loading */}
      {clientLoading && clients.length === 0 ? (
        <Loading />
      ) : (
        <div className="p-6">
          <div className="overflow-x-auto border border-white/10 rounded-xl bg-white/[0.02]">
            <table className="w-full text-left text-sm text-zinc-400">
              <thead className="bg-white/5 text-white uppercase text-xs">
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl">Client Name</th>
                  <th className="px-6 py-4">Contact Person</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4 rounded-tr-xl text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {clients.map((client) => (
                  <tr key={client._id} className="hover:bg-white/[0.02] transition">
                    <td className="px-6 py-4 font-medium text-white">{client.name}</td>
                    <td className="px-6 py-4">{client.contactPerson?.name || "N/A"}</td>
                    <td className="px-6 py-4">{client.email}</td>
                    <td className="px-6 py-4">{client.phone || "N/A"}</td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => router.push(`/dashboard/client/${client._id}`)}
                          className="rounded-md border border-blue-500 px-3 py-1 text-sm font-medium text-blue-400 transition hover:bg-blue-500 hover:text-white cursor-pointer"
                        >
                          View
                        </button>

                        <button
                          onClick={() => {
                            setSelectedClientId(client._id);
                            setIsEditModalOpen(true);
                          }}
                          className="rounded-md border border-amber-500 px-3 py-1 text-sm font-medium text-amber-400 transition hover:bg-amber-500 hover:text-white cursor-pointer"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => {
                            setSelectedClientId(client._id);
                            setIsDeleteModalOpen(true);
                          }}
                          className="rounded-md border border-red-500 px-3 py-1 text-sm font-medium text-red-400 transition hover:bg-red-500 hover:text-white cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {clients.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">
                      No clients found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Client">
        <CreateClient onClose={() => setIsModalOpen(false)} />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Client">
        {selectedClientId && <EditClient clientId={selectedClientId} onClose={() => setIsEditModalOpen(false)} />}
      </Modal>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => {
          if (selectedClientId) {
            deleteClient(selectedClientId);
          }
        }}
        title="Delete Client"
        message="Are you sure you want to delete this client? This action cannot be undone."
        confirmText="Delete Client"
      />
    </section>
  );
}
