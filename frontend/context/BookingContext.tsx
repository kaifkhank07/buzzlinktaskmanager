"use client";

import { create } from "zustand";
import axios from "axios";
import { toast } from "react-toastify";

export interface Booking {
  _id: string;
  name: string;
  description: string;
  resource: {
    _id: string;
    name: string;
  } | string | null;
  project: {
    _id: string;
    name: string;
  } | string;
  bookedBy: {
    _id: string;
    name: string;
    email: string;
  } | string;
  startTime: string;
  endTime: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingData {
  name: string;
  description?: string;
  resource?: string | null;
  project?: string;
  bookedBy?: string;
  startTime: string;
  endTime: string;
  status?: "pending" | "approved" | "rejected";
}

export interface DayAvailability {
  date: string;
  firstHalf: "available" | "blocked";
  secondHalf: "available" | "blocked";
}

interface BookingStore {
  backendUrl: string;

  bookingLoading: boolean;
  setBookingLoading: (loading: boolean) => void;

  bookings: Booking[];
  totalBookings: number;
  currentBooking: Booking | null;

  createBooking: (formData: CreateBookingData) => Promise<any>;
  getBookings: (params?: Record<string, any>) => Promise<any>;
  getBooking: (bookingId: string) => Promise<any>;
  updateBooking: (bookingId: string, formData: Partial<CreateBookingData>) => Promise<any>;
  deleteBooking: (bookingId: string) => Promise<any>;
  getPublicAvailability: (year?: number, month?: number) => Promise<DayAvailability[]>;
}

export const useBookingStore = create<BookingStore>((set, get) => ({
  backendUrl: process.env.NEXT_PUBLIC_BACKEND_URL || "",

  bookingLoading: false,
  setBookingLoading: (bookingLoading) => set({ bookingLoading }),

  bookings: [],
  totalBookings: 0,
  currentBooking: null,

  createBooking: async (formData) => {
    try {
      get().setBookingLoading(true);

      const { data } = await axios.post(
        `${get().backendUrl}/api/resource-booking/frontend/create`,
        formData,
        { withCredentials: true }
      );

      if (data.success) {
        toast.success(data.message);
      }

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create booking");
      throw error;
    } finally {
      get().setBookingLoading(false);
    }
  },

  getBookings: async (params = {}) => {
    try {
      get().setBookingLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/resource-booking/frontend/list`,
        {
          params,
          withCredentials: true,
        }
      );

      if (data.success) {
        set({
          bookings: data.data,
          totalBookings: data.total,
        });
      }

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch bookings");
      throw error;
    } finally {
      get().setBookingLoading(false);
    }
  },

  getBooking: async (bookingId) => {
    try {
      get().setBookingLoading(true);

      const { data } = await axios.get(
        `${get().backendUrl}/api/resource-booking/frontend/details/${bookingId}`,
        { withCredentials: true }
      );

      if (data.success) {
        set({ currentBooking: data.data });
      }

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch booking");
      throw error;
    } finally {
      get().setBookingLoading(false);
    }
  },

  updateBooking: async (bookingId, formData) => {
    try {
      get().setBookingLoading(true);

      const { data } = await axios.put(
        `${get().backendUrl}/api/resource-booking/frontend/details/${bookingId}`,
        formData,
        { withCredentials: true }
      );

      if (data.success) {
        toast.success(data.message);
      }

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update booking");
      throw error;
    } finally {
      get().setBookingLoading(false);
    }
  },

  deleteBooking: async (bookingId) => {
    try {
      get().setBookingLoading(true);

      const { data } = await axios.delete(
        `${get().backendUrl}/api/resource-booking/frontend/details/${bookingId}`,
        { withCredentials: true }
      );

      if (data.success) {
        toast.success(data.message);
      }

      return data;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete booking");
      throw error;
    } finally {
      get().setBookingLoading(false);
    }
  },

  getPublicAvailability: async (year, month) => {
    try {
      get().setBookingLoading(true);
      const params: Record<string, any> = {};
      if (year) params.year = year;
      if (month) params.month = month;

      const { data } = await axios.get(
        `${get().backendUrl}/api/resource-booking/public/availability`,
        { params }
      );

      return data.data || [];
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to fetch availability");
      throw error;
    } finally {
      get().setBookingLoading(false);
    }
  },
}));
