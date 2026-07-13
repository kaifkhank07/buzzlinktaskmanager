"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";

export interface User {
  _id: string;
  userId: string;
  name: string;
  email: string;
  type: "super-admin" | "admin" | "employee";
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
  setLoading: (loading: boolean) => void;

  profile: User | null;
  setProfile: (profile: User | null) => void;

  myCustomerId: string | null;

  initializeAuth: () => Promise<void>;

  login: (data: LoginData) => Promise<boolean>;
  fetchProfile: () => Promise<void>;
  updateProfile: (data: UpdateProfileData) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",

  loading: false,
  setLoading: (loading) => set({ loading }),

  profile: null,
  // setProfile: (profile) => set({ profile }),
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
      await get().fetchProfile();
    } catch {
      set({
        profile: null,
      });
    }
  },

  // LOGIN
  login: async (data) => {
    try {
      get().setLoading(true);

      const response = await axios.post(
        `${get().backendUrl}/api/user/login`,
        data,
        {
          withCredentials: true,
        }
      );

      if (response.data.success) {
        get().setProfile(response.data.data);
        toast.success(response.data.message);
        return true;
      }

      toast.error(response.data.message);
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
      const response = await axios.get(
        `${get().backendUrl}/api/user/profile`,
        {
          withCredentials: true,
        }
      );

      if (response.data.success) {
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

      const response = await axios.put(
        `${get().backendUrl}/api/user/profile`,
        data,
        {
          withCredentials: true,
        }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        await get().fetchProfile();
      } else {
        toast.error(response.data.message);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      get().setLoading(false);
    }
  },

  // LOGOUT
  logout: async () => {
    try {
      await axios.post(
        `${get().backendUrl}/api/user/logout`,
        {},
        {
          withCredentials: true,
        }
      );
    } catch (_) { }
    set({
      profile: null,
      myCustomerId: null,
    });

    toast.success("Logged out successfully");
  },
}));