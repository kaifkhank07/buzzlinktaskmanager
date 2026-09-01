"use client";

import React, { useEffect, useState } from "react";
import MyTaskList from "@/components/Dashboard/Task/MyTaskList";
import MyTaskKanbanList from "@/components/Dashboard/Task/MyTaskKanbanList";
import MyTaskCalendar from "@/components/Dashboard/Task/MyTaskCalendar";
import MyReviewTaskList from "@/components/Dashboard/Task/MyReviewTaskList";
import { useTaskStore } from "@/context/TaskContext";

export default function MyTasksPage() {
  const [selectedView, setSelectedView] = useState<"kanban" | "table" | "calendar" | "review">("kanban");
  const [refreshKey, setRefreshKey] = useState(0);
  const {
    totalMyReviewedTasks,
    getMyReviewedTasks,
  } = useTaskStore();

  // Fetch review count when page loads
  useEffect(() => {
    getMyReviewedTasks({
      search: "",
      status: "review",
      dueDate: "",
      assignedDate: "",
      sortBy: "createdAt",
      order: "desc",
      assignedTo: "",
      page: 1,
      limit: 1,
    });
  }, [getMyReviewedTasks, refreshKey]);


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
            {selectedView === "review" ? "Reviewed By Me" : "My Tasks"}
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-1">
            {selectedView === "review"
              ? "View and manage tasks assigned to you for review."
              : "View and manage tasks assigned specifically to you."}
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap justify-between sm:justify-end items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() =>
              setSelectedView(
                selectedView === "review" ? "kanban" : "review"
              )
            }
            className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 sm:py-2.5 font-semibold transition cursor-pointer h-11 sm:h-auto w-full sm:w-auto text-sm ${selectedView === "review"
              ? "bg-white text-black hover:bg-white/90"
              : "border border-white/10 hover:bg-white/5 text-white"
              }`}
          >
            <span>Review Tasks</span>

            {totalMyReviewedTasks > 0 && (
              <span
                className={`min-w-6 h-6 px-1.5 flex items-center justify-center rounded-full text-xs font-bold ${selectedView === "review"
                  ? "bg-black text-white"
                  : "bg-amber-500 text-black"
                  }`}
              >
                {totalMyReviewedTasks}
              </span>
            )}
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
          <MyTaskList refreshKey={refreshKey} />
        )}
        {selectedView === "kanban" && (
          <MyTaskKanbanList refreshKey={refreshKey} />
        )}
        {selectedView === "calendar" && (
          <MyTaskCalendar refreshKey={refreshKey} />
        )}
        {selectedView === "review" && (
          <MyReviewTaskList refreshKey={refreshKey} />
        )}
      </div>
    </section>
  );
}
