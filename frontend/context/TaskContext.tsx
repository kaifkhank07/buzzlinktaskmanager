"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuthStore } from "./AuthContext";

export interface Task {
  _id: string;
  name: string;
  description?: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "to-do" | "in-progress" | "review" | "completed";
  dueDate?: string;
  project?: {
    _id: string;
    name: string;
  } | string | null;
  assignedTo?: {
    _id: string;
    name: string;
    email: string;
  } | string | null;
  assignedDate?: string;

  googleTask?: {
    enabled: boolean;
    taskId?: string;
    syncStatus?: "pending" | "synced" | "failed";
    lastSyncedAt?: string;
  };

  completedDate?: string;
  createdBy?: {
    _id: string;
    name: string;
  };
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CreateTaskData {
  name: string;
  description?: string;
  priority?: "low" | "medium" | "high" | "urgent";
  status?: "to-do" | "in-progress" | "review" | "completed";
  dueDate?: string;
  project?: string;
  assignedTo?: string;
}

interface TaskStore {
  backendUrl: string;

  taskLoading: boolean;
  setTaskLoading: (loading: boolean) => void;

  tasks: Task[];
  totalTasks: number;

  myTasks: Task[];
  totalMyTasks: number;

  currentTask: Task | null;

  createTask: (formData: CreateTaskData) => Promise<any>;
  getTasks: (params?: Record<string, any>) => Promise<any>;
  getMyTasks: (params?: Record<string, any>) => Promise<any>;
  getTask: (taskId: string) => Promise<any>;
  updateTask: (taskId: string, formData: Partial<CreateTaskData>) => Promise<any>;
  updateTaskStatus: (taskId: string, status: string, message?: string) => Promise<any>;
  deleteTask: (taskId: string) => Promise<any>;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",

  taskLoading: false,
  setTaskLoading: (taskLoading) => set({ taskLoading }),

  tasks: [],
  totalTasks: 0,

  myTasks: [],
  totalMyTasks: 0,

  currentTask: null,

  createTask: async (formData) => {
    try {
      get().setTaskLoading(true);

      const { data } = await axios.post(
        `${get().backendUrl}/api/task/frontend/create`,
        formData,
        { withCredentials: true }
      );

      toast.success(data.message);
      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create task");
      throw error;
    } finally {
      get().setTaskLoading(false);
    }
  },

  getTasks: async (params = {}) => {
    try {
      get().setTaskLoading(true);

      const myCustomerId = useAuthStore.getState().myCustomerId;

      const { data } = await axios.get(
        `${get().backendUrl}/api/task/frontend/list`,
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
          tasks: data.data,
          totalTasks: data.totalTasks,
        });
      }

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch tasks");
      throw error;
    } finally {
      get().setTaskLoading(false);
    }
  },

  getMyTasks: async (params = {}) => {
    try {
      get().setTaskLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/task/frontend/my-tasks`,
        {
          params: {
            ...params,
            isDeleted: false,
          },
          withCredentials: true,
        }
      );

      if (data.success) {
        set({
          myTasks: data.data,
          totalMyTasks: data.totalTasks,
        });
      }

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch my tasks");
      throw error;
    } finally {
      get().setTaskLoading(false);
    }
  },

  getTask: async (taskId) => {
    try {
      get().setTaskLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/task/frontend/details/${taskId}`,
        { withCredentials: true }
      );

      if (data.success) {
        set({ currentTask: data.data });
      }

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch task");
      throw error;
    } finally {
      get().setTaskLoading(false);
    }
  },

  updateTask: async (taskId, formData) => {
    try {
      get().setTaskLoading(true);

      const { data } = await axios.put(
        `${get().backendUrl}/api/task/frontend/details/${taskId}`,
        formData,
        { withCredentials: true }
      );

      toast.success(data.message);

      set((state) => ({
        tasks: state.tasks.map((task) =>
          task._id === taskId ? { ...task, ...formData } : task
        ),
      }));

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Update failed");
      throw error;
    } finally {
      get().setTaskLoading(false);
    }
  },

  updateTaskStatus: async (taskId, status, message = "") => {
    // Optimistic Update
    const previousTasks = get().tasks;
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task._id === taskId ? { ...task, status: status as any } : task
      ),
    }));

    try {
      const { data } = await axios.patch(
        `${get().backendUrl}/api/task/frontend/status/${taskId}`,
        { status, message },
        { withCredentials: true }
      );

      toast.success(data.message);
      return data;
    } catch (error: any) {
      // Revert Optimistic Update
      set({ tasks: previousTasks });
      toast.error(error.response?.data?.message || "Failed to update status");
      throw error;
    }
  },

  deleteTask: async (taskId) => {
    try {
      get().setTaskLoading(true);

      const { data } = await axios.delete(
        `${get().backendUrl}/api/task/frontend/details/${taskId}`,
        { withCredentials: true }
      );

      toast.success(data.message);

      set((state) => ({
        tasks: state.tasks.filter((task) => task._id !== taskId),
        totalTasks: state.totalTasks - 1,
      }));

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Delete failed");
      throw error;
    } finally {
      get().setTaskLoading(false);
    }
  },
}));
