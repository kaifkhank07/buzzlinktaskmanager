"use client";

import React from "react";
import TaskStatus from "./TaskStatus";
import TaskComments from "./TaskComments";

interface TaskDialogProps {
    taskId: string;
    type: "status" | "comments";
    onClose: () => void;
}

export default function TaskDialog({
    taskId,
    type,
    onClose,
}: TaskDialogProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="relative w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl border border-white/10 bg-[#0f1117] shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
                    <h2 className="text-xl font-semibold text-white">
                        {type === "status"
                            ? "Update Task Status"
                            : "Task Comments"}
                    </h2>

                    <button
                        onClick={onClose}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-white/10 hover:text-white"
                    >
                        ✕
                    </button>
                </div>

                {/* Body */}
                <div className="max-h-[calc(90vh-80px)] overflow-y-auto p-6 scrollbar-hide">
                    {type === "status" ? (
                        <TaskStatus taskId={taskId} />
                    ) : (
                        <TaskComments taskId={taskId} />
                    )}
                </div>
            </div>

            {/* Close on backdrop click */}
            <div
                className="fixed inset-0 -z-10"
                onClick={onClose}
            />
        </div>
    );
}