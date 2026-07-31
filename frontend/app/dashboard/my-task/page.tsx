"use client";

import React, { useState } from "react";
import MyTaskList from "@/components/Dashboard/Task/MyTaskList";
import MyTaskKanbanList from "@/components/Dashboard/Task/MyTaskKanbanList";
import MyTaskCalendar from "@/components/Dashboard/Task/MyTaskCalendar";

export default function MyTasksPage() {
  const [selectedView, setSelectedView] = useState<"kanban" | "table" | "calendar">("kanban");
  const [refreshKey, setRefreshKey] = useState(0);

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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 px-6 pt-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            My Tasks
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-1">
            View and manage tasks assigned specifically to you.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap justify-between sm:justify-end items-center gap-3 w-full sm:w-auto">
          <div className="flex items-end self-start sm:self-auto h-full w-full sm:w-auto">
            <div className="flex rounded-xl bg-white/[0.03] p-1 border border-white/10 w-full sm:w-auto h-11 sm:h-auto items-center">
              <button
                onClick={() => setSelectedView("kanban")}
                className={`rounded-lg px-4 py-2.5 sm:py-2 text-sm font-semibold transition cursor-pointer flex-1 sm:flex-none flex items-center justify-center h-9 sm:h-auto ${
                  selectedView === "kanban"
                    ? "bg-white text-black"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Kanban
              </button>
              <button
                onClick={() => setSelectedView("table")}
                className={`rounded-lg px-4 py-2.5 sm:py-2 text-sm font-semibold transition cursor-pointer flex-1 sm:flex-none flex items-center justify-center h-9 sm:h-auto ${
                  selectedView === "table"
                    ? "bg-white text-black"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Table
              </button>
              <button
                onClick={() => setSelectedView("calendar")}
                className={`rounded-lg px-4 py-2.5 sm:py-2 text-sm font-semibold transition cursor-pointer flex-1 sm:flex-none flex items-center justify-center h-9 sm:h-auto ${
                  selectedView === "calendar"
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
          <MyTaskList refreshKey={refreshKey} />
        )}
        {selectedView === "kanban" && (
          <MyTaskKanbanList refreshKey={refreshKey} />
        )}
        {selectedView === "calendar" && (
          <MyTaskCalendar refreshKey={refreshKey} />
        )}
      </div>
    </section>
  );
}
