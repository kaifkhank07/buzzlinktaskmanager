"use client";

import React, { useEffect, useState } from "react";
import { useBookingStore } from "@/context/BookingContext";
import { useResourceStore } from "@/context/ResourceContext";
import { useProjectStore } from "@/context/ProjectContext";

export default function CreateBooking({
  onClose,
}: {
  onClose: () => void;
}) {
  const {
    createBooking,
    bookingLoading,
    getBookings,
  } = useBookingStore();

  const { resources, getResources } = useResourceStore();
  const { projects, getProjects } = useProjectStore();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    resource: "",
    project: "",
    startTime: "",
    endTime: "",
    status: "approved" as "pending" | "approved" | "rejected",
  });

  useEffect(() => {
    getResources();
    getProjects();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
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
        resource: formData.resource === "" ? null : formData.resource,
      };
      await createBooking(payload);
      await getBookings();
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
          Booking Name <span className="text-red-500">*</span>
        </label>

        <input
          required
          name="name"
          value={formData.name}
          onChange={handleChange}
          className={inputClass}
          placeholder="Booking Name"
        />
      </div>

      <div>
        <label className="block text-sm text-white/60 mb-2">
          Description
        </label>

        <textarea
          rows={3}
          name="description"
          value={formData.description}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      {/* <div>
        <label className="block text-sm text-white/60 mb-2">
          Resource
        </label>

        <select
          name="resource"
          value={formData.resource}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="" className="bg-[#12151c]">
            No Resource
          </option>

          {resources.map((resource) => (
            <option
              key={resource._id}
              value={resource._id}
              className="bg-[#12151c]"
            >
              {resource.name}
            </option>
          ))}
        </select>
      </div> */}

      <div>
        <label className="block text-sm text-white/60 mb-2">
          Project <span className="text-red-500">*</span>
        </label>

        <select
          required
          name="project"
          value={formData.project}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="" className="bg-[#12151c]">
            Select Project
          </option>

          {projects.map((project) => (
            <option
              key={project._id}
              value={project._id}
              className="bg-[#12151c]"
            >
              {project.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">

        <div>
          <label className="block text-sm text-white/60 mb-2">
            Start Time
          </label>

          <input
            required
            type="datetime-local"
            name="startTime"
            value={formData.startTime}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-sm text-white/60 mb-2">
            End Time
          </label>

          <input
            required
            type="datetime-local"
            name="endTime"
            value={formData.endTime}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

      </div>

      {/* <div>
        <label className="block text-sm text-white/60 mb-2">
          Status
        </label>

        <select
          name="status"
          value={formData.status}
          onChange={handleChange}
          className={inputClass}
        >
          <option value="pending" className="bg-[#12151c]">
            Pending
          </option>

          <option value="approved" className="bg-[#12151c]">
            Approved
          </option>

          <option value="rejected" className="bg-[#12151c]">
            Rejected
          </option>
        </select>
      </div> */}

      <div className="flex gap-3 mt-8 pt-4 border-t border-white/5">

        <button
          type="button"
          onClick={onClose}
          className="w-full px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 text-white transition"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={bookingLoading}
          className="w-full px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition disabled:opacity-70"
        >
          {bookingLoading ? "Creating..." : "Create Booking"}
        </button>

      </div>

    </form>
  );
}