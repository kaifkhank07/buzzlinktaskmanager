"use client";

import React, { useEffect, useState } from "react";
import { useTaskStore, Task } from "@/context/TaskContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import Loading from "@/components/Dashboard/Utils/Loading";
import TaskDialog from "./TaskDialog";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  addMonths,
  subMonths,
  isToday,
} from "date-fns";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, User as UserIcon, Building2, RefreshCcw, MessageSquare } from "lucide-react";

interface MyTaskCalendarProps {
  refreshKey?: number;
}

export default function MyTaskCalendar({ refreshKey }: MyTaskCalendarProps) {
  const { myTasks, getMyTasks, taskLoading } = useTaskStore();

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [dialogType, setDialogType] = useState<"status" | "comments" | null>(null);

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
  };

  useEffect(() => {
    // Delay fetching slightly to allow typing if searching
    const timeout = setTimeout(() => {
      fetchTasks();
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, status, dueDate, assignedDate, sortBy, order, refreshKey, currentMonth]);

  const fetchTasks = () => {
    getMyTasks({
      search,
      status,
      dueDate,
      assignedDate,
      sortBy,
      order,
      pagination: false,
    });
  };

  const nextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const prevMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const goToday = () => {
    setCurrentMonth(new Date());
  };

  // Generate days for monthly grid
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const priorityColors = {
    low: "bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20",
    medium: "bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20",
    high: "bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20",
    urgent: "bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20",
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
      <div className="px-4 sm:px-6 py-4 border-b border-white/5 bg-[#0c0f14]">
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

      {/* CALENDAR VIEW */}
      <div className="p-4 sm:p-6 flex flex-col gap-4">
        {/* Calendar Navigation */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={prevMonth}
              className="p-2 border border-white/10 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-zinc-400 hover:text-white transition cursor-pointer"
              title="Previous Month"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={goToday}
              className="px-4 py-2 border border-white/10 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-sm font-semibold text-zinc-300 hover:text-white transition cursor-pointer"
            >
              Today
            </button>
            <button
              onClick={nextMonth}
              className="p-2 border border-white/10 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-zinc-400 hover:text-white transition cursor-pointer"
              title="Next Month"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <h3 className="text-xl font-bold text-white uppercase tracking-wider">
            {format(currentMonth, "MMMM yyyy")}
          </h3>
        </div>

        {/* Calendar Grid */}
        {taskLoading && myTasks.length === 0 ? (
          <div className="py-20 text-center">
            <Loading />
          </div>
        ) : (
          <div className="rounded-xl border border-white/10 overflow-hidden bg-white/[0.01]">
            {/* Weekdays Row */}
            <div className="grid grid-cols-7 border-b border-white/10 bg-white/5 text-center text-xs font-semibold text-zinc-400 py-3 uppercase tracking-wider">
              {weekdayNames.map((name) => (
                <div key={name}>{name}</div>
              ))}
            </div>

            {/* Monthly Grid */}
            <div className="grid grid-cols-7 bg-white/5 gap-px">
              {days.map((day, idx) => {
                const isCurrentMonth = isSameMonth(day, currentMonth);
                const isCurrentDayToday = isToday(day);
                const dayTasks = myTasks.filter((t) => t.dueDate && isSameDay(new Date(t.dueDate), day));

                return (
                  <div
                    key={idx}
                    className={`h-[120px] p-2 flex flex-col gap-1 transition ${isCurrentMonth ? "bg-[#0c0f14]" : "bg-[#0c0f14]/40"
                      } hover:bg-white/[0.02]`}
                  >
                    {/* Day Number Header */}
                    <div className="flex justify-between items-center mb-1 shrink-0">
                      <span
                        className={`text-xs font-semibold h-6 w-6 flex items-center justify-center rounded-full ${isCurrentDayToday
                            ? "bg-white text-black font-bold"
                            : isCurrentMonth
                              ? "text-zinc-300"
                              : "text-zinc-600"
                          }`}
                      >
                        {format(day, "d")}
                      </span>
                      {dayTasks.length > 0 && (
                        <span className="text-[10px] text-zinc-500 font-medium">
                          {dayTasks.length} {dayTasks.length === 1 ? "task" : "tasks"}
                        </span>
                      )}
                    </div>

                    {/* Task Badges */}
                    <div className="flex-1 overflow-y-auto scrollbar-hide flex flex-col gap-1">
                      {dayTasks.map((task) => (
                        <button
                          key={task._id}
                          onClick={() => {
                            setSelectedTask(task);
                            setIsDetailModalOpen(true);
                          }}
                          className={`w-full h-7 shrink-0 text-left text-[11px] px-2 rounded-lg border text-ellipsis overflow-hidden whitespace-nowrap transition cursor-pointer font-medium flex items-center ${priorityColors[task.priority]
                            }`}
                        >
                          <span className="truncate">{task.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Task Details Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Task Details"
      >
        {selectedTask && (
          <div className="space-y-6 text-white p-2">
            {/* Action buttons (only Status and Comments for assigned tasks) */}
            <div className="flex justify-end gap-3 pb-4 border-b border-white/10">
              <button
                onClick={() => {
                  setDialogType("status");
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-amber-400 hover:bg-white/10 transition cursor-pointer"
              >
                <RefreshCcw size={14} />
                <span>Update Status</span>
              </button>
              <button
                onClick={() => {
                  setDialogType("comments");
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-cyan-400 hover:bg-white/10 transition cursor-pointer"
              >
                <MessageSquare size={14} />
                <span>Comments</span>
              </button>
            </div>

            {/* Task Info */}
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-bold">{selectedTask.name}</h3>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] capitalize border ${priorityColors[selectedTask.priority].split(" ")[0]} ${priorityColors[selectedTask.priority].split(" ")[1]}`}>
                    {selectedTask.priority}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded text-[10px] capitalize ${statusColors[selectedTask.status]}`}>
                    {selectedTask.status.replace("-", " ")}
                  </span>
                </div>
              </div>

              {selectedTask.project && typeof selectedTask.project === "object" && (
                <div className="flex items-center gap-3 text-zinc-300 text-sm">
                  <Building2 size={16} className="text-zinc-400" />
                  <div>
                    <span className="text-zinc-500 text-xs block">Project</span>
                    <span className="font-medium text-white">{selectedTask.project.name}</span>
                  </div>
                </div>
              )}

              {selectedTask.dueDate && (
                <div className="flex items-center gap-3 text-zinc-300 text-sm">
                  <CalendarIcon size={16} className="text-zinc-400" />
                  <div>
                    <span className="text-zinc-500 text-xs block">Due Date</span>
                    <span className="font-medium text-white">{new Date(selectedTask.dueDate).toLocaleDateString()}</span>
                  </div>
                </div>
              )}

              {selectedTask.description && (
                <div className="border-t border-white/5 pt-4">
                  <span className="text-zinc-500 text-xs block mb-1">Description</span>
                  <p className="text-sm text-zinc-300 whitespace-pre-line">{selectedTask.description}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Dialog for Status or Comments */}
      {selectedTask && dialogType && (
        <TaskDialog
          taskId={selectedTask._id}
          type={dialogType}
          onClose={() => {
            setDialogType(null);
            fetchTasks();
          }}
        />
      )}
    </div>
  );
}
