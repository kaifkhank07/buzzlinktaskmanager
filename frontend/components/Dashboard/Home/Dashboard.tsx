"use client";

import React from "react";
import { useAuthStore } from "@/context/AuthContext";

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

      <div className="max-w-6xl mx-auto py-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
      </div>
    </section>
  );
}


