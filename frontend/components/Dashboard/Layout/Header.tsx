"use client";

import React from "react";
import { MenuIcon } from "lucide-react";
import { useAuthStore } from "@/context/AuthContext";

interface HeaderProps {
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setProfileOpen: React.Dispatch<React.SetStateAction<boolean>>;
  sidebarOpen: boolean;
}

export default function Header({
  setSidebarOpen,
  setProfileOpen,
  sidebarOpen,
}: HeaderProps) {
  const profile = useAuthStore((state) => state.profile);

  return (
    <header
      className={`
        fixed top-0 right-0 h-16 bg-[#181A1B] border-b border-white/10 z-30
        w-full left-0 transition-all duration-300
        lg:left-64 lg:w-[calc(100%-16rem)]
        ${sidebarOpen ? "ml-64" : "ml-0"} lg:ml-0
      `}
    >
      <div className="px-6 py-2 flex items-center justify-between lg:justify-end">
        {/* MOBILE MENU */}
        <div className="flex lg:hidden items-center gap-6">
          <MenuIcon
            size={24}
            className="text-white hover:text-white/70 cursor-pointer"
            onClick={() => setSidebarOpen((prev) => !prev)}
          />
        </div>

        {/* PROFILE */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => setProfileOpen((prev) => !prev)}
            className="w-11 h-11 rounded-full border border-white/10 overflow-hidden cursor-pointer"
          >
            <div className="w-full h-full bg-white text-black flex items-center justify-center font-bold capitalize">
              {profile?.name?.[0] || "U"}
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}
