"use client";

import { create } from "zustand";
import { toast } from "react-toastify";
import api from "@/lib/api";

export interface Permission {
  _id: string;
  name: string;
  code: string;
  module: string;
}

export interface User {
  _id: string;
  userId: string;
  name: string;
  email: string;
  type: "super-admin" | "admin" | "employee";
  permissions: Permission[];
  phone?: string;

  customer?: {
    _id: string;
    customerId: string;
    name: string;
  } | null;

  department?: {
    _id: string;
    name: string;
  } | null;

  role?: {
    _id: string;
    name: string;
  } | null;

  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface UpdateProfileData {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
}

interface AuthStore {
  backendUrl: string;

  loading: boolean;
  authInitializing: boolean;
  setLoading: (loading: boolean) => void;

  profile: User | null;
  setProfile: (profile: User | null) => void;

  myCustomerId: string | null;

  initializeAuth: () => Promise<void>;
  refreshSession: () => Promise<boolean>;

  hasPermission: (code: string) => boolean;
  // hasAnyPermission: (codes: string[]) => boolean;
  // hasAllPermissions: (codes: string[]) => boolean;

  login: (data: LoginData) => Promise<boolean>;
  fetchProfile: () => Promise<void>;
  updateProfile: (data: UpdateProfileData) => Promise<void>;
  logout: () => Promise<void>;
  logoutAllDevices: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",

  loading: false,
  authInitializing: true,
  setLoading: (loading) => set({ loading }),

  profile: null,
  setProfile: (profile) =>
    set({
      profile,
      myCustomerId:
        typeof profile?.customer === "string"
          ? profile.customer
          : profile?.customer?._id || null,
    }),

  myCustomerId: null,

  initializeAuth: async () => {
    try {
      set({ authInitializing: true });
      await get().fetchProfile();
    } catch {
      set({ profile: null });
    } finally {
      set({ authInitializing: false });
    }
  },

  // REFRESH SESSION
  refreshSession: async () => {
    try {
      const response = await api.post("/api/user/frontend/refresh", {});
      if (response.data?.success) {
        await get().fetchProfile();
        return true;
      }
      return false;
    } catch {
      set({ profile: null, myCustomerId: null });
      return false;
    }
  },

  // CHECK IF USER HAS SPECIFIC PERMISSION
  hasPermission: (code) => {
    const profile = get().profile;

    if (!profile) return false;

    // Admin & Super Admin have full access
    if (
      profile.type === "super-admin" ||
      profile.type === "admin"
    ) {
      return true;
    }

    // Employee -> check assigned permissions
    return (
      profile.permissions?.some((p) => p.code === code) ?? false
    );
  },

  // // CHECK IF USER HAS ANY PERMISSION FROM THE GIVEN LIST
  // hasAnyPermission: (codes) => {
  //   const profile = get().profile;

  //   if (!profile) return false;

  //   if (
  //     profile.type === "super-admin" ||
  //     profile.type === "admin"
  //   ) {
  //     return true;
  //   }

  //   return (
  //     profile.permissions?.some((p) =>
  //       codes.includes(p.code)
  //     ) ?? false
  //   );
  // },

  // // CHECK IF USER HAS ALL PERMISSIONS
  // hasAllPermissions: (codes) => {
  //   const profile = get().profile;

  //   if (!profile) return false;

  //   if (
  //     profile.type === "super-admin" ||
  //     profile.type === "admin"
  //   ) {
  //     return true;
  //   }

  //   return codes.every((code) =>
  //     profile.permissions?.some(
  //       (p) => p.code === code
  //     )
  //   );
  // },

  // LOGIN
  login: async (data) => {
    try {
      get().setLoading(true);

      const response = await api.post("/api/user/frontend/login", data);

      if (response.data?.success) {
        get().setProfile(response.data.data);
        toast.success(response.data.message);
        return true;
      }

      toast.error(response.data?.message || "Login failed");
      return false;
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
      return false;
    } finally {
      get().setLoading(false);
    }
  },

  // FETCH PROFILE
  fetchProfile: async () => {
    try {
      get().setLoading(true);
      const response = await api.get("/api/user/frontend/profile");

      if (response.data?.success) {
        get().setProfile(response.data.data);
      }
    } catch (error: any) {
      set({ profile: null });
    } finally {
      get().setLoading(false);
    }
  },

  // UPDATE PROFILE
  updateProfile: async (data) => {
    try {
      get().setLoading(true);

      const response = await api.put("/api/user/frontend/profile", data);

      if (response.data?.success) {
        toast.success(response.data.message);
        await get().fetchProfile();
      } else {
        toast.error(response.data?.message);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      get().setLoading(false);
    }
  },

  // LOGOUT (CURRENT DEVICE)
  logout: async () => {
    try {
      await api.post("/api/user/frontend/logout", {});
    } catch (_) { }
    set({
      profile: null,
      myCustomerId: null,
    });

    toast.success("Logged out successfully");
  },

  // LOGOUT ALL DEVICES
  logoutAllDevices: async () => {
    try {
      await api.post("/api/user/frontend/logout-all", {});
    } catch (_) { }
    set({
      profile: null,
      myCustomerId: null,
    });

    toast.success("Logged out from all devices");
  },
}));