"use client";

import React, { useEffect, useState } from "react";
import { useTaskStore } from "@/context/TaskContext";
import { useProjectStore } from "@/context/ProjectContext";
import { useUserStore } from "@/context/UserContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import Loading from "@/components/Dashboard/Utils/Loading";
import EditTask from "./EditTask";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";
import TaskDialog from "./TaskDialog";
import TaskDetailModal from "./TaskDetailModal";
import { Task } from "@/context/TaskContext";
import { Eye, Edit, Trash2, RefreshCcw, MessageSquare, ChevronLeft, ChevronRight } from "lucide-react";
import SearchableUserSelect from "./SearchableUserSelect";
import SearchableProjectSelect from "./SearchableProjectSelect";

interface ListTaskProps {
  refreshKey?: number;
}

export default function ListTask({ refreshKey }: ListTaskProps) {
  const { tasks, getTasks, taskLoading, deleteTask, setTaskFilters, totalTasks } = useTaskStore();
  const { projects, getProjects, getProjectsForSelect } = useProjectStore();
  const { users, getUsers, getUsersForSelect } = useUserStore();

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedDetailTask, setSelectedDetailTask] = useState<Task | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"status" | "comments" | null>(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const totalPages = Math.ceil(totalTasks / limit);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("");

  const handleResetFilters = () => {
    setSearch("");
    setSelectedProject("");
    setSelectedUser("");
    setSelectedPriority("");
    setPage(1);
  };

  useEffect(() => {
    if (projects.length === 0) getProjects();
    if (users.length === 0) getUsers();
    getProjectsForSelect();
    getUsersForSelect();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, selectedProject, selectedPriority, selectedUser]);

  useEffect(() => {
    // Delay fetching slightly to allow typing if searching
    const timeout = setTimeout(() => {
      fetchFilteredTasks();
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, selectedProject, selectedPriority, selectedUser, page, limit, refreshKey]);

  const fetchFilteredTasks = () => {
    getTasks({
      search,
      project: selectedProject,
      priority: selectedPriority,
      assignedTo: selectedUser,
      page,
      limit,
    });
  };

  useEffect(() => {
    setTaskFilters({
      search,
      project: selectedProject,
      priority: selectedPriority,
      assignedTo: selectedUser,
    });
  }, [search, selectedProject, selectedPriority, selectedUser, setTaskFilters]);

  const filteredTasks = tasks;

  const priorityColors = {
    low: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    medium: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    high: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    urgent: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  const statusColors = {
    "to-do": "bg-zinc-500/10 text-zinc-400",
    "in-progress": "bg-blue-500/10 text-blue-500",
    "review": "bg-amber-500/10 text-amber-500",
    "completed": "bg-green-500/10 text-green-500",
  };

  return (
    <div className="overflow-hidden bg-[#0c0f14] text-white flex flex-col">
      {/* FILTERS */}
      <div className="px-4 sm:px-6 py-4 border-b border-white/5 bg-[#0c0f14] shrink-0">
        {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"> */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search */}
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-xs text-zinc-400 mb-1">
              Search
            </label>
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 h-11 sm:h-10"
            />
          </div>

          {/* Project */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Project
            </label>
            <SearchableProjectSelect
              value={selectedProject}
              onChange={setSelectedProject}
              className="py-2.5 sm:py-2 text-sm h-11 sm:h-10"
              placeholder="All Projects"
            />
          </div>

          {/* Assigned User */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Assigned User
            </label>
            <SearchableUserSelect
              value={selectedUser}
              onChange={setSelectedUser}
              className="py-2.5 sm:py-2 text-sm h-11 sm:h-10"
              placeholder="All Users"
            />
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Priority
            </label>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="" className="bg-[#12151c]">All Priorities</option>
              <option value="low" className="bg-[#12151c]">Low</option>
              <option value="medium" className="bg-[#12151c]">Medium</option>
              <option value="high" className="bg-[#12151c]">High</option>
              <option value="urgent" className="bg-[#12151c]">Urgent</option>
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
      {taskLoading && tasks.length === 0 ? (
        <div className="p-12 text-center">
          <Loading />
        </div>
      ) : (
        <div className="p-4 sm:p-6">
          <div className="overflow-x-auto scrollbar-hide border border-white/10 rounded-xl bg-white/[0.02]">
            <table className="w-full text-left text-sm text-zinc-400">
              <thead className="bg-white/5 text-white uppercase text-xs">
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl">Task Name</th>
                  <th className="px-6 py-4">Project</th>
                  <th className="px-6 py-4">Assigned To</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Due Date</th>
                  <th className="px-6 py-4 rounded-tr-xl text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredTasks.map((task) => (
                  <tr key={task._id} className="hover:bg-white/[0.02] transition">
                    <td
                      className="px-6 py-4 font-medium text-white cursor-pointer hover:text-cyan-400 transition"
                      onClick={() => {
                        setSelectedDetailTask(task);
                        setIsDetailModalOpen(true);
                      }}
                    >
                      {task.name}
                    </td>
                    <td className="px-6 py-4 text-zinc-300">
                      {typeof task.project === "object" && task.project ? task.project.name : "N/A"}
                    </td>
                    <td className="px-6 py-4 text-zinc-300 whitespace-nowrap">
                      {typeof task.assignedTo === "object" && task.assignedTo ? task.assignedTo.name : "Unassigned"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded text-xs capitalize ${priorityColors[task.priority]}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded text-xs capitalize ${statusColors[task.status]}`}>
                        {task.status.replace("-", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "N/A"}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            setSelectedDetailTask(task);
                            setIsDetailModalOpen(true);
                          }}
                          className="p-1.5 text-cyan-400 hover:bg-cyan-500/10 rounded-md transition cursor-pointer relative after:absolute after:-inset-2 sm:after:hidden"
                          title="Details"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          onClick={() => {
                            setSelectedTaskId(task._id);
                            setIsEditModalOpen(true);
                          }}
                          className="p-1.5 text-amber-400 hover:bg-amber-500/10 rounded-md transition cursor-pointer relative after:absolute after:-inset-2 sm:after:hidden"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          onClick={() => {
                            setSelectedTaskId(task._id);
                            setIsDeleteModalOpen(true);
                          }}
                          className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-md transition cursor-pointer relative after:absolute after:-inset-2 sm:after:hidden"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>

                        <button
                          onClick={() => {
                            setSelectedTaskId(task._id);
                            setModalType("status");
                          }}
                          className="p-1.5 text-amber-400 hover:bg-amber-500/10 rounded-md transition cursor-pointer relative after:absolute after:-inset-2 sm:after:hidden"
                          title="Status"
                        >
                          <RefreshCcw size={16} />
                        </button>

                        <button
                          onClick={() => {
                            setSelectedTaskId(task._id);
                            setModalType("comments");
                          }}
                          className="p-1.5 text-cyan-400 hover:bg-cyan-500/10 rounded-md transition cursor-pointer relative after:absolute after:-inset-2 sm:after:hidden"
                          title="Comments"
                        >
                          <MessageSquare size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-zinc-500">
                      No tasks found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION CONTROLS */}
          {totalTasks > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-2">
              <span className="text-sm text-zinc-400">
                Showing {Math.min((page - 1) * limit + 1, totalTasks)} - {Math.min(page * limit, totalTasks)} of {totalTasks} tasks
              </span>

              <div className="flex items-center gap-3">
                <button
                  disabled={page === 1 || taskLoading}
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
                  disabled={page === totalPages || taskLoading}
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

      {/* Details Modal */}
      <TaskDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        task={selectedDetailTask}
        onEdit={(t) => {
          setSelectedTaskId(t._id);
          setIsEditModalOpen(true);
        }}
        onDelete={(t) => {
          setSelectedTaskId(t._id);
          setIsDeleteModalOpen(true);
        }}
        onStatus={(t) => {
          setSelectedTaskId(t._id);
          setModalType("status");
        }}
        onComments={(t) => {
          setSelectedTaskId(t._id);
          setModalType("comments");
        }}
      />

      {/* Edit Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Task">
        {selectedTaskId && <EditTask taskId={selectedTaskId} onClose={() => { setIsEditModalOpen(false); fetchFilteredTasks(); }} />}
      </Modal>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={async () => {
          if (selectedTaskId) {
            await deleteTask(selectedTaskId);
            fetchFilteredTasks();
          }
        }}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmText="Delete Task"
      />

      {selectedTaskId && modalType && (
        <TaskDialog
          taskId={selectedTaskId}
          type={modalType}
          onClose={() => {
            setSelectedTaskId(null);
            setModalType(null);
            fetchFilteredTasks();
          }}
        />
      )}
    </div>
  );
}
