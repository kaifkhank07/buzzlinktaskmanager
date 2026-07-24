"use client";

import React, { useEffect, useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import ProfileCard from "./ProfileCard";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/context/AuthContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const profile = useAuthStore((state) => state.profile);
  const authInitializing = useAuthStore((state) => state.authInitializing);
  const [mounted, setMounted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !authInitializing && !profile) {
      router.replace("/login");
    }
  }, [mounted, authInitializing, profile, router]);

  // wait until client hydration and auth initialization complete
  if (!mounted || authInitializing) return null;

  // after hydration if no token
  if (!profile) return null;

  return (
    <div className="min-h-screen bg-[#181A1B] text-white">
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      {/* Right Side */}
      <div className="lg:ml-64">
        <Header
          setSidebarOpen={setSidebarOpen}
          setProfileOpen={setProfileOpen}
          sidebarOpen={sidebarOpen}
        />

        {profileOpen && <ProfileCard setProfileOpen={setProfileOpen} />}

        <main className="mt-16">{children}</main>
      </div>
    </div>
  );
}
