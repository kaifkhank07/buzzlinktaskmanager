"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTaskStore } from "@/context/TaskContext";
import Loading from "@/components/Dashboard/Utils/Loading";
import { Eye } from "lucide-react";
import TaskDialog from "./TaskDialog";

export default function MyTaskList() {
  const router = useRouter();
  const { myTasks, getMyTasks, taskLoading } = useTaskStore();

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [modalType, setModalType] = useState<"status" | "comments" | null>(null);

  // Filters
  const [status, setStatus] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assignedDate, setAssignedDate] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");

  useEffect(() => {
    fetchTasks();
  }, [status, dueDate, assignedDate, sortBy, order]);

  const fetchTasks = () => {
    getMyTasks({
      status,
      dueDate,
      assignedDate,
      sortBy,
      order,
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
      {/* HEADER */}
      <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 px-4 py-5 sm:px-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">My Tasks</h2>
          <p className="text-sm sm:text-base text-zinc-400">Tasks specifically assigned to you</p>
        </div>
      </div>

      {/* FILTERS */}
      <div className="px-4 sm:px-6 py-4 border-b border-white/5 bg-[#0c0f14]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20"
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
              className="w-full px-4 py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20"
              style={{ colorScheme: "dark" }}
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Assigned Date</label>
            <input
              type="date"
              value={assignedDate}
              onChange={(e) => setAssignedDate(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20"
              style={{ colorScheme: "dark" }}
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20"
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
              className="w-full px-4 py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20"
            >
              <option value="desc" className="bg-[#12151c]">Descending</option>
              <option value="asc" className="bg-[#12151c]">Ascending</option>
            </select>
          </div>
        </div>
      </div>

      {/* TABLE */}
      {taskLoading && myTasks.length === 0 ? (
        <Loading />
      ) : (
        <div className="p-6">
          <div className="overflow-x-auto border border-white/10 rounded-xl bg-white/[0.02]">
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
                    <td className="px-6 py-4 font-medium text-white">{task.name}</td>
                    <td className="px-6 py-4">
                      {typeof task.project === "object" && task.project ? task.project.name : "N/A"}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs capitalize ${priorityColors[task.priority]}`}>
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs capitalize ${task.status === "completed" ? "bg-green-500/10 text-green-500" :
                        task.status === "in-progress" ? "bg-blue-500/10 text-blue-500" :
                          task.status === "review" ? "bg-amber-500/10 text-amber-500" :
                            "bg-zinc-500/10 text-zinc-400"
                        }`}>
                        {task.status.replace("-", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "N/A"}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {/* <button
                          onClick={() => router.push(`/dashboard/my-task/${task._id}`)}
                          className="rounded-md border border-blue-500 px-3 py-1 text-sm font-medium text-blue-400 transition hover:bg-blue-500 hover:text-white cursor-pointer"
                        >
                          View
                        </button> */}
                        <button
                          onClick={() => {
                            setSelectedTaskId(task._id);
                            setModalType("status");
                          }}
                          className="rounded-md border border-amber-500 px-3 py-1 text-sm font-medium text-amber-400 hover:bg-amber-500 hover:text-white transition"
                        >
                          Update Status
                        </button>

                        <button
                          onClick={() => {
                            setSelectedTaskId(task._id);
                            setModalType("comments");
                          }}
                          className="rounded-md border border-blue-500 px-3 py-1 text-sm font-medium text-blue-400 hover:bg-blue-500 hover:text-white transition"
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
        </div>
      )}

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
