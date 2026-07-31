"use client";

import React, { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCcw,
} from "lucide-react";

import Modal from "@/components/Dashboard/Utils/Modal";
import Loading from "@/components/Dashboard/Utils/Loading";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";

import CreatePermission from "./CreatePermission";
import EditPermission from "./EditPermission";

import { usePermissionStore } from "@/context/PermissionContext";

export default function ListPermission() {
  const {
    permissions,
    totalPermissions,
    permissionLoading,
    getPermissions,
    deletePermission,
  } = usePermissionStore();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const [selectedPermissionId, setSelectedPermissionId] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [module, setModule] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [sortBy, setSortBy] = useState("module");
  const [order, setOrder] = useState("asc");

  const handleResetFilters = () => {
    setSearch("");
    setModule("");
    setPage(1);
    setLimit(10);
    setSortBy("module");
    setOrder("asc");
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPermissions();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, module, page, limit, sortBy, order]);

  const fetchPermissions = () => {
    getPermissions({
      search,
      module,
      page,
      limit,
      sortBy,
      order,
    });
  };

  const handleFilterChange = (setter: any, value: any) => {
    setter(value);
    setPage(1);
  };

  const totalPages = Math.ceil(totalPermissions / limit) || 1;

  return (
    <div className="overflow-hidden bg-[#0c0f14] text-white flex flex-col min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 px-6 pt-6">
        <div>
          <h2 className="text-3xl font-bold">
            Permissions
          </h2>

          <p className="text-zinc-400">
            Manage all permissions
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer"
        >
          <Plus size={18} />
          Add Permission
        </button>
      </div>

      {/* Filters */}
      <div className="px-6 py-4 border-b border-white/5 bg-[#0c0f14]">
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {/* Search */}
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs text-zinc-400 mb-1">
              Search
            </label>

            <input
              type="text"
              value={search}
              placeholder="Name, Code..."
              onChange={(e) =>
                handleFilterChange(setSearch, e.target.value)
              }
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 h-11 sm:h-10"
            />
          </div>

          {/* Module */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Module
            </label>

            <select
              value={module}
              onChange={(e) =>
                handleFilterChange(setModule, e.target.value)
              }
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="" className="bg-[#12151c]">
                All
              </option>

              <option value="client" className="bg-[#12151c]">
                Client
              </option>

              <option value="project" className="bg-[#12151c]">
                Project
              </option>

              <option value="task" className="bg-[#12151c]">
                Task
              </option>

              <option value="user" className="bg-[#12151c]">
                User
              </option>

              <option value="resource" className="bg-[#12151c]">
                Resource
              </option>

              <option value="booking" className="bg-[#12151c]">
                Booking
              </option>

              <option value="credential" className="bg-[#12151c]">
                Credential
              </option>
            </select>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Sort By
            </label>

            <select
              value={sortBy}
              onChange={(e) =>
                handleFilterChange(setSortBy, e.target.value)
              }
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="module" className="bg-[#12151c]">
                Module
              </option>

              <option value="name" className="bg-[#12151c]">
                Name
              </option>

              <option value="createdAt" className="bg-[#12151c]">
                Created Date
              </option>
            </select>
          </div>

          {/* Order */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Order
            </label>

            <select
              value={order}
              onChange={(e) =>
                handleFilterChange(setOrder, e.target.value)
              }
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="asc" className="bg-[#12151c]">
                Ascending
              </option>

              <option value="desc" className="bg-[#12151c]">
                Descending
              </option>
            </select>
          </div>

          {/* Limit */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Per Page
            </label>

            <select
              value={limit}
              onChange={(e) =>
                handleFilterChange(
                  setLimit,
                  Number(e.target.value)
                )
              }
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value={5} className="bg-[#12151c]">
                5
              </option>

              <option value={10} className="bg-[#12151c]">
                10
              </option>

              <option value={20} className="bg-[#12151c]">
                20
              </option>

              <option value={50} className="bg-[#12151c]">
                50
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

      {/* Table */}
      {permissionLoading && permissions.length === 0 ? (
        <div className="py-16 flex justify-center">
          <Loading />
        </div>
      ) : (
        <div className="p-6">
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-white/[0.02]">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 uppercase text-xs text-white">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Code</th>
                  <th className="px-6 py-4">Module</th>
                  <th className="px-6 py-4 text-center">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {permissions.map((permission) => (
                  <tr
                    key={permission._id}
                    className="hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-4 font-medium text-white">
                      {permission.name}
                    </td>

                    <td className="px-6 py-4">
                      {permission.code}
                    </td>

                    <td className="px-6 py-4 capitalize">
                      {permission.module}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedPermissionId(permission._id);
                            setIsEditOpen(true);
                          }}
                          className="rounded-md border border-amber-500 px-3 py-1 text-amber-400 hover:bg-amber-500 hover:text-white"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => {
                            setSelectedPermissionId(permission._id);
                            setIsDeleteOpen(true);
                          }}
                          className="rounded-md border border-red-500 px-3 py-1 text-red-400 hover:bg-red-500 hover:text-white"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {permissions.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-8 text-center text-zinc-500"
                    >
                      No permissions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPermissions > 0 && (
            <div className="flex justify-between items-center mt-6">
              <span className="text-sm text-zinc-400">
                Showing {(page - 1) * limit + 1} -{" "}
                {Math.min(page * limit, totalPermissions)} of{" "}
                {totalPermissions}
              </span>

              <div className="flex gap-3 items-center">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-2 rounded-xl border border-white/10 disabled:opacity-50"
                >
                  <ChevronLeft size={16} />
                </button>

                <span className="text-sm">
                  {page} / {totalPages}
                </span>

                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-2 rounded-xl border border-white/10 disabled:opacity-50"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Create Permission"
      >
        <CreatePermission
          onClose={() => {
            setIsCreateOpen(false);
            fetchPermissions();
          }}
        />
      </Modal>

      {/* Edit */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Permission"
      >
        {selectedPermissionId && (
          <EditPermission
            permissionId={selectedPermissionId}
            onClose={() => {
              setIsEditOpen(false);
              fetchPermissions();
            }}
          />
        )}
      </Modal>

      {/* Delete */}
      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Delete Permission"
        message="Are you sure you want to delete this permission?"
        confirmText="Delete Permission"
        onConfirm={async () => {
          if (!selectedPermissionId) return;

          await deletePermission(selectedPermissionId);

          setIsDeleteOpen(false);

          fetchPermissions();
        }}
      />
    </div>
  );
}