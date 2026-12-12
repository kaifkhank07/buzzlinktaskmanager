"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";

export type CredentialType = "general" | "development";
export type CredentialScope = "project" | "company";

export interface GeneralCredential {
  username?: string;
  password?: string;
  hasPassword?: boolean;
  url?: string;
}

export interface AdminAccess {
  url?: string;
  username?: string;
  password?: string;
  hasPassword?: boolean;
}

export interface ServerHosting {
  provider?: string;
  host?: string;
  port?: string;
  panelUrl?: string;
  username?: string;
  password?: string;
  hasPassword?: boolean;
  sshKey?: string;
  hasSshKey?: boolean;
  notes?: string;
}

export interface SourceRepo {
  provider?: string;
  repoUrl?: string;
  branch?: string;
  username?: string;
  token?: string;
  hasToken?: boolean;
}

export interface CloudStorage {
  provider?: string;
  bucketName?: string;
  region?: string;
  endpointUrl?: string;
  accessKeyId?: string;
  secretKey?: string;
  hasSecretKey?: boolean;
}

export interface EnvFileMeta {
  fileName?: string;
  mimeType?: string;
  size?: number;
  uploadedAt?: string | null;
  hasFile?: boolean;
  content?: string;
}

export interface DevelopmentCredential {
  livePublicUrl?: string;
  designUrl?: string;
  adminAccess?: AdminAccess;
  serverHosting?: ServerHosting;
  sourceRepo?: SourceRepo;
  cloudStorage?: CloudStorage;
  envFile?: EnvFileMeta | null;
}

export interface Credential {
  _id: string;
  name: string;
  credentialType: CredentialType;
  scope?: CredentialScope;
  description: string;
  customer?: {
    _id: string;
    name: string;
    customerId?: string;
  } | string | null;
  project?: {
    _id: string;
    name: string;
  } | string | null;
  general?: GeneralCredential;
  development?: DevelopmentCredential;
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
  credentialType?: CredentialType;
  scope?: CredentialScope;
  description?: string;
  customer?: string;
  project?: string;
  general?: GeneralCredential;
  development?: DevelopmentCredential & {
    envFileContent?: string;
    envFileName?: string;
    removeEnvFile?: boolean;
  };
  envFileUpload?: File | null;
  createdBy?: string;
}

export interface CreateMultipleCredentialItem {
  name: string;
  credentialType?: CredentialType;
  description?: string;
  general?: GeneralCredential;
  development?: DevelopmentCredential & {
    envFileContent?: string;
    envFileName?: string;
  };
}

export interface CreateMultipleCredentialData {
  scope?: CredentialScope;
  customer?: string;
  project?: string;
  createdBy?: string;
  credentials: CreateMultipleCredentialItem[];
}

const buildCredentialRequestPayload = (formData: Partial<CreateCredentialData>) => {
  const { envFileUpload, ...rest } = formData;
  if (!envFileUpload) {
    return rest;
  }

  const fd = new FormData();
  const jsonKeys = new Set(["general", "development"]);

  Object.entries(rest).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (jsonKeys.has(key)) {
      fd.append(key, JSON.stringify(value));
    } else {
      fd.append(key, String(value));
    }
  });

  fd.append("envFile", envFileUpload);
  return fd;
};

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
  downloadEnvFile: (credentialId: string, fileName?: string) => Promise<void>;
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
      const payload = buildCredentialRequestPayload(formData);
      const { data } = await axios.post(
        `${get().backendUrl}/api/credential/frontend/create`,
        payload,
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
      const payload = buildCredentialRequestPayload(formData);
      const { data } = await axios.put(
        `${get().backendUrl}/api/credential/frontend/details/${credentialId}`,
        payload,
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

  downloadEnvFile: async (credentialId, fileName = ".env") => {
    try {
      const response = await axios.get(
        `${get().backendUrl}/api/credential/frontend/env-download/${credentialId}`,
        {
          responseType: "blob",
          withCredentials: true,
        }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName || ".env");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to download .env file");
      throw error;
    }
  },
}));
