"use client";

import React from "react";
import { useAuthStore } from "@/context/AuthContext";
import { LayoutDashboard } from "lucide-react";

export default function Dashboard() {
  const { profile } = useAuthStore();

  return (
    <section className="min-h-screen overflow-hidden bg-[#0c0f14] text-white">
      {/* HEADER */}
      <div className="relative z-10 border-b border-white/5 px-4 py-5 sm:px-6 items-center">
        <h2 className="text-2xl sm:text-3xl font-bold text-white">
          {`Hello ${profile?.name}!`}
        </h2>

        <p className="text-sm sm:text-base text-zinc-400">
          Manage users and tasks in one place.
        </p>
      </div>

      <div className="p-6">
        <div className="bg-[#12151c] border border-white/5 rounded-2xl py-16 flex flex-col items-center">
          <LayoutDashboard size={50} className="text-white/20 mb-4" />

          <p className="text-zinc-400">
            Dashboard data will be updated soon.
          </p>
        </div>
      </div>

    </section>
  );
}


