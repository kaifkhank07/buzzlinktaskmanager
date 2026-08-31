"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTaskStore } from "@/context/TaskContext";
import Loading from "@/components/Dashboard/Utils/Loading";
import { Eye, RefreshCcw, ChevronLeft, ChevronRight } from "lucide-react";
import TaskDialog from "./TaskDialog";
import TaskDetailModal from "./TaskDetailModal";
import { Task } from "@/context/TaskContext";

interface MyTaskListProps {
  refreshKey?: number;
}

export default function MyTaskList({ refreshKey }: MyTaskListProps) {
  const router = useRouter();
  const { myTasks, getMyTasks, taskLoading, totalMyTasks } = useTaskStore();

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedDetailTask, setSelectedDetailTask] = useState<Task | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"status" | "comments" | null>(null);

  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const totalPages = Math.ceil(totalMyTasks / limit);

  // Filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assignedDate, setAssignedDate] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");

  const handleResetFilters = () => {
    setSearch("");
    setStatus("");
    setDueDate("");
    setAssignedDate("");
    setSortBy("createdAt");
    setOrder("desc");
    setPage(1);
  };

  useEffect(() => {
    setPage(1);
  }, [search, status, dueDate, assignedDate, sortBy, order]);

  useEffect(() => {
    // Delay fetching slightly to allow typing if searching
    const timeout = setTimeout(() => {
      fetchTasks();
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, status, dueDate, assignedDate, sortBy, order, page, limit, refreshKey]);

  const fetchTasks = () => {
    getMyTasks({
      search,
      status,
      dueDate,
      assignedDate,
      sortBy,
      order,
      page,
      limit,
    });
  };

  const priorityColors = {
    low: "bg-blue-500/10 text-blue-500",
    medium: "bg-amber-500/10 text-amber-500",
    high: "bg-orange-500/10 text-orange-500",
    urgent: "bg-red-500/10 text-red-500",
  };

  return (
    <section className="min-h-screen overflow-hidden bg-[#0c0f14] text-white">

      {/* FILTERS */}
      <div className="px-4 sm:px-6 py-4 border-b border-white/5 bg-[#0c0f14]">
        {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4"> */}
        <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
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
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="" className="bg-[#12151c]">All Statuses</option>
              <option value="to-do" className="bg-[#12151c]">To Do</option>
              <option value="in-progress" className="bg-[#12151c]">In Progress</option>
              <option value="review" className="bg-[#12151c]">Review</option>
              <option value="completed" className="bg-[#12151c]">Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
              style={{ colorScheme: "dark" }}
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Assigned Date</label>
            <input
              type="date"
              value={assignedDate}
              onChange={(e) => setAssignedDate(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
              style={{ colorScheme: "dark" }}
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="createdAt" className="bg-[#12151c]">Created Date</option>
              <option value="dueDate" className="bg-[#12151c]">Due Date</option>
              <option value="assignedDate" className="bg-[#12151c]">Assigned Date</option>
              <option value="priority" className="bg-[#12151c]">Priority</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Order</label>
            <select
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
            >
              <option value="desc" className="bg-[#12151c]">Descending</option>
              <option value="asc" className="bg-[#12151c]">Ascending</option>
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
      {taskLoading && myTasks.length === 0 ? (
        <Loading />
      ) : (
        <div className="p-4 sm:p-6">
          <div className="overflow-x-auto scrollbar-hide border border-white/10 rounded-xl bg-white/[0.02]">
            <table className="w-full text-left text-sm text-zinc-400">
              <thead className="bg-white/5 text-white uppercase text-xs">
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl">Task Name</th>
                  <th className="px-6 py-4">Project</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Due Date</th>
                  <th className="px-6 py-4 rounded-tr-xl text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {myTasks.map((task) => (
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
                    <td className="px-6 py-4">
                      {typeof task.project === "object" && task.project ? task.project.name : "N/A"}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs capitalize ${priorityColors[task.priority]}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded text-xs capitalize ${task.status === "completed" ? "bg-green-500/10 text-green-500" :
                        task.status === "in-progress" ? "bg-blue-500/10 text-blue-500" :
                          task.status === "review" ? "bg-amber-500/10 text-amber-500" :
                            "bg-zinc-500/10 text-zinc-400"
                        }`}>
                        {task.status.replace("-", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "N/A"}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedDetailTask(task);
                            setIsDetailModalOpen(true);
                          }}
                          className="rounded-md border border-cyan-500 px-3 py-1 text-sm font-medium text-cyan-400 hover:bg-cyan-500 hover:text-white transition cursor-pointer relative after:absolute after:-inset-2 sm:after:hidden"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => {
                            setSelectedTaskId(task._id);
                            setModalType("status");
                          }}
                          className="rounded-md border border-amber-500 px-3 py-1 text-sm font-medium text-amber-400 hover:bg-amber-500 hover:text-white transition cursor-pointer relative after:absolute after:-inset-2 sm:after:hidden"
                        >
                          Update Status
                        </button>

                        <button
                          onClick={() => {
                            setSelectedTaskId(task._id);
                            setModalType("comments");
                          }}
                          className="rounded-md border border-blue-500 px-3 py-1 text-sm font-medium text-blue-400 hover:bg-blue-500 hover:text-white transition cursor-pointer relative after:absolute after:-inset-2 sm:after:hidden"
                        >
                          Comments
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {myTasks.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-zinc-500">
                      No tasks found assigned to you.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION CONTROLS */}
          {totalMyTasks > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-2">
              <span className="text-sm text-zinc-400">
                Showing {Math.min((page - 1) * limit + 1, totalMyTasks)} - {Math.min(page * limit, totalMyTasks)} of {totalMyTasks} tasks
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

      {/* Task Details Modal */}
      <TaskDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        task={selectedDetailTask}
        onStatus={(t) => {
          setSelectedTaskId(t._id);
          setModalType("status");
        }}
        onComments={(t) => {
          setSelectedTaskId(t._id);
          setModalType("comments");
        }}
      />

      {selectedTaskId && modalType && (
        <TaskDialog
          taskId={selectedTaskId}
          type={modalType}
          onClose={() => {
            setSelectedTaskId(null);
            setModalType(null);
          }}
        />
      )}

    </section>


  );
}
