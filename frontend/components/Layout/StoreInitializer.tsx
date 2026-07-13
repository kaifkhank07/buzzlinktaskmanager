"use client";

import React, { useEffect } from "react";
import { useAuthStore } from "@/context/AuthContext";

export default function StoreInitializer() {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  useEffect(() => {
    initializeAuth();
  }, []);

  return null;
}
