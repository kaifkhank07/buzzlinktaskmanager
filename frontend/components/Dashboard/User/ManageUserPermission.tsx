"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useUserStore } from "@/context/UserContext";

interface Permission {
    _id: string;
    name: string;
    code: string;
    module: string;
}

interface Props {
    userId: string;
    onClose: () => void;
}

export default function ManageUserPermission({
    userId,
    onClose,
}: Props) {
    const { backendUrl } = useUserStore();

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [permissions, setPermissions] = useState<
        Record<string, Permission[]>
    >({});

    const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

    useEffect(() => {
        if (backendUrl) {
            fetchData();
        }
    }, [backendUrl]);

    const fetchData = async () => {
        try {
            setLoading(true);

            const [permissionRes, userRes] = await Promise.all([
                axios.get(
                    `${backendUrl}/api/permission/frontend/group-by-module`,
                    {
                        withCredentials: true,
                    }
                ),
                axios.get(
                    `${backendUrl}/api/permission/frontend/${userId}`,
                    {
                        withCredentials: true,
                    }
                ),
            ]);

            if (permissionRes.data.success) {
                setPermissions(permissionRes.data.data);
            }

            if (userRes.data.success) {
                setSelectedPermissions(userRes.data.data);
            }
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ||
                "Failed to load permissions."
            );
        } finally {
            setLoading(false);
        }
    };

    const togglePermission = (permissionId: string) => {
        setSelectedPermissions((prev) =>
            prev.includes(permissionId)
                ? prev.filter((id) => id !== permissionId)
                : [...prev, permissionId]
        );
    };

    const toggleModule = (
        modulePermissions: Permission[]
    ) => {
        const ids = modulePermissions.map((p) => p._id);

        const allSelected = ids.every((id) =>
            selectedPermissions.includes(id)
        );

        if (allSelected) {
            setSelectedPermissions((prev) =>
                prev.filter((id) => !ids.includes(id))
            );
        } else {
            setSelectedPermissions((prev) => [
                ...new Set([...prev, ...ids]),
            ]);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);

            const { data } = await axios.put(
                `${backendUrl}/api/permission/frontend/${userId}`,
                {
                    permissions: selectedPermissions,
                },
                {
                    withCredentials: true,
                }
            );

            toast.success(data.message);
            onClose();
        } catch (error: any) {
            toast.error(
                error.response?.data?.message ||
                "Failed to update permissions."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="py-12 text-center text-zinc-400">
                Loading permissions...
            </div>
        );
    }

    const groupedPermissions = permissions;

    return (
        <div className="space-y-6 mt-4">
            {/* Table UI */}
            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#12151c]/50 backdrop-blur-md">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-white/10 bg-white/[0.02] text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                            <th className="py-3 px-4">Module Name</th>
                            <th className="py-3 px-4 text-center">Create</th>
                            <th className="py-3 px-4 text-center">Edit</th>
                            <th className="py-3 px-4 text-center">Delete</th>
                            <th className="py-3 px-4 text-center">Select All</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {Object.entries(groupedPermissions).map(([module, modulePermissions]) => {
                            const createPerm = modulePermissions.find((p) => {
                                const c = p.code.toLowerCase();
                                const n = p.name.toLowerCase();
                                return c.includes("create") || c.includes("add") || n.includes("create") || n.includes("add");
                            });
                            const editPerm = modulePermissions.find((p) => {
                                const c = p.code.toLowerCase();
                                const n = p.name.toLowerCase();
                                return c.includes("edit") || c.includes("update") || n.includes("edit") || n.includes("update");
                            });
                            const deletePerm = modulePermissions.find((p) => {
                                const c = p.code.toLowerCase();
                                const n = p.name.toLowerCase();
                                return c.includes("delete") || c.includes("remove") || n.includes("delete") || n.includes("remove");
                            });

                            const allSelected = modulePermissions.every((p) =>
                                selectedPermissions.includes(p._id)
                            );

                            return (
                                <tr key={module} className="hover:bg-white/[0.01] transition-colors">
                                    <td className="py-4 px-4 font-medium text-white text-sm capitalize">
                                        {module}
                                    </td>
                                    <td className="py-4 px-4 text-center">
                                        {createPerm ? (
                                            <input
                                                type="checkbox"
                                                checked={selectedPermissions.includes(createPerm._id)}
                                                onChange={() => togglePermission(createPerm._id)}
                                                className="h-4 w-4 rounded border-white/10 bg-white/[0.05] text-indigo-600 focus:ring-indigo-500 focus:ring-offset-[#12151c] transition cursor-pointer"
                                            />
                                        ) : (
                                            <span className="text-zinc-600">-</span>
                                        )}
                                    </td>
                                    <td className="py-4 px-4 text-center">
                                        {editPerm ? (
                                            <input
                                                type="checkbox"
                                                checked={selectedPermissions.includes(editPerm._id)}
                                                onChange={() => togglePermission(editPerm._id)}
                                                className="h-4 w-4 rounded border-white/10 bg-white/[0.05] text-indigo-600 focus:ring-indigo-500 focus:ring-offset-[#12151c] transition cursor-pointer"
                                            />
                                        ) : (
                                            <span className="text-zinc-600">-</span>
                                        )}
                                    </td>
                                    <td className="py-4 px-4 text-center">
                                        {deletePerm ? (
                                            <input
                                                type="checkbox"
                                                checked={selectedPermissions.includes(deletePerm._id)}
                                                onChange={() => togglePermission(deletePerm._id)}
                                                className="h-4 w-4 rounded border-white/10 bg-white/[0.05] text-indigo-600 focus:ring-indigo-500 focus:ring-offset-[#12151c] transition cursor-pointer"
                                            />
                                        ) : (
                                            <span className="text-zinc-600">-</span>
                                        )}
                                    </td>
                                    <td className="py-4 px-4 text-center">
                                        <input
                                            type="checkbox"
                                            checked={allSelected}
                                            onChange={() => toggleModule(modulePermissions)}
                                            className="h-4 w-4 rounded border-white/10 bg-white/[0.05] text-indigo-600 focus:ring-indigo-500 focus:ring-offset-[#12151c] transition cursor-pointer"
                                        />
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Original Card UI Commented Out */}
            {/* <div className="space-y-6">
                Object.entries(groupedPermissions).map(([module, permissions]) => (
                    <div
                        key={module}
                        className="border border-white/10 rounded-xl p-4 bg-white/[0.02]"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-white">
                                {module}
                            </h3>

                            <label className="flex items-center gap-2 text-sm cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={permissions.every((p) =>
                                        selectedPermissions.includes(p._id)
                                    )}
                                    onChange={() => toggleModule(permissions)}
                                    className="h-4 w-4"
                                />
                                <span>Select All</span>
                            </label>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {permissions.map((permission) => (
                                <label
                                    key={permission._id}
                                    className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 cursor-pointer hover:bg-white/[0.06]"
                                >
                                    <input
                                        type="checkbox"
                                        checked={selectedPermissions.includes(permission._id)}
                                        onChange={() => togglePermission(permission._id)}
                                        className="h-4 w-4"
                                    />

                                    <div>
                                        <p className="text-white text-sm">
                                            {permission.name}
                                        </p>

                                        <p className="text-xs text-zinc-500">
                                            {permission.code}
                                        </p>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            */}

            <div className="flex justify-end gap-3 pt-6 border-t border-white/10">
                <button
                    onClick={onClose}
                    className="px-5 py-2 rounded-lg border border-white/10 hover:bg-white/5"
                >
                    Cancel
                </button>

                <button
                    disabled={saving}
                    onClick={handleSave}
                    className="px-5 py-2 rounded-lg bg-white text-black font-medium disabled:opacity-50"
                >
                    {saving ? "Saving..." : "Save Permissions"}
                </button>
            </div>
        </div>
    );
}