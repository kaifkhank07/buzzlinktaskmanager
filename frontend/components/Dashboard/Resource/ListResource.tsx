"use client";

import React, { useEffect, useState } from "react";
import { useResourceStore } from "@/context/ResourceContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import Loading from "@/components/Dashboard/Utils/Loading";
import CreateResource from "./CreateResource";
import EditResource from "./EditResource";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";
import { Plus, Search, Edit, Trash2 } from "lucide-react";

export default function ListResource() {
  const { resources, getResources, resourceLoading, deleteResource, totalResources } = useResourceStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [page, setPage] = useState(1);
  const limit = 10;

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on new search
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch resources
  useEffect(() => {
    getResources({ page, limit, search: debouncedSearch });
  }, [page, debouncedSearch]);

  const handleDelete = async () => {
    if (selectedResourceId) {
      await deleteResource(selectedResourceId);
      setIsDeleteModalOpen(false);
      setSelectedResourceId(null);
      getResources({ page, limit, search: debouncedSearch });
    }
  };

  const typeColors: Record<string, string> = {
    camera: "bg-blue-500/10 text-blue-400",
    studio: "bg-purple-500/10 text-purple-400",
    audio: "bg-pink-500/10 text-pink-400",
    lighting: "bg-amber-500/10 text-amber-400",
    other: "bg-zinc-500/10 text-zinc-400",
  };

  const totalPages = Math.ceil(totalResources / limit);

  return (
    <section className="min-h-screen bg-[#0c0f14] text-white p-4 sm:p-6 lg:p-8">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Resources</h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-1">Manage physical resources like cameras and studios.</p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 bg-white text-black px-4 py-2.5 rounded-xl font-semibold hover:bg-white/90 transition cursor-pointer"
        >
          <Plus size={18} />
          <span>Add Resource</span>
        </button>
      </div>

      {/* TOP CONTROLS */}
      <div className="bg-[#12151c] border border-white/5 p-4 rounded-2xl mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={18} />
            <input
              type="text"
              placeholder="Search resources..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20"
            />
          </div>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-[#12151c] border border-white/5 rounded-2xl overflow-hidden">
        {resourceLoading && resources.length === 0 ? (
          <div className="py-20 flex justify-center"><Loading /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 text-white/60 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {resources.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-10 text-center text-zinc-500">
                      No resources found. Try adding some!
                    </td>
                  </tr>
                ) : (
                  resources.map((resource) => (
                    <tr key={resource._id} className="hover:bg-white/[0.02] transition">
                      <td className="px-6 py-4 font-medium text-white">
                        {resource.name}
                        {resource.description && (
                          <div className="text-xs text-zinc-500 mt-1 truncate max-w-xs">{resource.description}</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize ${typeColors[resource.type || "other"] || typeColors.other}`}>
                          {resource.type || "Other"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-medium ${resource.isActive ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>
                          {resource.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedResourceId(resource._id);
                              setIsEditModalOpen(true);
                            }}
                            className="rounded-md border border-amber-500 px-3 py-1 text-sm font-medium text-amber-400 transition hover:bg-amber-500 hover:text-white cursor-pointer"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => {
                              setSelectedResourceId(resource._id);
                              setIsDeleteModalOpen(true);
                            }}
                            className="rounded-md border border-red-500 px-3 py-1 text-sm font-medium text-red-400 transition hover:bg-red-500 hover:text-white cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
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
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 border border-white/10 rounded-xl bg-[#12151c] text-white disabled:opacity-50 transition hover:bg-white/5"
          >
            Previous
          </button>
          <span className="text-sm text-zinc-400">Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 border border-white/10 rounded-xl bg-[#12151c] text-white disabled:opacity-50 transition hover:bg-white/5"
          >
            Next
          </button>
        </div>
      )}

      {/* MODALS */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Create New Resource">
        <CreateResource onClose={() => setIsCreateModalOpen(false)} />
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Resource">
        {selectedResourceId && (
          <EditResource resourceId={selectedResourceId} onClose={() => setIsEditModalOpen(false)} />
        )}
      </Modal>

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Resource"
        message="Are you sure you want to delete this resource? It cannot be undone."
      />
    </section>
  );
}
