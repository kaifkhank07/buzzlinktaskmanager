"use client";

import React, { useEffect, useState } from "react";
import { useCredentialStore } from "@/context/CredentialContext";
import { useProjectStore } from "@/context/ProjectContext";
import { useAuthStore } from "@/context/AuthContext";
import { Eye, EyeOff } from "lucide-react";

export default function CreateCredential({ onClose }: { onClose: () => void }) {
  const { createCredential, credentialLoading, getCredentials } = useCredentialStore();
  const { projects, getProjects } = useProjectStore();
  const profile = useAuthStore((state) => state.profile);

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    project: "",
    username: "",
    password: "",
    url: "",
  });

  useEffect(() => {
    getProjects();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        project: formData.project || undefined, // Send undefined if empty
        createdBy: profile?._id,
      };
      await createCredential(payload);
      await getCredentials();
      onClose();
    } catch (error) {
      console.error(error);
    }
  };

  const inputClass =
    "w-full px-4 py-3 border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20";

  return (
    <form onSubmit={handleCreate} className="space-y-4 mt-4">
      <div>
        <label className="block text-sm text-white/60 mb-2">
          Credential Name <span className="text-red-500">*</span>
        </label>
        <input
          required
          name="name"
          value={formData.name}
          onChange={handleChange}
          className={inputClass}
          placeholder="E.g., Instagram, Facebook"
        />
      </div>

      <div>
        <label className="block text-sm text-white/60 mb-2">Description</label>
        <textarea
          rows={2}
          name="description"
          value={formData.description}
          onChange={handleChange}
          className={inputClass}
          placeholder="Short description or notes..."
        />
      </div>

      <div>
        <label className="block text-sm text-white/60 mb-2">Associated Project</label>
        <select
          name="project"
          value={formData.project}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="" className="bg-[#12151c]">
            {/* Select Project (Optional) */}
            Select
          </option>
          {projects.map((project) => (
            <option key={project._id} value={project._id} className="bg-[#12151c]">
              {project.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm text-white/60 mb-2">Username / Client ID</label>
        <input
          name="username"
          value={formData.username}
          onChange={handleChange}
          className={inputClass}
          placeholder="admin, dev@company.com, etc."
        />
      </div>

      <div>
        <label className="block text-sm text-white/60 mb-2">Password / Secret</label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={`${inputClass} pr-12`}
            placeholder="••••••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm text-white/60 mb-2">URL / Host</label>
        <input
          name="url"
          value={formData.url}
          onChange={handleChange}
          className={inputClass}
          placeholder="https://staging.app.com or 127.0.0.1"
        />
      </div>

      <div className="flex gap-3 mt-8 pt-4 border-t border-white/5">
        <button
          type="button"
          onClick={onClose}
          className="w-full px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 text-white transition cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={credentialLoading}
          className="w-full px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition disabled:opacity-70 cursor-pointer"
        >
          {credentialLoading ? "Creating..." : "Create Credential"}
        </button>
      </div>
    </form>
  );
}
