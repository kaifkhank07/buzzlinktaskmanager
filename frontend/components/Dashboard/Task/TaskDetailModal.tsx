"use client";

import React from "react";
import Modal from "@/components/Dashboard/Utils/Modal";
import { Task } from "@/context/TaskContext";
import {
  Calendar as CalendarIcon,
  User as UserIcon,
  Building2,
  Pencil,
  Trash2,
  RefreshCcw,
  MessageSquare,
} from "lucide-react";

interface TaskDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task | null;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  onStatus?: (task: Task) => void;
  onComments?: (task: Task) => void;
}

export default function TaskDetailModal({
  isOpen,
  onClose,
  task,
  onEdit,
  onDelete,
  onStatus,
  onComments,
}: TaskDetailModalProps) {
  if (!task) return null;

  const priorityColors: Record<string, string> = {
    low: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    urgent: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  const statusColors: Record<string, string> = {
    "to-do": "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
    "in-progress": "bg-blue-500/10 text-blue-400 border-blue-500/20",
    review: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    completed: "bg-green-500/10 text-green-400 border-green-500/20",
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Task Details">
      <div className="space-y-6 text-white p-2">
        {/* Action buttons */}
        {(onEdit || onDelete || onStatus || onComments) && (
          <div className="flex flex-wrap justify-end gap-2.5 pb-4 border-b border-white/10">
            {onEdit && (
              <button
                onClick={() => {
                  onClose();
                  onEdit(task);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-amber-400 hover:bg-white/10 transition cursor-pointer"
              >
                <Pencil size={14} />
                <span>Edit</span>
              </button>
            )}

            {onDelete && (
              <button
                onClick={() => {
                  onClose();
                  onDelete(task);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-white/10 transition cursor-pointer"
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            )}

            {onStatus && (
              <button
                onClick={() => {
                  onStatus(task);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-amber-400 hover:bg-white/10 transition cursor-pointer"
              >
                <RefreshCcw size={14} />
                <span>Status</span>
              </button>
            )}

            {onComments && (
              <button
                onClick={() => {
                  onComments(task);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-cyan-400 hover:bg-white/10 transition cursor-pointer"
              >
                <MessageSquare size={14} />
                <span>Comments</span>
              </button>
            )}
          </div>
        )}

        {/* Task Info */}
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-bold">{task.name}</h3>
            <div className="flex flex-wrap items-center gap-2.5 mt-2">
              <span
                className={`px-2.5 py-0.5 rounded text-[11px] capitalize border font-medium ${
                  priorityColors[task.priority] ||
                  "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                }`}
              >
                {task.priority} Priority
              </span>
              <span
                className={`px-2.5 py-0.5 rounded text-[11px] capitalize border font-medium ${
                  statusColors[task.status] ||
                  "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                }`}
              >
                {task.status.replace("-", " ")}
              </span>
            </div>
          </div>

          {task.project && typeof task.project === "object" && (
            <div className="flex items-center gap-3 text-zinc-300 text-sm">
              <Building2 size={16} className="text-zinc-400 shrink-0" />
              <div>
                <span className="text-zinc-500 text-xs block">Project</span>
                <span className="font-medium text-white">
                  {task.project.name}
                </span>
              </div>
            </div>
          )}

          {task.assignedTo && typeof task.assignedTo === "object" && (
            <div className="flex items-center gap-3 text-zinc-300 text-sm">
              <UserIcon size={16} className="text-zinc-400 shrink-0" />
              <div>
                <span className="text-zinc-500 text-xs block">
                  Assigned To
                </span>
                <span className="font-medium text-white">
                  {task.assignedTo.name}
                </span>
              </div>
            </div>
          )}

          {task.reviewBy && typeof task.reviewBy === "object" && (
            <div className="flex items-center gap-3 text-zinc-300 text-sm">
              <UserIcon size={16} className="text-zinc-400 shrink-0" />
              <div>
                <span className="text-zinc-500 text-xs block">
                  Review By
                </span>
                <span className="font-medium text-white">
                  {task.reviewBy.name}
                </span>
              </div>
            </div>
          )}

          {task.dueDate && (
            <div className="flex items-center gap-3 text-zinc-300 text-sm">
              <CalendarIcon size={16} className="text-zinc-400 shrink-0" />
              <div>
                <span className="text-zinc-500 text-xs block">Due Date</span>
                <span className="font-medium text-white">
                  {new Date(task.dueDate).toLocaleDateString()}
                </span>
              </div>
            </div>
          )}

          {task.description && (
            <div className="border-t border-white/5 pt-4">
              <span className="text-zinc-500 text-xs block mb-1">
                Description
              </span>
              <p className="text-sm text-zinc-300 whitespace-pre-line leading-relaxed">
                {task.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
