"use client";

import React, { useEffect, useState } from "react";
import Loading from "@/components/Dashboard/Utils/Loading";
import { useBookingStore } from "@/context/BookingContext";
import { useProjectStore } from "@/context/ProjectContext";
import { useResourceStore } from "@/context/ResourceContext";

const formatToLocalDatetime = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "";
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function EditBooking({
    bookingId,
    onClose,
}: {
    bookingId: string;
    onClose: () => void;
}) {
    const {
        bookingLoading,
        getBooking,
        updateBooking,
        getBookings,
    } = useBookingStore();

    const { resources, getResources } = useResourceStore();
    const { projects, getProjects } = useProjectStore();

    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        resource: "",
        project: "",
        startTime: "",
        endTime: "",
        status: "pending",
    });

    useEffect(() => {
        const init = async () => {
            await Promise.all([
                getResources(),
                getProjects(),
            ]);

            const res = await getBooking(bookingId);

            if (res?.data) {
                const booking = res.data;

                setFormData({
                    name: booking.name || "",
                    description: booking.description || "",
                    resource:
                        (typeof booking.resource === "object" && booking.resource !== null)
                            ? booking.resource?._id
                            : booking.resource || "",
                    project:
                        typeof booking.project === "object"
                            ? booking.project?._id
                            : booking.project || "",
                    startTime: formatToLocalDatetime(booking.startTime),
                    endTime: formatToLocalDatetime(booking.endTime),
                    status: booking.status,
                });
            }

            setLoading(false);
        };

        init();
    }, [bookingId]);

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
    ) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const payload: any = {
                ...formData,
                resource: formData.resource === "" ? null : formData.resource,
            };
            await updateBooking(bookingId, payload);
            await getBookings();
            onClose();
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) {
        return (
            <div className="py-10">
                <Loading />
            </div>
        );
    }

    const inputClass =
        "w-full px-4 py-3 border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20";

    return (
        <form onSubmit={handleUpdate} className="space-y-4 mt-4">

            <div>
                <label className="block text-sm text-white/60 mb-2">
                    Booking Name
                </label>

                <input
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClass}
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
                    Project
                </label>

                <select
                    name="project"
                    value={formData.project}
                    onChange={handleChange}
                    className={inputClass}
                >
                    <option value="" className="bg-[#12151c]">
                        No Project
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

                <input
                    type="datetime-local"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleChange}
                    className={inputClass}
                />

                <input
                    type="datetime-local"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleChange}
                    className={inputClass}
                />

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
                    className="w-full px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 text-white"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={bookingLoading}
                    className="w-full px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 disabled:opacity-70"
                >
                    {bookingLoading ? "Updating..." : "Update Booking"}
                </button>

            </div>

        </form>
    );
}