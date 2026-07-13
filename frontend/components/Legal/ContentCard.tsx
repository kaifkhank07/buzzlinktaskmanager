"use client";

import React from "react";
import { motion } from "framer-motion";

export default function ContentCard({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] p-6 shadow-2xl backdrop-blur-xl sm:p-8 md:p-10 transition-colors hover:bg-white/[0.04]"
    >
      <div className="relative z-10 text-gray-300 build-regular leading-relaxed space-y-4">
        {children}
      </div>
    </motion.div>
  );
}
