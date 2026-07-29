"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";

export interface Permission {
  _id: string;
  name: string;
  code: string;
  module: string;
  createdAt: string;
  updatedAt: string;
}

interface PermissionStore {
  backendUrl: string;

  permissionLoading: boolean;
  setPermissionLoading: (loading: boolean) => void;

  permissions: Permission[];
  groupedPermissions: Record<string, Permission[]>;
  totalPermissions: number;

  createPermission: (data: {
    name: string;
    code: string;
    module: string;
  }) => Promise<any>;

  getPermissions: (params?: Record<string, any>) => Promise<any>;

  getPermissionById: (permissionId: string) => Promise<any>;

  updatePermission: (
    permissionId: string,
    data: Partial<Permission>
  ) => Promise<any>;

  deletePermission: (permissionId: string) => Promise<any>;

  getPermissionsByModule: () => Promise<any>;
}

export const usePermissionStore = create<PermissionStore>((set, get) => ({
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",

  permissionLoading: false,

  setPermissionLoading: (permissionLoading) =>
    set({ permissionLoading }),

  permissions: [],
  groupedPermissions: {},
  totalPermissions: 0,

  // Create
  createPermission: async (formData) => {
    try {
      get().setPermissionLoading(true);

      const { data } = await axios.post(
        `${get().backendUrl}/api/permission/frontend/create`,
        formData,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to create permission"
      );
      throw error;
    } finally {
      get().setPermissionLoading(false);
    }
  },

  // List
  getPermissions: async (params = {}) => {
    try {
      get().setPermissionLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/permission/frontend/list`,
        {
          params,
          withCredentials: true,
        }
      );

      if (data.success) {
        set({
          permissions: data.data,
          totalPermissions: data.total,
        });
      }

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch permissions"
      );
      throw error;
    } finally {
      get().setPermissionLoading(false);
    }
  },

  // Details
  getPermissionById: async (permissionId) => {
    try {
      const { data } = await axios.get(
        `${get().backendUrl}/api/permission/frontend/details/${permissionId}`,
        {
          withCredentials: true,
        }
      );

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch permission"
      );
      throw error;
    }
  },

  // Update
  updatePermission: async (permissionId, formData) => {
    try {
      get().setPermissionLoading(true);

      const { data } = await axios.put(
        `${get().backendUrl}/api/permission/frontend/details/${permissionId}`,
        formData,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      set((state) => ({
        permissions: state.permissions.map((permission) =>
          permission._id === permissionId
            ? { ...permission, ...formData }
            : permission
        ),
      }));

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to update permission"
      );
      throw error;
    } finally {
      get().setPermissionLoading(false);
    }
  },

  // Delete
  deletePermission: async (permissionId) => {
    try {
      get().setPermissionLoading(true);

      const { data } = await axios.delete(
        `${get().backendUrl}/api/permission/frontend/details/${permissionId}`,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      set((state) => ({
        permissions: state.permissions.filter(
          (permission) => permission._id !== permissionId
        ),
        totalPermissions: state.totalPermissions - 1,
      }));

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to delete permission"
      );
      throw error;
    } finally {
      get().setPermissionLoading(false);
    }
  },

  // Group By Module
  getPermissionsByModule: async () => {
    try {
      const { data } = await axios.get(
        `${get().backendUrl}/api/permission/frontend/group-by-module`,
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        set({
          groupedPermissions: data.data,
        });
      }

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "Failed to fetch grouped permissions"
      );
      throw error;
    }
  },
}));