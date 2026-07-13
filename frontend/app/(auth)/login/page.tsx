"use client";

import React, { useEffect } from "react";
import Login from "@/components/Auth/Login";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/context/AuthContext";

export default function page() {
  const router = useRouter();
  const profile = useAuthStore((state) => state.profile);

  useEffect(() => {
    if (profile) {
      router.replace("/dashboard");
    }
  }, [profile, router]);

  if (profile) return null;

  return <Login />;
}
