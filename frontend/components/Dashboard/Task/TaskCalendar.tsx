"use client";

import React, { useEffect, useState } from "react";
import { useTaskStore, Task } from "@/context/TaskContext";
import { useProjectStore } from "@/context/ProjectContext";
import { useUserStore } from "@/context/UserContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";
import Loading from "@/components/Dashboard/Utils/Loading";
import EditTask from "./EditTask";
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
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, User as UserIcon, Building2, Pencil, Trash2, RefreshCcw, MessageSquare } from "lucide-react";

interface TaskCalendarProps {
  refreshKey?: number;
}

export default function TaskCalendar({ refreshKey }: TaskCalendarProps) {
  const { tasks, getTasks, taskLoading, deleteTask } = useTaskStore();
  const { projects, getProjects } = useProjectStore();
  const { users, getUsers } = useUserStore();

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [dialogType, setDialogType] = useState<"status" | "comments" | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedPriority, setSelectedPriority] = useState("");

  useEffect(() => {
    if (projects.length === 0) getProjects();
    if (users.length === 0) getUsers();
  }, []);

  useEffect(() => {
    // Delay fetching slightly to allow typing if searching
    const timeout = setTimeout(() => {
      fetchFilteredTasks();
    }, 300);
    return () => clearTimeout(timeout);
  }, [search, selectedProject, selectedPriority, refreshKey, currentMonth]);

  const fetchFilteredTasks = () => {
    // Fetch all tasks for the current month interval
    getTasks({
      search,
      project: selectedProject,
      priority: selectedPriority,
    });
  };

  const filteredTasks = tasks.filter((task) => {
    if (selectedUser) {
      if (typeof task.assignedTo === "object" && task.assignedTo?._id !== selectedUser) return false;
      if (typeof task.assignedTo === "string" && task.assignedTo !== selectedUser) return false;
      if (!task.assignedTo) return false;
    }
    return true;
  });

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
      <div className="px-4 sm:px-6 py-4 border-b border-white/5 bg-[#0c0f14] shrink-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Search
            </label>
            <input
              type="text"
              placeholder="Search tasks..."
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
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20"
            >
              <option value="" className="bg-[#12151c]">All Projects</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id} className="bg-[#12151c]">{p.name}</option>
              ))}
            </select>
          </div>

          {/* Assigned User */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Assigned User
            </label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20"
            >
              <option value="" className="bg-[#12151c]">All Users</option>
              {users.map((u) => (
                <option key={u._id} value={u._id} className="bg-[#12151c]">{u.name}</option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Priority
            </label>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="w-full px-4 py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20"
            >
              <option value="" className="bg-[#12151c]">All Priorities</option>
              <option value="low" className="bg-[#12151c]">Low</option>
              <option value="medium" className="bg-[#12151c]">Medium</option>
              <option value="high" className="bg-[#12151c]">High</option>
              <option value="urgent" className="bg-[#12151c]">Urgent</option>
            </select>
          </div>
        </div>
      </div>

      {/* CALENDAR VIEW */}
      <div className="p-6 flex flex-col gap-4">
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
        {taskLoading && tasks.length === 0 ? (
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

            {/* Monthly Days Grid */}
            <div className="grid grid-cols-7 bg-white/5 gap-px">
              {days.map((day, idx) => {
                const isCurrentMonth = isSameMonth(day, currentMonth);
                const isCurrentDayToday = isToday(day);
                const dayTasks = filteredTasks.filter((t) => t.dueDate && isSameDay(new Date(t.dueDate), day));

                return (
                  <div
                    key={idx}
                    className={`min-h-[110px] p-2 flex flex-col gap-1 transition ${
                      isCurrentMonth ? "bg-[#0c0f14]" : "bg-[#0c0f14]/40"
                    } hover:bg-white/[0.02]`}
                  >
                    {/* Day Number Header */}
                    <div className="flex justify-between items-center mb-1">
                      <span
                        className={`text-xs font-semibold h-6 w-6 flex items-center justify-center rounded-full ${
                          isCurrentDayToday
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
                    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-1 max-h-[80px]">
                      {dayTasks.map((task) => (
                        <button
                          key={task._id}
                          onClick={() => {
                            setSelectedTask(task);
                            setIsDetailModalOpen(true);
                          }}
                          className={`w-full text-left text-[11px] px-2 py-1 rounded-lg border text-ellipsis overflow-hidden whitespace-nowrap transition cursor-pointer font-medium ${
                            priorityColors[task.priority]
                          }`}
                        >
                          {task.name}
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
            {/* Action buttons */}
            <div className="flex justify-end gap-3 pb-4 border-b border-white/10">
              <button
                onClick={() => {
                  setIsDetailModalOpen(false);
                  setIsEditModalOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-amber-400 hover:bg-white/10 transition cursor-pointer"
              >
                <Pencil size={14} />
                <span>Edit</span>
              </button>
              <button
                onClick={() => {
                  setIsDetailModalOpen(false);
                  setIsDeleteModalOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-white/10 transition cursor-pointer"
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
              <button
                onClick={() => {
                  setDialogType("status");
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-amber-400 hover:bg-white/10 transition cursor-pointer"
              >
                <RefreshCcw size={14} />
                <span>Status</span>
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

              {selectedTask.assignedTo && typeof selectedTask.assignedTo === "object" && (
                <div className="flex items-center gap-3 text-zinc-300 text-sm">
                  <UserIcon size={16} className="text-zinc-400" />
                  <div>
                    <span className="text-zinc-500 text-xs block">Assigned To</span>
                    <span className="font-medium text-white">{selectedTask.assignedTo.name}</span>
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

      {/* Edit Modal */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit Task">
        {selectedTask && <EditTask taskId={selectedTask._id} onClose={() => { setIsEditModalOpen(false); fetchFilteredTasks(); }} />}
      </Modal>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={async () => {
          if (selectedTask) {
            await deleteTask(selectedTask._id);
            setIsDetailModalOpen(false);
            fetchFilteredTasks();
          }
        }}
        title="Delete Task"
        message="Are you sure you want to delete this task? This action cannot be undone."
        confirmText="Delete Task"
      />

      {/* Dialog for Status or Comments */}
      {selectedTask && dialogType && (
        <TaskDialog
          taskId={selectedTask._id}
          type={dialogType}
          onClose={() => {
            setDialogType(null);
            fetchFilteredTasks();
          }}
        />
      )}
    </div>
  );
}
