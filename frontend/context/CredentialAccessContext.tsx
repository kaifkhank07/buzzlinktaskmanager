"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";

export interface Credential {
    _id: string;
    name: string;
    description?: string;
    username: string;
    password: string;
    url?: string;
    project?:
    | {
        _id: string;
        name: string;
    }
    | string;
}

export interface CredentialAccess {
    _id: string;
    credential: Credential | string;
    user: {
        _id: string;
        name: string;
        email: string;
    } | string;
    grantedBy: {
        _id: string;
        name: string;
    } | string;
    revokedBy?: {
        _id: string;
        name: string;
    } | string | null;
    isRevoked: boolean;
    revokedAt?: string | null;
    createdAt: string;
    updatedAt: string;
}

interface CredentialAccessStore {
    backendUrl: string;

    credentialAccessLoading: boolean;
    setCredentialAccessLoading: (loading: boolean) => void;

    credentialAccesses: CredentialAccess[];

    getCredentialAccesses: () => Promise<any>;
    getCredentialAccess: (id: string) => Promise<any>;
    createCredentialAccess: (
        credential: string,
        user: string
    ) => Promise<any>;
    updateCredentialAccess: (
        id: string,
        payload: {
            credential?: string;
            user?: string;
        }
    ) => Promise<any>;
    revokeCredentialAccess: (id: string) => Promise<any>;
    deleteCredentialAccess: (id: string) => Promise<any>;

    myCredentialAccesses: CredentialAccess[];
    totalMyCredentials: number;

    getMyCredentialAccesses: (
        params?: {
            search?: string;
            project?: string;
            sharedDate?: string;
            sortBy?: string;
            order?: string;
        }
    ) => Promise<any>;
}

export const useCredentialAccessStore = create<CredentialAccessStore>(
    (set, get) => ({
        backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",

        credentialAccessLoading: false,

        setCredentialAccessLoading: (credentialAccessLoading) =>
            set({ credentialAccessLoading }),

        credentialAccesses: [],

        myCredentialAccesses: [],
        totalMyCredentials: 0,

        getMyCredentialAccesses: async (params = {}) => {
            try {
                get().setCredentialAccessLoading(true);

                const { data } = await axios.get(
                    `${get().backendUrl}/api/credential-access/frontend/my-credentials`,
                    {
                        params,
                        withCredentials: true,
                    }
                );

                if (data.success) {
                    set({
                        myCredentialAccesses: data.data,
                        totalMyCredentials: data.totalCredentials,
                    });
                }

                return data;
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to fetch your credentials."
                );
                throw error;
            } finally {
                get().setCredentialAccessLoading(false);
            }
        },

        getCredentialAccesses: async () => {
            try {
                get().setCredentialAccessLoading(true);

                const { data } = await axios.get(
                    `${get().backendUrl}/api/credential-access/frontend/list`,
                    {
                        withCredentials: true,
                    }
                );

                if (data.success) {
                    set({
                        credentialAccesses: data.data,
                    });
                }

                return data;
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to fetch credential access."
                );
                throw error;
            } finally {
                get().setCredentialAccessLoading(false);
            }
        },

        getCredentialAccess: async (id) => {
            try {
                get().setCredentialAccessLoading(true);

                const { data } = await axios.get(
                    `${get().backendUrl}/api/credential-access/frontend/details/${id}`,
                    {
                        withCredentials: true,
                    }
                );

                return data;
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to fetch credential access."
                );
                throw error;
            } finally {
                get().setCredentialAccessLoading(false);
            }
        },

        createCredentialAccess: async (credential, user) => {
            try {
                get().setCredentialAccessLoading(true);

                const { data } = await axios.post(
                    `${get().backendUrl}/api/credential-access/frontend/create`,
                    {
                        credential,
                        user,
                    },
                    {
                        withCredentials: true,
                    }
                );

                toast.success(data.message);
                return data;
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to create credential access."
                );
                throw error;
            } finally {
                get().setCredentialAccessLoading(false);
            }
        },

        updateCredentialAccess: async (id, payload) => {
            try {
                get().setCredentialAccessLoading(true);

                const { data } = await axios.put(
                    `${get().backendUrl}/api/credential-access/frontend/update/${id}`,
                    payload,
                    {
                        withCredentials: true,
                    }
                );

                toast.success(data.message);
                return data;
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to update credential access."
                );
                throw error;
            } finally {
                get().setCredentialAccessLoading(false);
            }
        },

        revokeCredentialAccess: async (id) => {
            try {
                get().setCredentialAccessLoading(true);

                const { data } = await axios.patch(
                    `${get().backendUrl}/api/credential-access/frontend/revoke/${id}`,
                    {
                        isRevoked: true,
                    },
                    {
                        withCredentials: true,
                    }
                );

                toast.success(data.message);
                return data;
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to revoke credential access."
                );
                throw error;
            } finally {
                get().setCredentialAccessLoading(false);
            }
        },

        deleteCredentialAccess: async (id) => {
            try {
                get().setCredentialAccessLoading(true);

                const { data } = await axios.delete(
                    `${get().backendUrl}/api/credential-access/frontend/delete/${id}`,
                    {
                        withCredentials: true,
                    }
                );

                toast.success(data.message);
                return data;
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ||
                    "Failed to delete credential access."
                );
                throw error;
            } finally {
                get().setCredentialAccessLoading(false);
            }
        },
    })
);