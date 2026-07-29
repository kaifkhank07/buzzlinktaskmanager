"use client";

import React, { useState, useEffect } from "react";
import { useUserStore } from "@/context/UserContext";
import axios from "axios";
import { toast } from "react-toastify";
import { Eye, EyeOff } from "lucide-react";

export default function CreateUser({ onClose }: { onClose: () => void }) {
  const { createUser, userLoading, getUsers, backendUrl } = useUserStore();
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    type: "admin" as "super-admin" | "admin" | "employee",
    phone: "",
    role: "",
  });

  const [roles, setRoles] = useState<{ _id: string; name: string }[]>([]);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const { data } = await axios.get(`${backendUrl}/api/role/frontend/list`, {
          withCredentials: true,
        });
        if (data.success) {
          setRoles(data.data);
          if (data.data.length > 0 && formData.type === "employee") {
            setFormData((prev) => ({ ...prev, role: data.data[0]._id }));
          }
        }
      } catch (error) {
        console.error("Failed to fetch roles", error);
      }
    };
    if (backendUrl) {
      fetchRoles();
    }
  }, [backendUrl]);

  useEffect(() => {
    if (formData.type === "employee" && roles.length > 0 && !formData.role) {
      setFormData((prev) => ({ ...prev, role: roles[0]._id }));
    }
  }, [formData.type, roles]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.type === "employee" && !formData.role) {
      toast.error("Please select a role for the employee.");
      return;
    }

    try {
      await createUser(formData);
      setFormData({
        name: "",
        email: "",
        password: "",
        type: "admin",
        phone: "",
        role: roles.length > 0 ? roles[0]._id : "",
      });
      getUsers();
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
        <label className="block text-sm text-white/60 mb-2">Name <span className="text-red-500">*</span></label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className={inputClass}
          placeholder="John Doe"
        />
      </div>
      <div>
        <label className="block text-sm text-white/60 mb-2">Email <span className="text-red-500">*</span></label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className={inputClass}
          placeholder="john@example.com"
        />
      </div>
      <div>
        <label className="block text-sm text-white/60 mb-2">Password <span className="text-red-500">*</span></label>
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            className={`${inputClass} pr-12`}
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition cursor-pointer"
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-white/60 mb-2">Type <span className="text-red-500">*</span></label>
          <select
            name="type"
            value={formData.type}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="admin" className="bg-[#12151c]">Admin</option>
            <option value="employee" className="bg-[#12151c]">Employee</option>
          </select>
        </div>
        <div>
          <label className="block text-sm text-white/60 mb-2">Phone</label>
          <input
            type="text"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className={inputClass}
            placeholder="+1 234 567 890"
          />
        </div>
      </div>

      {formData.type === "employee" && (
        <div>
          <label className="block text-sm text-white/60 mb-2">Role <span className="text-red-500">*</span></label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            required={formData.type === "employee"}
            className={inputClass}
          >
            <option value="" disabled className="bg-[#12151c]">
              {roles.length === 0 ? "No roles available" : "Select a role"}
            </option>
            {roles.map((role) => (
              <option key={role._id} value={role._id} className="bg-[#12151c]">
                {role.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex gap-3 mt-8 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="w-full px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition cursor-pointer text-white"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={userLoading}
          className="w-full px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer disabled:opacity-70"
        >
          {userLoading ? "Creating..." : "Create User"}
        </button>
      </div>
    </form>
  );
}
