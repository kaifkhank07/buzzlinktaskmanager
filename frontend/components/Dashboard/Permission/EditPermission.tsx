"use client";

import React, { useEffect, useState } from "react";
import { usePermissionStore } from "@/context/PermissionContext";

export default function EditPermission({
    permissionId,
    onClose,
}: {
    permissionId: string;
    onClose: () => void;
}) {
    const {
        getPermissionById,
        updatePermission,
        permissionLoading,
        getPermissions,
    } = usePermissionStore();

    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState({
        name: "",
        code: "",
        module: "project",
    });

    const modules = [
        "client",
        "project",
        "task",
        "user",
        "resource",
        "booking",
        "credential",
    ];

    const inputClass =
        "w-full px-4 py-3 border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20";

    useEffect(() => {
        fetchPermission();
    }, []);

    const fetchPermission = async () => {
        try {
            const res = await getPermissionById(permissionId);

            if (res?.success) {
                setFormData({
                    name: res.data.name,
                    code: res.data.code,
                    module: res.data.module,
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]:
                name === "code"
                    ? value.toLowerCase().replace(/\s+/g, "_")
                    : value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            await updatePermission(permissionId, formData);

            await getPermissions();

            onClose();
        } catch { }
    };

    if (loading) {
        return (
            <div className="py-10 text-center text-zinc-400">
                Loading permission...
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
            <div>
                <label className="block text-sm text-white/60 mb-2">
                    Permission Name <span className="text-red-500">*</span>
                </label>

                <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className={inputClass}
                />
            </div>

            <div>
                <label className="block text-sm text-white/60 mb-2">
                    Permission Code <span className="text-red-500">*</span>
                </label>

                <input
                    type="text"
                    name="code"
                    required
                    value={formData.code}
                    onChange={handleChange}
                    className={inputClass}
                />

                <p className="text-xs text-zinc-500 mt-2">
                    Spaces will automatically become underscores.
                </p>
            </div>

            <div>
                <label className="block text-sm text-white/60 mb-2">
                    Module <span className="text-red-500">*</span>
                </label>

                <select
                    name="module"
                    value={formData.module}
                    onChange={handleChange}
                    className={inputClass}
                >
                    {modules.map((module) => (
                        <option
                            key={module}
                            value={module}
                            className="bg-[#12151c]"
                        >
                            {module.charAt(0).toUpperCase() + module.slice(1)}
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex gap-3 pt-4">
                <button
                    type="button"
                    onClick={onClose}
                    className="w-full px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition cursor-pointer"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={permissionLoading}
                    className="w-full px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer disabled:opacity-60"
                >
                    {permissionLoading
                        ? "Updating..."
                        : "Update Permission"}
                </button>
            </div>
        </form>
    );
}