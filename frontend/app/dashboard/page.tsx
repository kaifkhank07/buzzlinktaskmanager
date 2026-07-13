"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/context/AuthContext";
import Dashboard from "@/components/Dashboard/Home/Dashboard";

export default function page() {
  const router = useRouter();
  const profile = useAuthStore((state) => state.profile);

  useEffect(() => {
    if (!profile) {
      router.replace("/login");
    }
  }, [profile, router]);

  if (!profile) return null;

  return (
    <>
      <Dashboard />
    </>
  );
}
