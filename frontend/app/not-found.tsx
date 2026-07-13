"use client";

import React from "react";
import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";

export default function Notfound() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-6 py-10 text-white">
      {/* BACKGROUND */}
      <div className="absolute inset-0 overflow-hidden">
        {/* TOP GLOW */}
        <div className="absolute right-[10%] top-[5%] h-[420px] w-[420px] rounded-full bg-violet-500/30 blur-[140px]" />

        {/* BOTTOM GLOW */}
        <div className="absolute bottom-[0%] left-[10%] h-[350px] w-[350px] rounded-full bg-orange-500/20 blur-[120px]" />

        {/* GRID */}
        <div className="absolute inset-0 opacity-[0.05] [background-image:radial-gradient(#ffffff_1px,transparent_1px)] [background-size:3px_3px]" />
      </div>

      {/* CONTENT */}
      <div className="relative z-10 mx-auto max-w-3xl text-center">
        {/* 404 */}
        <h1 className="bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-[120px] font-black leading-none tracking-[-8px] text-transparent sm:text-[180px]">
          404
        </h1>

        {/* TITLE */}
        <h2 className="mt-4 text-3xl font-semibold tracking-[-2px] sm:text-5xl">
          Page not found
        </h2>

        {/* DESCRIPTION */}
        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          The page you are looking for does not exist or may have been moved.
        </p>

        {/* BUTTONS */}
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          {/* HOME */}
          <Link
            href="/"
            className="group flex h-12 items-center justify-center gap-2 rounded-full bg-white px-8 text-sm font-semibold text-black transition-all duration-300 hover:scale-[1.03]"
          >
            <Home className="h-4 w-4" />
            Go Home
          </Link>

          {/* BACK */}
          <button
            onClick={() => window.history.back()}
            className="flex h-12 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-8 text-sm font-medium text-white transition-all duration-300 hover:border-white/20 hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>
      </div>
    </section>
  );
}
