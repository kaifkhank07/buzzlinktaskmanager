"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";

export interface TaskComment {
  _id: string;
  task: {
    _id: string;
    name: string;
  } | string;
  commentedBy: {
    _id: string;
    name: string;
    email: string;
  };
  text: string;
  createdAt: string;
  updatedAt: string;
}

interface TaskCommentStore {
  backendUrl: string;

  commentLoading: boolean;
  setCommentLoading: (loading: boolean) => void;

  comments: TaskComment[];
  
  getTaskComments: (taskId: string) => Promise<any>;
  createTaskComment: (taskId: string, text: string) => Promise<any>;
  updateTaskComment: (commentId: string, text: string) => Promise<any>;
  deleteTaskComment: (commentId: string) => Promise<any>;
}

export const useTaskCommentStore = create<TaskCommentStore>((set, get) => ({
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",

  commentLoading: false,
  setCommentLoading: (commentLoading) => set({ commentLoading }),

  comments: [],

  getTaskComments: async (taskId) => {
    try {
      get().setCommentLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/task-comment/frontend/list/${taskId}`,
        { withCredentials: true }
      );

      if (data.success) {
        set({ comments: data.data });
      }

      return data;
    } catch (error: any) {
      console.error("Failed to fetch comments", error);
      throw error;
    } finally {
      get().setCommentLoading(false);
    }
  },

  createTaskComment: async (taskId, text) => {
    try {
      get().setCommentLoading(true);

      const { data } = await axios.post(
        `${get().backendUrl}/api/task-comment/frontend/create/${taskId}`,
        { text },
        { withCredentials: true }
      );

      if (data.success) {
        // Option to manually push or just let the caller refetch.
        // Usually, pushing is better for UX.
        // Wait, the API returns the comment, but it doesn't populate `commentedBy` with name/email on create.
        // We'll return it and recommend the caller fetches again, or we can just fetch again.
      }
      toast.success(data.message);
      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to add comment");
      throw error;
    } finally {
      get().setCommentLoading(false);
    }
  },

  updateTaskComment: async (commentId, text) => {
    try {
      get().setCommentLoading(true);

      const { data } = await axios.put(
        `${get().backendUrl}/api/task-comment/frontend/details/${commentId}`,
        { text },
        { withCredentials: true }
      );

      toast.success(data.message);
      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Update failed");
      throw error;
    } finally {
      get().setCommentLoading(false);
    }
  },

  deleteTaskComment: async (commentId) => {
    try {
      get().setCommentLoading(true);

      const { data } = await axios.delete(
        `${get().backendUrl}/api/task-comment/frontend/details/${commentId}`,
        { withCredentials: true }
      );

      toast.success(data.message);
      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Delete failed");
      throw error;
    } finally {
      get().setCommentLoading(false);
    }
  },
}));
