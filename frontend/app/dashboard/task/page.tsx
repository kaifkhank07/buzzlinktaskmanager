"use client";

import React, { useState } from "react";
import ListTask from "@/components/Dashboard/Task/ListTask";
import TaskKanbanList from "@/components/Dashboard/Task/TaskKanbanList";
import TaskCalendar from "@/components/Dashboard/Task/TaskCalendar";
import { Plus, Upload, Download, Loader2 } from "lucide-react";
import Modal from "@/components/Dashboard/Utils/Modal";
import CreateTask from "@/components/Dashboard/Task/CreateTask";
import ImportTaskModal from "@/components/Dashboard/Task/ImportTaskModal";
import { useTaskStore } from "@/context/TaskContext";

export default function TasksPage() {
  const { exportTasks, exportLoading, taskFilters } = useTaskStore();
  const [selectedView, setSelectedView] = useState<"kanban" | "table" | "calendar">("kanban");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleExportExcel = async () => {
    try {
      await exportTasks(taskFilters, "xlsx");
    } catch (err) {
      // Error handled by store toast
    }
  };

  return (
    <section
      className="min-h-screen bg-[#0c0f14] text-white"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
      }}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 px-4 sm:px-6 pt-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Tasks
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-1">
            Manage all team tasks.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap justify-between sm:justify-end items-center gap-3 w-full sm:w-auto">
          <button
            onClick={handleExportExcel}
            disabled={exportLoading}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 hover:bg-white/5 px-4 py-2.5 sm:py-2.5 font-semibold text-white transition hover:bg-white/5 cursor-pointer h-11 sm:h-auto w-full sm:w-auto text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exportLoading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download size={18} />
                <span>Export Excel</span>
              </>
            )}
          </button>

          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 hover:bg-white/5 px-4 py-2.5 sm:py-2.5 font-semibold text-white transition hover:bg-white/5 cursor-pointer h-11 sm:h-auto w-full sm:w-auto text-sm"
          >
            <Upload size={18} />
            <span>Import Tasks</span>
          </button>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 sm:py-2.5 font-semibold text-black transition hover:bg-white/90 cursor-pointer h-11 sm:h-auto w-full sm:w-auto text-sm"
          >
            <Plus size={18} />
            <span>Add Task</span>
          </button>

          <div className="flex items-end self-start sm:self-auto h-full w-full sm:w-auto">
            <div className="flex rounded-xl bg-white/[0.03] p-1 border border-white/10 w-full sm:w-auto h-11 sm:h-auto items-center">
              <button
                onClick={() => setSelectedView("kanban")}
                className={`rounded-lg px-4 py-2.5 sm:py-2 text-sm font-semibold transition cursor-pointer flex-1 sm:flex-none flex items-center justify-center h-9 sm:h-auto ${selectedView === "kanban"
                  ? "bg-white text-black"
                  : "text-zinc-400 hover:text-white"
                  }`}
              >
                Kanban
              </button>
              <button
                onClick={() => setSelectedView("table")}
                className={`rounded-lg px-4 py-2.5 sm:py-2 text-sm font-semibold transition cursor-pointer flex-1 sm:flex-none flex items-center justify-center h-9 sm:h-auto ${selectedView === "table"
                  ? "bg-white text-black"
                  : "text-zinc-400 hover:text-white"
                  }`}
              >
                Table
              </button>
              <button
                onClick={() => setSelectedView("calendar")}
                className={`rounded-lg px-4 py-2.5 sm:py-2 text-sm font-semibold transition cursor-pointer flex-1 sm:flex-none flex items-center justify-center h-9 sm:h-auto ${selectedView === "calendar"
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

      {/* Import Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        title="Import Tasks from Excel"
      >
        <ImportTaskModal
          onClose={() => {
            setIsImportModalOpen(false);
            triggerRefresh();
          }}
        />
      </Modal>
    </section>
  );
}
