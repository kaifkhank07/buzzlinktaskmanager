"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";

export interface Credential {
  _id: string;
  name: string;
  description: string;
  project?: {
    _id: string;
    name: string;
  } | string | null;
  username?: string;
  password?: string;
  url?: string;
  createdBy?: {
    _id: string;
    name: string;
    email: string;
  } | string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCredentialData {
  name: string;
  description?: string;
  project?: string;
  username?: string;
  password?: string;
  url?: string;
  createdBy?: string;
}

export interface CreateMultipleCredentialData {
  project: string;
  createdBy?: string;
  credentials: {
    name: string;
    description?: string;
    username?: string;
    password?: string;
    url?: string;
  }[];
}

interface CredentialStore {
  backendUrl: string;
  credentialLoading: boolean;
  setCredentialLoading: (loading: boolean) => void;
  credentials: Credential[];
  totalCredentials: number;
  currentCredential: Credential | null;

  createCredential: (formData: CreateCredentialData) => Promise<any>;
  createMultipleCredentials: (
    formData: CreateMultipleCredentialData
  ) => Promise<any>;
  getCredentials: (params?: Record<string, any>) => Promise<any>;
  getCredential: (credentialId: string) => Promise<any>;
  updateCredential: (credentialId: string, formData: Partial<CreateCredentialData>) => Promise<any>;
  deleteCredential: (credentialId: string) => Promise<any>;
}

export const useCredentialStore = create<CredentialStore>((set, get) => ({
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",
  credentialLoading: false,
  setCredentialLoading: (credentialLoading) => set({ credentialLoading }),
  credentials: [],
  totalCredentials: 0,
  currentCredential: null,

  createCredential: async (formData) => {
    try {
      get().setCredentialLoading(true);
      const { data } = await axios.post(
        `${get().backendUrl}/api/credential/frontend/create`,
        formData,
        { withCredentials: true }
      );
      if (data.success) {
        toast.success(data.message || "Credential created successfully");
      }
      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create credential");
      throw error;
    } finally {
      get().setCredentialLoading(false);
    }
  },

  createMultipleCredentials: async (formData) => {
    try {
      get().setCredentialLoading(true);

      const { data } = await axios.post(
        `${get().backendUrl}/api/credential/frontend/bulk-create`,
        formData,
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        toast.success(data.message || "Credentials created successfully");

        // Refresh credential list
        await get().getCredentials();
      }

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
        "Failed to create credentials"
      );
      throw error;
    } finally {
      get().setCredentialLoading(false);
    }
  },

  getCredentials: async (params = {}) => {
    try {
      get().setCredentialLoading(true);
      const { data } = await axios.get(
        `${get().backendUrl}/api/credential/frontend/list`,
        {
          params,
          withCredentials: true,
        }
      );
      if (data.success) {
        set({
          credentials: data.data,
          totalCredentials: data.total,
        });
      }
      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch credentials");
      throw error;
    } finally {
      get().setCredentialLoading(false);
    }
  },

  getCredential: async (credentialId) => {
    try {
      get().setCredentialLoading(true);
      const { data } = await axios.get(
        `${get().backendUrl}/api/credential/frontend/details/${credentialId}`,
        { withCredentials: true }
      );
      if (data.success) {
        set({ currentCredential: data.data });
      }
      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch credential details");
      throw error;
    } finally {
      get().setCredentialLoading(false);
    }
  },

  updateCredential: async (credentialId, formData) => {
    try {
      get().setCredentialLoading(true);
      const { data } = await axios.put(
        `${get().backendUrl}/api/credential/frontend/details/${credentialId}`,
        formData,
        { withCredentials: true }
      );
      if (data.success) {
        toast.success(data.message || "Credential updated successfully");
      }
      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update credential");
      throw error;
    } finally {
      get().setCredentialLoading(false);
    }
  },

  deleteCredential: async (credentialId) => {
    try {
      get().setCredentialLoading(true);
      const { data } = await axios.delete(
        `${get().backendUrl}/api/credential/frontend/details/${credentialId}`,
        { withCredentials: true }
      );
      if (data.success) {
        toast.success(data.message || "Credential deleted successfully");
      }
      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete credential");
      throw error;
    } finally {
      get().setCredentialLoading(false);
    }
  },
}));
