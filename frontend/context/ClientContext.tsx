"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuthStore } from "./AuthContext";

export interface Client {
  _id: string;
  clientId: string;
  name: string;
  email: string;
  phone?: string;
  customer?: {
    _id: string;
    customerId: string;
    name: string;
  } | string | null;
  contactPerson?: {
    name: string;
    phone?: string;
    email?: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CreateClientData {
  name: string;
  email: string;
  phone?: string;
  contactPerson?: {
    name: string;
    phone?: string;
    email?: string;
  };
  customer?: string;
  isActive?: boolean;
}

interface ClientStore {
  backendUrl: string;

  clientLoading: boolean;
  setClientLoading: (loading: boolean) => void;

  clients: Client[];
  totalClients: number;
  currentClient: Client | null;
  selectorClients: Client[];

  createClient: (formData: CreateClientData) => Promise<any>;
  getClients: (params?: Record<string, any>) => Promise<any>;
  getClientsForSelect: (search?: string) => Promise<Client[]>;
  getClient: (clientId: string) => Promise<any>;
  getClientProjects: (clientId: string) => Promise<any>;
  updateClient: (
    clientId: string,
    formData: Partial<Client>
  ) => Promise<any>;
  deleteClient: (clientId: string) => Promise<any>;
}

export const useClientStore = create<ClientStore>((set, get) => ({
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",

  clientLoading: false,
  setClientLoading: (clientLoading) => set({ clientLoading }),

  clients: [],
  totalClients: 0,
  currentClient: null,
  selectorClients: [],

  // CREATE CLIENT
  createClient: async (formData) => {
    try {
      get().setClientLoading(true);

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
        `${get().backendUrl}/api/client/frontend/create`,
        payload,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to create client"
      );
      throw error;
    } finally {
      get().setClientLoading(false);
    }
  },

  // GET CLIENTS
  getClients: async (params = {}) => {
    try {
      get().setClientLoading(true);

      const myCustomerId = useAuthStore.getState().myCustomerId;

      const { data } = await axios.get(
        `${get().backendUrl}/api/client/frontend/list`,
        {
          params: {
            ...params,
            isDeleted: false,
            ...(myCustomerId && { customer: myCustomerId }),
          },
          withCredentials: true,
        }
      );

      if (data.success) {
        set({
          clients: data.data,
          totalClients: data.total,
        });
      }

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch clients"
      );
      throw error;
    } finally {
      get().setClientLoading(false);
    }
  },

  // GET CLIENTS FOR SELECT
  getClientsForSelect: async (search = "") => {
    try {
      const myCustomerId = useAuthStore.getState().myCustomerId;
      const { data } = await axios.get(
        `${get().backendUrl}/api/client/frontend/list`,
        {
          params: {
            search,
            page: 1,
            limit: 20,
            isDeleted: false,
            sortBy: "name",
            order: "asc",
            ...(myCustomerId && { customer: myCustomerId }),
          },
          withCredentials: true,
        }
      );

      const clientsList = data.data || [];
      set({ selectorClients: clientsList });
      return clientsList;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch clients"
      );
      throw error;
    }
  },

  // GET SINGLE CLIENT
  getClient: async (clientId) => {
    try {
      get().setClientLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/client/frontend/details/${clientId}`,
        {
          withCredentials: true,
        }
      );

      if (data.success) {
        set({ currentClient: data.data });
      }

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch client details"
      );
      throw error;
    } finally {
      get().setClientLoading(false);
    }
  },

  // GET CLIENT RELATED PROJECTS
  getClientProjects: async (clientId) => {
    try {
      const { data } = await axios.get(
        `${get().backendUrl}/api/client/frontend/details/${clientId}/projects`,
        {
          withCredentials: true,
        }
      );
      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to fetch client projects"
      );
      throw error;
    }
  },

  // UPDATE CLIENT
  updateClient: async (clientId, formData) => {
    try {
      get().setClientLoading(true);

      const { data } = await axios.put(
        `${get().backendUrl}/api/client/frontend/details/${clientId}`,
        formData,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      // Update local state
      set((state) => ({
        clients: state.clients.map((client) =>
          client._id === clientId ? { ...client, ...formData } : client
        ),
      }));

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Update failed"
      );
      throw error;
    } finally {
      get().setClientLoading(false);
    }
  },

  // DELETE CLIENT
  deleteClient: async (clientId) => {
    try {
      get().setClientLoading(true);

      const { data } = await axios.delete(
        `${get().backendUrl}/api/client/frontend/details/${clientId}`,
        {
          withCredentials: true,
        }
      );

      toast.success(data.message);

      set((state) => ({
        clients: state.clients.filter((client) => client._id !== clientId),
        totalClients: state.totalClients - 1,
      }));

      return data;
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Delete failed"
      );
      throw error;
    } finally {
      get().setClientLoading(false);
    }
  },
}));
