"use client";

import React, { useEffect, useState } from "react";
import { useTaskStore } from "@/context/TaskContext";
import { useProjectStore } from "@/context/ProjectContext";
import { useUserStore } from "@/context/UserContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import Loading from "@/components/Dashboard/Utils/Loading";
import EditTask from "./EditTask";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";
import KanbanColumn from "./KanbanColumn";
import TaskDialog from "./TaskDialog";
import TaskDetailModal from "./TaskDetailModal";
import { Task } from "@/context/TaskContext";
import { RefreshCcw } from "lucide-react";

interface TaskKanbanListProps {
  refreshKey?: number;
}

export default function TaskKanbanList({ refreshKey }: TaskKanbanListProps) {
  const { tasks, getTasks, taskLoading, deleteTask, updateTaskStatus } = useTaskStore();
  const { projects, getProjects } = useProjectStore();
  const { users, getUsers } = useUserStore();

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [selectedDetailTask, setSelectedDetailTask] = useState<Task | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [modalType, setModalType] = useState<"status" | "comments" | null>(null);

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
  };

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
  }, [search, selectedProject, selectedPriority, refreshKey]);

  const fetchFilteredTasks = () => {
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

  const handleDropTask = async (taskId: string, targetStatus: string) => {
    const task = tasks.find((t) => t._id === taskId);
    if (!task || task.status === targetStatus) return; // No change

    await updateTaskStatus(taskId, targetStatus, `Moved to ${targetStatus}`);
    fetchFilteredTasks();
  };

  const columns = [
    { id: "to-do", title: "To Do" },
    { id: "in-progress", title: "In Progress" },
    { id: "review", title: "Review" },
    { id: "completed", title: "Completed" },
  ];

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
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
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
              className="w-full px-4 py-2.5 sm:py-2 text-sm border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition focus:border-white/20 h-11 sm:h-10"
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

      {/* BOARD */}
      <div className="flex-1 overflow-y-auto sm:overflow-x-auto p-4 sm:p-6 custom-scrollbar bg-black/20 scrollbar-hide min-h-[60vh]">
        {taskLoading && tasks.length === 0 ? (
          <Loading />
        ) : (
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:min-w-max h-full">
            {columns.map((col) => {
              const columnTasks = filteredTasks.filter((t) => t.status === col.id);
              return (
                <div key={col.id} className="w-full sm:w-[320px] sm:shrink-0">
                  <KanbanColumn
                    id={col.id}
                    title={col.title}
                    tasks={columnTasks}
                    onDropTask={handleDropTask}
                    onView={(id) => {
                      const task = tasks.find((t) => t._id === id);
                      setSelectedDetailTask(task || null);
                      setIsDetailModalOpen(true);
                    }}
                    onEdit={(id) => {
                      setSelectedTaskId(id);
                      setIsEditModalOpen(true);
                    }}
                    onDelete={(id) => {
                      setSelectedTaskId(id);
                      setIsDeleteModalOpen(true);
                    }}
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
