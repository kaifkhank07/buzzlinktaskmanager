"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuthStore } from "./AuthContext";

export interface Project {
  _id: string;
  name: string;
  description?: string;
  type: "video" | "social" | "web" | "podcast" | "erp" | "other";
  status: "active" | "on-hold" | "completed";
  startDate?: string;
  endDate?: string;
  client?: {
    _id: string;
    name: string;
    clientId: string;
  } | string | null;
  customer?: {
    _id: string;
    name: string;
    customerId: string;
  } | string | null;
  createdBy?: {
    _id: string;
    name: string;
  };
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CreateProjectData {
  name: string;
  description?: string;
  type?: "video" | "social" | "web" | "podcast" | "erp" | "other";
  status?: "active" | "on-hold" | "completed";
  startDate?: string;
  endDate?: string;
  client?: string;
  customer?: string;
}

interface ProjectStore {
  backendUrl: string;

  projectLoading: boolean;
  setProjectLoading: (loading: boolean) => void;

  projects: Project[];
  totalProjects: number;
  myProjects: Project[];
  totalMyProjects: number;
  currentProject: Project | null;
  selectorProjects: Project[];
  mySelectorProjects: Project[];

  createProject: (formData: CreateProjectData) => Promise<any>;
  getProjects: (params?: Record<string, any>) => Promise<any>;
  getProjectsForSelect: (search?: string) => Promise<Project[]>;
  getMyProjectsForSelect: (search?: string) => Promise<Project[]>;
  getProject: (projectId: string) => Promise<any>;
  getProjectTasks: (projectId: string) => Promise<any>;
  getProjectCredentials: (projectId: string) => Promise<any>;
  updateProject: (
    projectId: string,
    formData: Partial<CreateProjectData>
  ) => Promise<any>;
  deleteProject: (projectId: string) => Promise<any>;
  getMyProjects: (params?: Record<string, any>) => Promise<any>;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",

  projectLoading: false,
  setProjectLoading: (projectLoading) => set({ projectLoading }),

  projects: [],
  totalProjects: 0,

  myProjects: [],
  totalMyProjects: 0,
  currentProject: null,
  selectorProjects: [],
  mySelectorProjects: [],

  // CREATE PROJECT
  createProject: async (formData) => {
    try {
      get().setProjectLoading(true);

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
        `${get().backendUrl}/api/project/frontend/create`,
        payload,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to create project"
      );
      throw error;
    } finally {
      get().setProjectLoading(false);
    }
  },

  // GET PROJECTS
  getProjects: async (params = {}) => {
    try {
      get().setProjectLoading(true);

      const myCustomerId = useAuthStore.getState().myCustomerId;

      const { data } = await axios.get(
        `${get().backendUrl}/api/project/frontend/list`,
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
          projects: data.data,
          totalProjects: data.total,
        });
      }

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch projects"
      );
      throw error;
    } finally {
      get().setProjectLoading(false);
    }
  },

  // GET PROJECTS FOR SELECT
  getProjectsForSelect: async (search = "") => {
    try {
      const myCustomerId = useAuthStore.getState().myCustomerId;
      const { data } = await axios.get(
        `${get().backendUrl}/api/project/frontend/list`,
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

      const projectsList = data.data || [];
      set({ selectorProjects: projectsList });
      return projectsList;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch projects"
      );
      throw error;
    }
  },

  // GET MY PROJECTS FOR SELECT
  getMyProjectsForSelect: async (search = "") => {
    try {
      const { data } = await axios.get(
        `${get().backendUrl}/api/project/frontend/my-projects`,
        {
          params: {
            search,
            page: 1,
            limit: 20,
            isDeleted: false,
            sortBy: "name",
            order: "asc",
          },
          withCredentials: true,
        }
      );

      const projectsList = data.data || [];
      set({ mySelectorProjects: projectsList });
      return projectsList;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch my projects"
      );
      throw error;
    }
  },

  // GET SINGLE PROJECT
  getProject: async (projectId) => {
    try {
      get().setProjectLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/project/frontend/details/${projectId}`,
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        set({ currentProject: data.data });
      }

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch project details"
      );
      throw error;
    } finally {
      get().setProjectLoading(false);
    }
  },

  // GET PROJECT RELATED TASKS
  getProjectTasks: async (projectId) => {
    try {
      const { data } = await axios.get(
        `${get().backendUrl}/api/project/frontend/details/${projectId}/tasks`,
        {
          withCredentials: true,
        }
      );
      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch project tasks"
      );
      throw error;
    }
  },

  // GET PROJECT RELATED CREDENTIALS
  getProjectCredentials: async (projectId) => {
    try {
      const { data } = await axios.get(
        `${get().backendUrl}/api/project/frontend/details/${projectId}/credentials`,
        {
          withCredentials: true,
        }
      );
      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch project credentials"
      );
      throw error;
    }
  },

  // UPDATE PROJECT
  updateProject: async (projectId, formData) => {
    try {
      get().setProjectLoading(true);

      const { data } = await axios.put(
        `${get().backendUrl}/api/project/frontend/details/${projectId}`,
        formData,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      // Update local state (optimistic partial update)
      set((state) => ({
        projects: state.projects.map((project) =>
          project._id === projectId ? { ...project, ...formData } : project
        ),
      }));

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Update failed"
      );
      throw error;
    } finally {
      get().setProjectLoading(false);
    }
  },

  // DELETE PROJECT
  deleteProject: async (projectId) => {
    try {
      get().setProjectLoading(true);

      const { data } = await axios.delete(
        `${get().backendUrl}/api/project/frontend/details/${projectId}`,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      set((state) => ({
        projects: state.projects.filter((project) => project._id !== projectId),
        totalProjects: state.totalProjects - 1,
      }));

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Delete failed"
      );
      throw error;
    } finally {
      get().setProjectLoading(false);
    }
  },

  // GET MY PROJECTS
  getMyProjects: async (params = {}) => {
    try {
      get().setProjectLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/project/frontend/my-projects`,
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
          myProjects: data.data,
          totalMyProjects: data.total,
        });
      }

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
        "Failed to fetch my projects"
      );
      throw error;
    } finally {
      get().setProjectLoading(false);
    }
  },
}));
