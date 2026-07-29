"use client";

import React, { useEffect, useRef } from "react";
import { Mail, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/context/AuthContext";

interface ProfileProps {
  setProfileOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function Profile({ setProfileOpen }: ProfileProps) {
  const profile = useAuthStore((state) => state.profile);
  const logout = useAuthStore((state) => state.logout);

  const router = useRouter();

  const profileRef = useRef<HTMLDivElement>(null);

  // Handle outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setProfileOpen]);

  return (
    <div
      ref={profileRef}
      className="fixed top-20 right-4 w-80 bg-[#222223] border border-white/10 rounded-xl shadow-2xl z-50"
    >
      {/* HEADER */}
      <div className="p-6 border-b border-white/10 space-y-4">
        <h2 className="text-lg font-bold text-white">Customer Profile</h2>

        <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4">
          {/* AVATAR */}
          <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white text-black flex items-center justify-center font-bold text-lg sm:text-xl capitalize">
            {profile?.name?.[0] || "C"}
          </div>

          {/* INFO */}
          <div className="flex-1 text-center sm:text-left min-w-0">
            <h3 className="font-semibold text-white text-lg capitalize truncate">
              {profile?.name || "Customer"}
            </h3>

            <div className="mt-1 flex items-center justify-center sm:justify-start gap-2 text-white/60 text-sm min-w-0">
              <Mail size={16} className="shrink-0" />
              <span className="truncate">{profile?.email}</span>
            </div>
          </div>
        </div>
      </div>

      {/* MENU */}
      <div className="p-4">
        <button
          onClick={() => {
            router.push("/dashboard/profile");
            setProfileOpen(false);
          }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center">
            <User size={20} />
          </div>

          <div className="text-left">
            <p className="font-semibold text-white text-sm">My Profile</p>
            <p className="text-white/50 text-xs">Manage Profile</p>
          </div>
        </button>
      </div>

      {/* LOGOUT */}
      <div className="p-4 pt-0">
        <button
          onClick={logout}
          className="w-full py-3 px-4 bg-white text-black rounded-xl hover:text-red-400 transition cursor-pointer"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}
