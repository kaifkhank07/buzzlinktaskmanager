"use client";

import React, { useState } from "react";
import { useClientStore } from "@/context/ClientContext";
import { toast } from "react-toastify";

export default function EditClient({ clientId, onClose }: { clientId: string; onClose: () => void }) {
  const { clients, updateClient, clientLoading, getClients } = useClientStore();

  const clientToEdit = clients.find((c) => c._id === clientId);

  const [formData, setFormData] = useState({
    name: clientToEdit?.name || "",
    email: clientToEdit?.email || "",
    phone: clientToEdit?.phone || "",
    contactPersonName: clientToEdit?.contactPerson?.name || "",
    contactPersonPhone: clientToEdit?.contactPerson?.phone || "",
    contactPersonEmail: clientToEdit?.contactPerson?.email || "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        contactPerson: formData.contactPersonName ? {
          name: formData.contactPersonName,
          phone: formData.contactPersonPhone,
          email: formData.contactPersonEmail,
        } : undefined,
      };

      await updateClient(clientId, payload);
      getClients();
      onClose();
    } catch (error) {
      console.error(error);
    }
  };

  const inputClass =
    "w-full px-4 py-3 border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 disabled:opacity-70";

  if (!clientToEdit) return <p className="text-zinc-400">Client not found.</p>;

  return (
    <form onSubmit={handleUpdate} className="space-y-4 mt-4">
      <div>
        <label className="block text-sm text-white/60 mb-2">Company / Client Name <span className="text-red-500">*</span></label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className={inputClass}
          placeholder="Acme Corp"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-white/60 mb-2">Email <span className="text-red-500">*</span></label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className={inputClass}
            placeholder="contact@acme.com"
          />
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

      <div>
        <label className="block text-sm text-white/60 mb-2">Contact Person Name <span className="text-red-500">*</span></label>
        <input
          type="text"
          name="contactPersonName"
          value={formData.contactPersonName}
          onChange={handleChange}
          required
          className={inputClass}
          placeholder="John Doe"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-white/60 mb-2">Contact Person Phone</label>
          <input
            type="text"
            name="contactPersonPhone"
            value={formData.contactPersonPhone}
            onChange={handleChange}
            className={inputClass}
            placeholder="+1 234 567 890"
          />
        </div>

        <div>
          <label className="block text-sm text-white/60 mb-2">Contact Person Email</label>
          <input
            type="email"
            name="contactPersonEmail"
            value={formData.contactPersonEmail}
            onChange={handleChange}
            className={inputClass}
            placeholder="john@example.com"
          />
        </div>
      </div>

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
          disabled={clientLoading}
          className="w-full px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer disabled:opacity-70"
        >
          {clientLoading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
