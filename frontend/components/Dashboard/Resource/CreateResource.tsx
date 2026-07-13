"use client";

import React, { useState } from "react";
import { useResourceStore } from "@/context/ResourceContext";
import { useAuthStore } from "@/context/AuthContext";

export default function CreateResource({ onClose }: { onClose: () => void }) {
  const { createResource, resourceLoading, getResources } = useResourceStore();
  const myCustomerId = useAuthStore((state) => state.myCustomerId);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    type: "camera" as "camera" | "studio" | "audio" | "lighting" | "other" | "",
    isActive: true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = { ...formData };
      await createResource(payload);
      getResources();
      onClose();
    } catch (error) {
      console.error(error);
    }
  };

  const inputClass =
    "w-full px-4 py-3 border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 disabled:opacity-70";

  return (
    <form onSubmit={handleCreate} className="space-y-4 mt-4">
      <div>
        <label className="block text-sm text-white/60 mb-2">Resource Name <span className="text-red-500">*</span></label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className={inputClass}
          placeholder="E.g. Main Studio Camera"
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

      <div>
        <label className="block text-sm text-white/60 mb-2">Type</label>
        <select name="type" value={formData.type} onChange={handleChange} className={inputClass}>
          <option value="camera" className="bg-[#12151c]">Camera</option>
          <option value="studio" className="bg-[#12151c]">Studio</option>
          <option value="audio" className="bg-[#12151c]">Audio</option>
          <option value="lighting" className="bg-[#12151c]">Lighting</option>
          <option value="other" className="bg-[#12151c]">Other</option>
        </select>
      </div>

      <div className="flex items-center gap-3 mt-4">
        <input
          type="checkbox"
          id="isActive"
          name="isActive"
          checked={formData.isActive}
          onChange={handleChange}
          className="w-4 h-4 rounded border-white/10 bg-white/5 text-white accent-white cursor-pointer"
        />
        <label htmlFor="isActive" className="text-sm text-white/80 cursor-pointer select-none">
          Active Resource
        </label>
      </div>

      <div className="flex gap-3 mt-8 pt-4 border-t border-white/5">
        <button
          type="button"
          onClick={onClose}
          className="w-full px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition cursor-pointer text-white"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={resourceLoading}
          className="w-full px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer disabled:opacity-70"
        >
          {resourceLoading ? "Creating..." : "Create Resource"}
        </button>
      </div>
    </form>
  );
}
