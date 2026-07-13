"use client";

import React, { useEffect, useState } from "react";
import {
    Calendar,
    Building2,
    User as UserIcon,
} from "lucide-react";

import Loading from "@/components/Dashboard/Utils/Loading";
import { useTaskStore } from "@/context/TaskContext";

interface Props {
    taskId: string;
}

export default function TaskStatus({ taskId }: Props) {
    const {
        currentTask,
        getTask,
        updateTaskStatus,
        taskLoading,
    } = useTaskStore();

    const [status, setStatus] = useState("");

    useEffect(() => {
        getTask(taskId);
    }, [taskId]);

    useEffect(() => {
        if (currentTask) {
            setStatus(currentTask.status);
        }
    }, [currentTask]);

    if (taskLoading || !currentTask) {
        return (
            <div className="flex justify-center py-20">
                <Loading />
            </div>
        );
    }

    const priorityColors = {
        low: "bg-blue-500/10 text-blue-500",
        medium: "bg-amber-500/10 text-amber-500",
        high: "bg-orange-500/10 text-orange-500",
        urgent: "bg-red-500/10 text-red-500",
    };

    const handleSubmit = async () => {
        if (status === currentTask.status) return;

        await updateTaskStatus(taskId, status);
        await getTask(taskId);
    };

    return (
        <div className="space-y-6">
            {/* Task Details */}
            {/* <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6">
                <h1 className="text-2xl font-bold text-white">
                    {currentTask.name}
                </h1>
                <div className="flex flex-wrap gap-4 mt-4 text-sm text-zinc-400">
                    <span
                        className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize ${priorityColors[currentTask.priority]}`}
                    >
                        {currentTask.priority} Priority
                    </span>
                    {currentTask.dueDate && (
                        <div className="flex items-center gap-1">
                            <Calendar size={15} />
                            <span>
                                Due {new Date(currentTask.dueDate).toLocaleDateString()}
                            </span>
                        </div>
                    )}
                    {currentTask.project &&
                        typeof currentTask.project === "object" && (
                            <div className="flex items-center gap-1">
                                <Building2 size={15} />
                                <span>{currentTask.project.name}</span>
                            </div>
                        )}
                    {currentTask.assignedTo &&
                        typeof currentTask.assignedTo === "object" && (
                            <div className="flex items-center gap-1">
                                <UserIcon size={15} />
                                <span>
                                    Assigned to {currentTask.assignedTo.name}
                                </span>
                            </div>
                        )}
                </div>

                {currentTask.description && (
                    <div className="mt-6 border-t border-white/5 pt-6">
                        <h3 className="mb-2 text-sm font-semibold text-white/80">
                            Description
                        </h3>
                        <p className="whitespace-pre-wrap text-sm text-zinc-300">
                            {currentTask.description}
                        </p>
                    </div>
                )}

            </div> */}

            {/* Status Update */}
            <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6">
                {/* <h2 className="text-lg font-semibold text-white mb-5">
                    Update Task Status
                </h2> */}
                <div className="grid grid-cols-1 md:grid-cols-10 gap-4 items-end">
                    <div className="md:col-span-8">
                        <label className="block text-sm text-zinc-400 mb-2">
                            Status
                        </label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-white outline-none"
                        >
                            <option value="to-do" className="bg-[#12151c]">
                                To Do
                            </option>
                            <option value="in-progress" className="bg-[#12151c]">
                                In Progress
                            </option>
                            <option value="review" className="bg-[#12151c]">
                                Review
                            </option>
                            <option value="completed" className="bg-[#12151c]">
                                Completed
                            </option>
                        </select>
                    </div>

                    <div className="md:col-span-2">
                        <button
                            onClick={handleSubmit}
                            disabled={status === currentTask.status}
                            className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Update
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}