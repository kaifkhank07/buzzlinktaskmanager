"use client";

import React, { useState, useEffect } from "react";
import { useTaskStore } from "@/context/TaskContext";
import { useProjectStore } from "@/context/ProjectContext";
import { useUserStore } from "@/context/UserContext";
import SearchableUserSelect from "./SearchableUserSelect";
import SearchableProjectSelect from "./SearchableProjectSelect";

export default function EditTask({ taskId, onClose }: { taskId: string; onClose: () => void }) {
  const { tasks, updateTask, taskLoading } = useTaskStore();
  const { getProjectsForSelect } = useProjectStore();
  const { getUsersForSelect } = useUserStore();

  const taskToEdit = tasks.find((t) => t._id === taskId);

  useEffect(() => {
    getProjectsForSelect();
    getUsersForSelect();
  }, []);

  const [formData, setFormData] = useState({
    name: taskToEdit?.name || "",
    description: taskToEdit?.description || "",
    priority: taskToEdit?.priority || "medium",
    status: taskToEdit?.status || "to-do",
    dueDate: taskToEdit?.dueDate ? new Date(taskToEdit.dueDate).toISOString().split("T")[0] : "",
    project: typeof taskToEdit?.project === "object" ? (taskToEdit.project?._id || "") : (taskToEdit?.project || ""),
    assignedTo: typeof taskToEdit?.assignedTo === "object" ? (taskToEdit.assignedTo?._id || "") : (taskToEdit?.assignedTo || ""),
    reviewBy: typeof taskToEdit?.reviewBy === "object" ? (taskToEdit.reviewBy?._id || "") : (taskToEdit?.reviewBy || ""),
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        ...formData,
        assignedTo: formData.assignedTo || "",
        reviewBy: formData.reviewBy || "",
      };
      if (!payload.project) delete payload.project;

      await updateTask(taskId, payload);
      onClose();
    } catch (error) {
      console.error(error);
    }
  };

  const inputClass =
    "w-full px-4 py-3 border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 disabled:opacity-70 text-sm";

  if (!taskToEdit) return <p className="text-zinc-400">Task not found.</p>;

  return (
    <form onSubmit={handleUpdate} className="space-y-4 mt-4 text-white">
      <div>
        <label className="block text-sm text-white/60 mb-2">Task Name <span className="text-red-500">*</span></label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className={inputClass}
          placeholder="New Task..."
        />
      </div>
      <div>
        <label className="block text-sm text-white/60 mb-2">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className={inputClass}
          placeholder="Detailed task description..."
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-white/60 mb-2">Priority</label>
          <select name="priority" value={formData.priority} onChange={handleChange} className={inputClass}>
            <option value="low" className="bg-[#12151c]">Low</option>
            <option value="medium" className="bg-[#12151c]">Medium</option>
            <option value="high" className="bg-[#12151c]">High</option>
            <option value="urgent" className="bg-[#12151c]">Urgent</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-white/60 mb-2">Status</label>
          <select name="status" value={formData.status} onChange={handleChange} className={inputClass}>
            <option value="to-do" className="bg-[#12151c]">To Do</option>
            <option value="in-progress" className="bg-[#12151c]">In Progress</option>
            <option value="review" className="bg-[#12151c]">Review</option>
            <option value="completed" className="bg-[#12151c]">Completed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-white/60 mb-2">Due Date</label>
          <input
            type="date"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleChange}
            className={inputClass}
            style={{ colorScheme: "dark" }}
          />
        </div>
        <div>
          <label className="block text-sm text-white/60 mb-2">Project</label>
          <SearchableProjectSelect
            value={formData.project}
            onChange={(projectId) =>
              setFormData((prev) => ({
                ...prev,
                project: projectId,
              }))
            }
            className="py-3 text-sm h-[46px]"
            initialProject={taskToEdit?.project}
            placeholder="Search project..."
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-white/60 mb-2">Assigned User</label>
          <SearchableUserSelect
            value={formData.assignedTo}
            onChange={(userId) =>
              setFormData((prev) => ({
                ...prev,
                assignedTo: userId,
              }))
            }
            className="py-3 text-sm h-[46px]"
            initialUser={taskToEdit?.assignedTo}
            placeholder="Search users..."
          />
        </div>
        <div>
          <label className="block text-sm text-white/60 mb-2">Review By</label>
          <SearchableUserSelect
            value={formData.reviewBy}
            onChange={(userId) =>
              setFormData((prev) => ({
                ...prev,
                reviewBy: userId,
              }))
            }
            className="py-3 text-sm h-[46px]"
            initialUser={taskToEdit?.reviewBy}
            placeholder="Search reviewer..."
          />
        </div>
      </div>

      <div className="flex gap-3 mt-8 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="w-full px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition cursor-pointer text-white text-sm"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={taskLoading}
          className="w-full px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer disabled:opacity-70 text-sm"
        >
          {taskLoading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
