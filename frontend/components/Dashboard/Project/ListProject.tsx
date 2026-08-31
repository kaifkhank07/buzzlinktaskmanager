"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useProjectStore } from "@/context/ProjectContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import Loading from "@/components/Dashboard/Utils/Loading";
import CreateProject from "@/components/Dashboard/Project/CreateProject";
import EditProject from "@/components/Dashboard/Project/EditProject";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";
import { ChevronLeft, ChevronRight, Plus, RefreshCcw } from "lucide-react";

export default function ListProject() {
  const router = useRouter();
  const { projects, getProjects, projectLoading, deleteProject, totalProjects } = useProjectStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Pagination & Filtering State
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const handleResetFilters = () => {
    setSearch("");
    setStatus("");
    setType("");
    setPage(1);
    setLimit(10);
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchFilteredProjects();
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, status, type, page, limit]);

  const fetchFilteredProjects = () => {
    getProjects({
      search,
      status,
      type,
      page,
      limit,
    });
  };

  const handleFilterChange = (setter: Function, value: any) => {
    setter(value);
    setPage(1); // Reset page on filter changes
  };

  const totalPages = Math.ceil(totalProjects / limit) || 1;

  const projectTypes = [
    { id: "video", label: "Video" },
    { id: "graphics", label: "Graphics" },
    { id: "social", label: "Social" },
    { id: "web", label: "Web" },
    { id: "podcast", label: "Podcast" },
    { id: "erp", label: "ERP" },
    { id: "other", label: "Other" },
  ];

  return (
    <div className="overflow-hidden bg-[#0c0f14] text-white flex flex-col min-h-screen">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 px-4 sm:px-6 pt-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Projects</h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-1">Manage all your projects</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer"
        >
          <Plus size={18} />
          <span>Add Project</span>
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
              placeholder="Search by name..."
              value={search}
              onChange={(e) => handleFilterChange(setSearch, e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 h-11 sm:h-10"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => handleFilterChange(setStatus, e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="" className="bg-[#12151c]">All Statuses</option>
              <option value="active" className="bg-[#12151c]">Active</option>
              <option value="on-hold" className="bg-[#12151c]">On Hold</option>
              <option value="completed" className="bg-[#12151c]">Completed</option>
            </select>
          </div>

          {/* Type */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => handleFilterChange(setType, e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="" className="bg-[#12151c]">All Types</option>
              {projectTypes.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#12151c]">{t.label}</option>
              ))}
            </select>
          </div>

          {/* Limit / Page Size */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Projects Per Page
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
      {projectLoading && projects.length === 0 ? (
        <div className="py-12 flex justify-center">
          <Loading />
        </div>
      ) : (
        <div className="p-4 sm:p-6">
          <div className="overflow-x-auto scrollbar-hide border border-white/10 rounded-xl bg-white/[0.02]">
            <table className="w-full text-left text-sm text-zinc-400">
              <thead className="bg-white/5 text-white uppercase text-xs">
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl">Project Name</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Client</th>
                  <th className="px-6 py-4 rounded-tr-xl text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {projects.map((project) => (
                  <tr key={project._id} className="hover:bg-white/[0.02] transition">
                    <td className="px-6 py-4 font-medium text-white whitespace-nowrap">{project.name}</td>
                    <td className="px-6 py-4 capitalize whitespace-nowrap">{project.type}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs capitalize ${
                        project.status === "active" ? "bg-green-500/10 text-green-500" :
                        project.status === "on-hold" ? "bg-amber-500/10 text-amber-500" :
                        "bg-blue-500/10 text-blue-500"
                      }`}>
                        {project.status.replace("-", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {typeof project.client === "object" && project.client ? project.client.name : "N/A"}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => router.push(`/dashboard/project/${project._id}`)}
                          className="rounded-md border border-blue-500 px-3 py-1 text-sm font-medium text-blue-400 transition hover:bg-blue-500 hover:text-white cursor-pointer"
                        >
                          View
                        </button>

                        <button
                          onClick={() => {
                            setSelectedProjectId(project._id);
                            setIsEditModalOpen(true);
                          }}
                          className="rounded-md border border-amber-500 px-3 py-1 text-sm font-medium text-amber-400 transition hover:bg-amber-500 hover:text-white cursor-pointer"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => {
                            setSelectedProjectId(project._id);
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
                {projects.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">
                      No projects found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION CONTROLS */}
          {totalProjects > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-2">
              <span className="text-sm text-zinc-400">
                Showing {Math.min((page - 1) * limit + 1, totalProjects)} - {Math.min(page * limit, totalProjects)} of {totalProjects} projects
              </span>
              
              <div className="flex items-center gap-3">
                <button
                  disabled={page === 1 || projectLoading}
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
                  disabled={page === totalPages || projectLoading}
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
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Project">
        <CreateProject
          onClose={() => {
            setIsModalOpen(false);
            fetchFilteredProjects();
          }}
        />
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Project">
        {selectedProjectId && (
          <EditProject
            projectId={selectedProjectId}
            onClose={() => {
              setIsEditModalOpen(false);
              fetchFilteredProjects();
            }}
          />
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={async () => {
          if (selectedProjectId) {
            await deleteProject(selectedProjectId);
            setIsDeleteModalOpen(false);
            fetchFilteredProjects();
          }
        }}
        title="Delete Project"
        message="Are you sure you want to delete this project? This action cannot be undone."
        confirmText="Delete Project"
      />
    </div>
  );
}
