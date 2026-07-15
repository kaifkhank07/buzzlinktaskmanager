"use client";

import React, { useState } from "react";
import ListTask from "@/components/Dashboard/Task/ListTask";
import TaskKanbanList from "@/components/Dashboard/Task/TaskKanbanList";
import TaskCalendar from "@/components/Dashboard/Task/TaskCalendar";
import { Plus } from "lucide-react";
import Modal from "@/components/Dashboard/Utils/Modal";
import CreateTask from "@/components/Dashboard/Task/CreateTask";

export default function TasksPage() {
  const [selectedView, setSelectedView] = useState<"kanban" | "table" | "calendar">("kanban");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <section className="min-h-screen bg-[#0c0f14] text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 px-6 pt-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Tasks
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-1">
            Manage all team tasks.
          </p>
        </div>

        <div className="flex justify-end items-center gap-3">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-black transition hover:bg-white/90 cursor-pointer"
          >
            <Plus size={18} />
            <span>Add Task</span>
          </button>

          <div className="flex items-end self-start sm:self-auto h-full">
            <div className="flex rounded-xl bg-white/[0.03] p-1 border border-white/10">
              <button
                onClick={() => setSelectedView("kanban")}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${selectedView === "kanban"
                    ? "bg-white text-black"
                    : "text-zinc-400 hover:text-white"
                  }`}
              >
                Kanban
              </button>
              <button
                onClick={() => setSelectedView("table")}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${selectedView === "table"
                    ? "bg-white text-black"
                    : "text-zinc-400 hover:text-white"
                  }`}
              >
                Table
              </button>
              <button
                onClick={() => setSelectedView("calendar")}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${selectedView === "calendar"
                    ? "bg-white text-black"
                    : "text-zinc-400 hover:text-white"
                  }`}
              >
                Calendar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Views */}
      <div>
        {selectedView === "table" && (
          <ListTask refreshKey={refreshKey} />
        )}
        {selectedView === "kanban" && (
          <TaskKanbanList refreshKey={refreshKey} />
        )}
        {selectedView === "calendar" && (
          <TaskCalendar refreshKey={refreshKey} />
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Task"
      >
        <CreateTask
          onClose={() => {
            setIsCreateModalOpen(false);
            triggerRefresh();
          }}
        />
      </Modal>
    </section>
  );
}
