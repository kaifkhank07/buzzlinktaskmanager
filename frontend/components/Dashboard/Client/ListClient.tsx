"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useClientStore } from "@/context/ClientContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import Loading from "@/components/Dashboard/Utils/Loading";
import CreateClient from "@/components/Dashboard/Client/CreateClient";
import EditClient from "@/components/Dashboard/Client/EditClient";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";
import { ChevronLeft, ChevronRight, Plus, RefreshCcw } from "lucide-react";

export default function ListClient() {
  const router = useRouter();
  const { clients, getClients, clientLoading, deleteClient, totalClients } = useClientStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Pagination & Filtering State
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");

  const handleResetFilters = () => {
    setSearch("");
    setPage(1);
    setLimit(10);
    setSortBy("createdAt");
    setOrder("desc");
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchFilteredClients();
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, page, limit, sortBy, order]);

  const fetchFilteredClients = () => {
    getClients({
      search,
      page,
      limit,
      sortBy,
      order,
    });
  };

  const handleFilterChange = (setter: Function, value: any) => {
    setter(value);
    setPage(1); // Reset page on filter changes
  };

  const totalPages = Math.ceil(totalClients / limit) || 1;

  return (
    <div className="overflow-hidden bg-[#0c0f14] text-white flex flex-col min-h-screen">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 px-4 sm:px-6 pt-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Clients</h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-1">Manage all your clients</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer"
        >
          <Plus size={18} />
          <span>Add Client</span>
        </button>
      </div>

      {/* FILTERS */}
      <div className="px-4 sm:px-6 py-4 border-b border-white/5 bg-[#0c0f14] shrink-0">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search */}
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs text-zinc-400 mb-1">
              Search
            </label>
            <input
              type="text"
              placeholder="Search by name, email, ID..."
              value={search}
              onChange={(e) => handleFilterChange(setSearch, e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 h-11 sm:h-10"
            />
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => handleFilterChange(setSortBy, e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="createdAt" className="bg-[#12151c]">Created Date</option>
              <option value="name" className="bg-[#12151c]">Name</option>
              <option value="email" className="bg-[#12151c]">Email</option>
            </select>
          </div>

          {/* Order */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Order
            </label>
            <select
              value={order}
              onChange={(e) => handleFilterChange(setOrder, e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="desc" className="bg-[#12151c]">Descending</option>
              <option value="asc" className="bg-[#12151c]">Ascending</option>
            </select>
          </div>

          {/* Limit / Page Size */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Clients Per Page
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
      {clientLoading && clients.length === 0 ? (
        <div className="py-12 flex justify-center">
          <Loading />
        </div>
      ) : (
        <div className="p-4 sm:p-6">
          <div className="overflow-x-auto scrollbar-hide border border-white/10 rounded-xl bg-white/[0.02]">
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
                    <td className="px-6 py-4 font-medium text-white whitespace-nowrap">{client.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{client.contactPerson?.name || "N/A"}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{client.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{client.phone || "N/A"}</td>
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

          {/* PAGINATION CONTROLS */}
          {totalClients > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-2">
              <span className="text-sm text-zinc-400">
                Showing {Math.min((page - 1) * limit + 1, totalClients)} - {Math.min(page * limit, totalClients)} of {totalClients} clients
              </span>
              
              <div className="flex items-center gap-3">
                <button
                  disabled={page === 1 || clientLoading}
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
                  disabled={page === totalPages || clientLoading}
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
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Client">
        <CreateClient
          onClose={() => {
            setIsModalOpen(false);
            fetchFilteredClients();
          }}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Client">
        {selectedClientId && (
          <EditClient
            clientId={selectedClientId}
            onClose={() => {
              setIsEditModalOpen(false);
              fetchFilteredClients();
            }}
          />
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={async () => {
          if (selectedClientId) {
            await deleteClient(selectedClientId);
            setIsDeleteModalOpen(false);
            fetchFilteredClients();
          }
        }}
        title="Delete Client"
        message="Are you sure you want to delete this client? This action cannot be undone."
        confirmText="Delete Client"
      />
    </div>
  );
}
