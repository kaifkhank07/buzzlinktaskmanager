"use client";

import React, { useState, useEffect } from "react";
import { useProjectStore } from "@/context/ProjectContext";
import { useClientStore } from "@/context/ClientContext";
import SearchableClientSelect from "./SearchableClientSelect";

export default function EditProject({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const { projects, updateProject, projectLoading, getProjects } = useProjectStore();
  const { getClientsForSelect } = useClientStore();

  const projectToEdit = projects.find((p) => p._id === projectId);

  useEffect(() => {
    getClientsForSelect();
  }, []);

  const [formData, setFormData] = useState({
    name: projectToEdit?.name || "",
    description: projectToEdit?.description || "",
    type: projectToEdit?.type || "web",
    status: projectToEdit?.status || "active",
    startDate: projectToEdit?.startDate ? new Date(projectToEdit.startDate).toISOString().split("T")[0] : "",
    endDate: projectToEdit?.endDate ? new Date(projectToEdit.endDate).toISOString().split("T")[0] : "",
    client: typeof projectToEdit?.client === "object" ? (projectToEdit.client?._id || "") : (projectToEdit?.client || ""),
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
      const payload: any = { ...formData };
      if (!payload.client) delete payload.client;

      await updateProject(projectId, payload);
      getProjects();
      onClose();
    } catch (error) {
      console.error(error);
    }
  };

  const inputClass =
    "w-full px-4 py-3 border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 disabled:opacity-70 text-sm";

  if (!projectToEdit) return <p className="text-zinc-400">Project not found.</p>;

  return (
    <form onSubmit={handleUpdate} className="space-y-4 mt-4 text-white">
      <div>
        <label className="block text-sm text-white/60 mb-2">Project Name <span className="text-red-500">*</span></label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className={inputClass}
          placeholder="New Project"
        />
      </div>
      <div>
        <label className="block text-sm text-white/60 mb-2">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className={inputClass}
          placeholder="Short description..."
          rows={3}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-white/60 mb-2">Type</label>
          <select name="type" value={formData.type} onChange={handleChange} className={inputClass}>
            <option value="web" className="bg-[#12151c]">Web</option>
            <option value="video" className="bg-[#12151c]">Video</option>
            <option value="graphics" className="bg-[#12151c]">Graphics</option>
            <option value="social" className="bg-[#12151c]">Social</option>
            <option value="podcast" className="bg-[#12151c]">Podcast</option>
            <option value="erp" className="bg-[#12151c]">ERP</option>
            <option value="other" className="bg-[#12151c]">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-white/60 mb-2">Status</label>
          <select name="status" value={formData.status} onChange={handleChange} className={inputClass}>
            <option value="active" className="bg-[#12151c]">Active</option>
            <option value="on-hold" className="bg-[#12151c]">On-Hold</option>
            <option value="completed" className="bg-[#12151c]">Completed</option>
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-white/60 mb-2">Start Date</label>
          <input
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
            className={inputClass}
            style={{ colorScheme: "dark" }}
          />
        </div>
        <div>
          <label className="block text-sm text-white/60 mb-2">End Date</label>
          <input
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
            className={inputClass}
            style={{ colorScheme: "dark" }}
          />
        </div>
      </div>
      <div>
        <label className="block text-sm text-white/60 mb-2">Client <span className="text-red-500">*</span></label>
        <SearchableClientSelect
          value={formData.client}
          onChange={(clientId) =>
            setFormData((prev) => ({
              ...prev,
              client: clientId,
            }))
          }
          className="py-3 text-sm h-[46px]"
          initialClient={projectToEdit?.client}
          placeholder="Search client..."
        />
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
          disabled={projectLoading}
          className="w-full px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer disabled:opacity-70 text-sm"
        >
          {projectLoading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
