"use client"

import React from "react";
import { motion } from "framer-motion";

interface PageHeroProps {
  title: string;
  breadcrumb: string;
}

export default function PageHero({ title, breadcrumb }: PageHeroProps) {
  return (
    <section className="relative w-full flex flex-col overflow-hidden bg-[#090A0C] px-4 py-20 pt-32 text-white sm:px-6 md:pt-36 lg:px-16 lg:pt-48">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#1b1f3a_0%,#090A0C_50%)]" />

      {/* Bottom Fade */}
      <div className="pointer-events-none absolute bottom-0 left-0 z-10 h-[120px] w-full bg-gradient-to-b from-transparent to-[#090A0C] sm:h-[160px] lg:h-[200px]" />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center justify-center space-y-5 lg:px-8 text-center min-h-[30vh]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex flex-col items-center justify-center space-y-4"
        >
          {/* Breadcrumb */}
          <p className="text-sm font-medium tracking-wide text-gray-400 sm:text-base build-medium uppercase tracking-widest">
            {breadcrumb}
          </p>

          {/* Heading */}
          <h1 className="bg-gradient-to-br from-white via-[#d5d8f6] to-[#fdf7fe] bg-clip-text text-4xl leading-[1.2] text-transparent sm:text-5xl md:text-6xl lg:text-7xl build-bold font-semibold">
            {title}
          </h1>
        </motion.div>
      </div>
    </section>
  );
}
