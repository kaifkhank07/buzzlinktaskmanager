"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Dot } from "lucide-react";
import ModalWithoutBg from "../Dashboard/Utils/Modal";
import { useAssets } from "@/data/assets";

const features = [
  "Task Planning",
  "Kanban Boards",
  "Priority Tracking",
  "Team Collaboration",
  "Performance Analytics",
  "Secure Workspaces",
  "Support",
];

export default function Hero() {
  // const { video1 } = useAssets();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lockSurveyModal, setLockSurveyModal] = useState(false);
  return (
    <section className="relative w-full flex flex-col overflow-hidden bg-[#090A0C] px-4 py-20 pt-32 text-white min-h-screen sm:px-6 md:pt-36 lg:px-16 lg:pt-48">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#1b1f3a_0%,#090A0C_50%)]" />

      {/* Background Video */}
      {/* <div className="absolute inset-0 opacity-80">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="h-full w-full object-cover mix-blend-lighten"
        >
          <source src={video1} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-black/30" />
      </div> */}

      {/* Bottom Fade */}
      {/* <div className="pointer-events-none absolute bottom-0 left-0 z-10 h-[220px] w-full bg-gradient-to-b from-transparent to-[#090A0C] sm:h-[260px] lg:h-[340px]" /> */}

      <div className="relative z-10 mx-auto flex flex-1 w-full max-w-7xl flex-col space-y-5 lg:px-8">
        {/* Heading */}
        <h3 className="max-w-[240px] bg-gradient-to-br from-white via-[#d5d8f6] to-[#fdf7fe] bg-clip-text text-3xl leading-[1.1] text-transparent sm:max-w-xl sm:text-5xl md:max-w-2xl md:text-6xl lg:max-w-3xl lg:text-7xl font-semibold tracking-tight">
          Task Management, Reimagined for modern teams
        </h3>

        {/* Description */}
        <p className="max-w-[260px] text-sm leading-relaxed text-gray-400 sm:max-w-md sm:text-base md:max-w-lg md:text-lg lg:mb-6">
          Streamline your projects, assign tasks, track progress, and collaborate seamlessly with your team.
        </p>

        {/* Call to Action Button */}
        {/* <div className="flex flex-wrap gap-4 z-20">
          <Link
            href="/dashboard"
            className="group flex items-center justify-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-indigo-500 hover:shadow-[0_0_20px_rgba(99,102,241,0.4)]"
          >
            Get Started
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div> */}

        {/* Hero Visual Space */}
        <div className="relative mt-8 flex flex-1 flex-col justify-end pb-8">
          {/* Bottom Features */}
          <div className="relative z-30 w-full overflow-hidden pb-2">
            <p className="mb-4 text-sm font-light tracking-tight text-gray-300 sm:text-base">
              Everything you need for a hassle-free task management experience:
            </p>

            <div className="relative overflow-x-auto overflow-y-hidden scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="flex min-w-max whitespace-nowrap">
                {features.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-start gap-2 text-sm font-semibold text-white sm:gap-3 sm:text-base"
                  >
                    <p>{item}</p>

                    {index !== features.length - 1 && (
                      <p className="mr-2">
                        <Dot size={18} className="text-white/70 sm:size-5" />
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


