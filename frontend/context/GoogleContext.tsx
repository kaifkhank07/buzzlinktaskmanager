"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";

interface GoogleStore {
  backendUrl: string;

  googleLoading: boolean;
  setGoogleLoading: (loading: boolean) => void;

  connected: boolean;
  email: string | null;

  getConnectionStatus: () => Promise<any>;
  connectGoogle: () => Promise<void>;
  disconnectGoogle: () => Promise<any>;
}

export const useGoogleStore = create<GoogleStore>((set, get) => ({
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",

  googleLoading: false,

  setGoogleLoading: (googleLoading) =>
    set({ googleLoading }),

  connected: false,
  email: null,

  // GET CONNECTION STATUS
  getConnectionStatus: async () => {
    try {
      get().setGoogleLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/google/frontend/status`,
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        set({
          connected: data.connected,
          email: data.email,
        });
      }

      return data;
    } catch (error: any) {
      set({
        connected: false,
        email: null,
      });

      toast.error(
        error.response?.data?.message ||
          "Failed to fetch Google connection status."
      );

      throw error;
    } finally {
      get().setGoogleLoading(false);
    }
  },

  // CONNECT GOOGLE
  connectGoogle: async () => {
    try {
      get().setGoogleLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/google/frontend/connect`,
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to connect Google."
      );

      throw error;
    } finally {
      get().setGoogleLoading(false);
    }
  },

  // DISCONNECT GOOGLE
  disconnectGoogle: async () => {
    try {
      get().setGoogleLoading(true);

      const { data } = await axios.delete(
        `${get().backendUrl}/api/google/frontend/disconnect`,
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        toast.success(data.message);

        set({
          connected: false,
          email: null,
        });
      }

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to disconnect Google."
      );

      throw error;
    } finally {
      get().setGoogleLoading(false);
    }
  },
}));