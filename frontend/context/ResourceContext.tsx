"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuthStore } from "./AuthContext";

export interface Resource {
  _id: string;
  name: string;
  description: string;
  type: string;
  customer?: {
    _id: string;
    name: string;
    customerId: string;
  } | string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateResourceData {
  name: string;
  description?: string;
  type?: string;
  customer?: string;
  isActive?: boolean;
}

interface ResourceStore {
  backendUrl: string;

  resourceLoading: boolean;
  setResourceLoading: (loading: boolean) => void;

  resources: Resource[];
  totalResources: number;
  currentResource: Resource | null;

  createResource: (formData: CreateResourceData) => Promise<any>;
  getResources: (params?: Record<string, any>) => Promise<any>;
  getResource: (resourceId: string) => Promise<any>;
  updateResource: (resourceId: string, formData: Partial<CreateResourceData>) => Promise<any>;
  deleteResource: (resourceId: string) => Promise<any>;
}

export const useResourceStore = create<ResourceStore>((set, get) => ({
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",

  resourceLoading: false,
  setResourceLoading: (resourceLoading) => set({ resourceLoading }),

  resources: [],
  totalResources: 0,
  currentResource: null,

  createResource: async (formData) => {
    try {
      get().setResourceLoading(true);

      const { myCustomerId, profile } = useAuthStore.getState();

      const payload = {
        ...formData,
      };

      // Automatically assign customer for non-super-admin users
      if (
        profile?.type !== "super-admin" &&
        !payload.customer &&
        myCustomerId
      ) {
        payload.customer = myCustomerId;
      }

      const { data } = await axios.post(
        `${get().backendUrl}/api/resource/frontend/create`,
        payload,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to create resource"
      );
      throw error;
    } finally {
      get().setResourceLoading(false);
    }
  },

  getResources: async (params = {}) => {
    try {
      get().setResourceLoading(true);

      const myCustomerId = useAuthStore.getState().myCustomerId;

      const { data } = await axios.get(
        `${get().backendUrl}/api/resource/frontend/list`,
        {
          params: {
            ...params,
            isDeleted: false,
            ...(myCustomerId && { customerId: myCustomerId }),
          },
          withCredentials: true,
        }
      );

      if (data.success) {
        set({
          resources: data.data,
          totalResources: data.totalResources,
        });
      }

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch resources"
      );
      throw error;
    } finally {
      get().setResourceLoading(false);
    }
  },

  getResource: async (resourceId) => {
    try {
      get().setResourceLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/resource/frontend/details/${resourceId}`,
        { withCredentials: true }
      );

      if (data.success) {
        set({ currentResource: data.data });
      }

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch resource");
      throw error;
    } finally {
      get().setResourceLoading(false);
    }
  },

  updateResource: async (resourceId, formData) => {
    try {
      get().setResourceLoading(true);

      const { data } = await axios.put(
        `${get().backendUrl}/api/resource/frontend/details/${resourceId}`,
        formData,
        { withCredentials: true }
      );

      if (data.success) {
        toast.success(data.message);
      }

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update resource");
      throw error;
    } finally {
      get().setResourceLoading(false);
    }
  },

  deleteResource: async (resourceId) => {
    try {
      get().setResourceLoading(true);

      const { data } = await axios.delete(
        `${get().backendUrl}/api/resource/frontend/details/${resourceId}`,
        { withCredentials: true }
      );

      if (data.success) {
        toast.success(data.message);
        // Remove locally to avoid refetch if preferred, or just let components refetch
      }

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete resource");
      throw error;
    } finally {
      get().setResourceLoading(false);
    }
  },
}));
