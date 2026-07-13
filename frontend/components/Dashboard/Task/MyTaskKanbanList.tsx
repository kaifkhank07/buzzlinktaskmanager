"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTaskStore } from "@/context/TaskContext";
import Loading from "@/components/Dashboard/Utils/Loading";
import { Eye } from "lucide-react";
import TaskDialog from "./TaskDialog";
import KanbanColumn from "./KanbanColumn";
import { useProjectStore } from "@/context/ProjectContext";

export default function MyTaskKanbanList() {
  const router = useRouter();
  const { myTasks, getMyTasks, taskLoading, updateTaskStatus, } = useTaskStore();
  const {
    myProjects,
    getMyProjects,
  } = useProjectStore();

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [modalType, setModalType] = useState<"status" | "comments" | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [project, setProject] = useState("");
  const [status, setStatus] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [assignedDate, setAssignedDate] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");

  // useEffect(() => {
  //   fetchTasks();
  // }, [status, dueDate, assignedDate, sortBy, order]);
  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchTasks();
    }, 300);

    return () => clearTimeout(timeout);
  }, [
    search,
    project,
    status,
    dueDate,
    assignedDate,
    sortBy,
    order,
  ]);

  useEffect(() => {
    if (myProjects.length === 0) {
      getMyProjects();
    }
  }, []);

  const fetchTasks = () => {
    getMyTasks({
      search,
      project,
      status,
      dueDate,
      assignedDate,
      sortBy,
      order,
    });
  };

  const handleDropTask = async (
    taskId: string,
    targetStatus: string
  ) => {
    const task = myTasks.find((t) => t._id === taskId);

    if (!task || task.status === targetStatus) return;

    await updateTaskStatus(
      taskId,
      targetStatus,
      `Moved to ${targetStatus}`
    );

    fetchTasks();
  };

  const priorityColors = {
    low: "bg-blue-500/10 text-blue-500",
    medium: "bg-amber-500/10 text-amber-500",
    high: "bg-orange-500/10 text-orange-500",
    urgent: "bg-red-500/10 text-red-500",
  };

  const columns = [
    { id: "to-do", title: "To Do" },
    { id: "in-progress", title: "In Progress" },
    { id: "review", title: "Review" },
    { id: "completed", title: "Completed" },
  ];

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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Search
            </label>
            <input
              type="text"
              placeholder="Search task..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20"
            />
          </div>

          {/* Project */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Project
            </label>
            <select
              value={project}
              onChange={(e) => setProject(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20"
            >
              <option value="" className="bg-[#12151c]">
                All Projects
              </option>

              {myProjects.map((p) => (
                <option
                  key={p._id}
                  value={p._id}
                  className="bg-[#12151c]"
                >
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          {/* <div>
          <label className="block text-xs text-zinc-400 mb-1">
            Status
          </label>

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
        </div> */}

          {/* Due Date */}
          {/* <div>
          <label className="block text-xs text-zinc-400 mb-1">
            Due Date
          </label>

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-4 py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20"
            style={{ colorScheme: "dark" }}
          />
        </div> */}

          {/* Assigned Date */}
          {/* <div>
          <label className="block text-xs text-zinc-400 mb-1">
            Assigned Date
          </label>

          <input
            type="date"
            value={assignedDate}
            onChange={(e) => setAssignedDate(e.target.value)}
            className="w-full px-4 py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20"
            style={{ colorScheme: "dark" }}
          />
        </div> */}

          {/* Sort */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Sort By
            </label>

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

          {/* Order */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Order
            </label>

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

      {/* BOARD */}
      <div className="flex-1 overflow-x-auto p-4 sm:p-6 custom-scrollbar bg-black/20 scrollbar-hide">
        {taskLoading && myTasks.length === 0 ? (
          <Loading />
        ) : (
          <div className="flex gap-4 min-w-max h-full">
            {columns.map((column) => {
              const columnTasks = myTasks.filter(
                (task) => task.status === column.id
              );

              return (
                <div
                  key={column.id}
                  className="w-[320px] shrink-0"
                >
                  <KanbanColumn
                    id={column.id}
                    title={column.title}
                    tasks={columnTasks}
                    onDropTask={handleDropTask}
                    // disableDrag
                    hideEdit
                    hideDelete
                    onStatus={(id) => {
                      setSelectedTaskId(id);
                      setModalType("status");
                    }}
                    onComments={(id) => {
                      setSelectedTaskId(id);
                      setModalType("comments");
                    }}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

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
