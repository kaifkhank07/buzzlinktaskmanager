"use client";

import React, { useEffect, useState } from "react";
import { useResourceStore } from "@/context/ResourceContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import Loading from "@/components/Dashboard/Utils/Loading";
import CreateResource from "./CreateResource";
import EditResource from "./EditResource";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";
import { Plus, ChevronLeft, ChevronRight, RefreshCcw } from "lucide-react";

export default function ListResource() {
  const { resources, getResources, resourceLoading, deleteResource, totalResources } = useResourceStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);

  // Pagination & Filtering State
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const handleResetFilters = () => {
    setSearch("");
    setPage(1);
    setLimit(10);
  };

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on new search
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch resources
  useEffect(() => {
    getResources({ page, limit, search: debouncedSearch });
  }, [page, limit, debouncedSearch]);

  const handleFilterChange = (setter: Function, value: any) => {
    setter(value);
    setPage(1); // Reset page on filter changes
  };

  const handleDelete = async () => {
    if (selectedResourceId) {
      await deleteResource(selectedResourceId);
      setIsDeleteModalOpen(false);
      setSelectedResourceId(null);
      getResources({ page, limit, search: debouncedSearch });
    }
  };

  const typeColors: Record<string, string> = {
    camera: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    studio: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    audio: "bg-pink-500/10 text-pink-400 border-pink-500/20",
    lighting: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    other: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  };

  const totalPages = Math.ceil(totalResources / limit) || 1;

  return (
    <div className="overflow-hidden bg-[#0c0f14] text-white flex flex-col min-h-screen">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 px-6 pt-6">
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

      {/* FILTERS */}
      <div className="px-4 sm:px-6 py-4 border-b border-white/5 bg-[#0c0f14] shrink-0">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div className="col-span-2 lg:col-span-2">
            <label className="block text-xs text-zinc-400 mb-1">
              Search
            </label>
            <input
              type="text"
              placeholder="Search resources by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 h-11 sm:h-10"
            />
          </div>

          {/* Limit / Page Size */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Resources Per Page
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
      {resourceLoading && resources.length === 0 ? (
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
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 rounded-tr-xl text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {resources.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-zinc-500">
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
                        <span className={`px-2.5 py-1 rounded border text-xs capitalize ${typeColors[resource.type || "other"] || typeColors.other}`}>
                          {resource.type || "Other"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded text-xs ${resource.isActive ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>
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

          {/* PAGINATION CONTROLS */}
          {totalResources > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-2">
              <span className="text-sm text-zinc-400">
                Showing {Math.min((page - 1) * limit + 1, totalResources)} - {Math.min(page * limit, totalResources)} of {totalResources} resources
              </span>
              
              <div className="flex items-center gap-3">
                <button
                  disabled={page === 1 || resourceLoading}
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
                  disabled={page === totalPages || resourceLoading}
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

      {/* MODALS */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Resource"
      >
        <CreateResource
          onClose={() => {
            setIsCreateModalOpen(false);
            getResources({ page, limit, search: debouncedSearch });
          }}
        />
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Resource"
      >
        {selectedResourceId && (
          <EditResource
            resourceId={selectedResourceId}
            onClose={() => {
              setIsEditModalOpen(false);
              getResources({ page, limit, search: debouncedSearch });
            }}
          />
        )}
      </Modal>

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Resource"
        message="Are you sure you want to delete this resource? It cannot be undone."
      />
    </div>
  );
}
