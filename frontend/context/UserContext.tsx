"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuthStore } from "./AuthContext";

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

interface CreateUserData {
  name: string;
  email: string;
  password: string;
  type: "super-admin" | "admin" | "employee";
  phone?: string;
  department?: string;
  role?: string;
  customer?: string;
}

interface UserStore {
  backendUrl: string;

  userLoading: boolean;
  setUserLoading: (loading: boolean) => void;

  users: User[];
  totalUsers: number;
  currentUser: User | null;
  selectorUsers: User[];

  createUser: (formData: CreateUserData) => Promise<any>;
  getUsers: (params?: Record<string, any>) => Promise<any>;
  getUsersForSelect: (search?: string) => Promise<User[]>;
  getUser: (userId: string) => Promise<any>;
  getUserTasks: (userId: string) => Promise<any>;
  getUserCredentials: (userId: string) => Promise<any>;
  updateUser: (
    userId: string,
    formData: Partial<User>
  ) => Promise<any>;
  deleteUser: (userId: string) => Promise<any>;
}

export const useUserStore = create<UserStore>((set, get) => ({
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",

  userLoading: false,
  setUserLoading: (userLoading) => set({ userLoading }),

  users: [],
  totalUsers: 0,
  currentUser: null,
  selectorUsers: [],

  // CREATE USER
  createUser: async (formData) => {
    try {
      get().setUserLoading(true);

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
        `${get().backendUrl}/api/user/frontend/create`,
        payload,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to create user"
      );
      throw error;
    } finally {
      get().setUserLoading(false);
    }
  },

  // GET USERS
  getUsers: async (params = {}) => {
    try {
      get().setUserLoading(true);

      const myCustomerId = useAuthStore.getState().myCustomerId;

      const { data } = await axios.get(
        `${get().backendUrl}/api/user/frontend/list`,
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
          users: data.data,
          totalUsers: data.total,
        });
      }

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch users"
      );
      throw error;
    } finally {
      get().setUserLoading(false);
    }
  },

  // GET USERS FOR SELECT
  getUsersForSelect: async (search = "") => {
    try {
      const myCustomerId = useAuthStore.getState().myCustomerId;
      const { data } = await axios.get(
        `${get().backendUrl}/api/user/frontend/list`,
        {
          params: {
            search,
            page: 1,
            limit: 20,
            isDeleted: false,
            sortBy: "name",
            order: "asc",
            ...(myCustomerId && { customerId: myCustomerId }),
          },
          withCredentials: true,
        }
      );

      const usersList = data.data || [];
      set({ selectorUsers: usersList });
      return usersList;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch users"
      );
      throw error;
    }
  },

  // GET SINGLE USER
  getUser: async (userId) => {
    try {
      get().setUserLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/user/frontend/details/${userId}`,
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        set({ currentUser: data.data });
      }

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch user details"
      );
      throw error;
    } finally {
      get().setUserLoading(false);
    }
  },

  // GET USER RELATED TASKS
  getUserTasks: async (userId) => {
    try {
      const { data } = await axios.get(
        `${get().backendUrl}/api/user/frontend/details/${userId}/tasks`,
        {
          withCredentials: true,
        }
      );
      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch user tasks"
      );
      throw error;
    }
  },

  // GET USER SHARED CREDENTIALS
  getUserCredentials: async (userId) => {
    try {
      const { data } = await axios.get(
        `${get().backendUrl}/api/user/frontend/details/${userId}/credentials`,
        {
          withCredentials: true,
        }
      );
      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch user credentials"
      );
      throw error;
    }
  },

  // UPDATE USER
  updateUser: async (userId, formData) => {
    try {
      get().setUserLoading(true);

      const { data } = await axios.put(
        `${get().backendUrl}/api/user/frontend/details/${userId}`,
        formData,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      // Update local state
      set((state) => ({
        users: state.users.map((user) =>
          user._id === userId ? { ...user, ...formData } : user
        ),
      }));

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Update failed"
      );
      throw error;
    } finally {
      get().setUserLoading(false);
    }
  },

  // DELETE USER
  deleteUser: async (userId) => {
    try {
      get().setUserLoading(true);

      const { data } = await axios.delete(
        `${get().backendUrl}/api/user/frontend/details/${userId}`,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      set((state) => ({
        users: state.users.filter((user) => user._id !== userId),
        totalUsers: state.totalUsers - 1,
      }));

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Delete failed"
      );
      throw error;
    } finally {
      get().setUserLoading(false);
    }
  },
}));