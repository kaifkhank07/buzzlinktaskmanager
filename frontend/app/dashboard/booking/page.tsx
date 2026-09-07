"use client";

import React, { useEffect, useState } from "react";
import ListBooking from "@/components/Dashboard/Booking/ListBooking";
import Calender from "@/components/Dashboard/Booking/Calender";
import { useBookingStore } from "@/context/BookingContext";
import { Plus, Share2 } from "lucide-react";
import Modal from "@/components/Dashboard/Utils/Modal";
import CreateBooking from "@/components/Dashboard/Booking/CreateBooking";
import { toast } from "react-toastify";

export default function BookingsPage() {
  const { bookings, getBookings, bookingLoading } = useBookingStore();
  const [selectedView, setSelectedView] = useState<"table" | "calendar">("table");
  const [status, setStatus] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchBookings = () => {
    getBookings({ status });
  };

  useEffect(() => {
    fetchBookings();
  }, [status]);

  const handleShareCalendar = async () => {
    const url = `${window.location.origin}/public/booking`;
    const shareData = {
      title: "Public Booking Availability Calendar",
      text: "Check booking availability calendar:",
      url: url,
    };

    if (typeof navigator !== "undefined" && navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (err: any) {
        if (err.name !== "AbortError") {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(url);
            toast.success("Public booking link copied to clipboard!");
          }
        }
      }
    } else {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard.writeText(url);
        toast.success("Public booking link copied to clipboard!");
      }
    }
  };

  return (
    <section className="min-h-screen bg-[#0c0f14] text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 px-6 pt-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Bookings
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 mt-1">
            Manage all resource bookings.
          </p>
        </div>

        <div className="flex flex-wrap justify-end items-center gap-3">
          <button
            onClick={handleShareCalendar}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 font-semibold text-white transition hover:bg-white/10 cursor-pointer"
            title="Share Public Booking Calendar via System Share"
          >
            <Share2 size={18} className="text-blue-400" />
            <span>Share Calendar</span>
          </button>

          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-black transition hover:bg-white/90 cursor-pointer"
          >
            <Plus size={18} />
            <span>Add Booking</span>
          </button>

          <div className="flex items-end self-start sm:self-auto h-full">
            <div className="flex rounded-xl bg-white/[0.03] p-1 border border-white/10">
              <button
                onClick={() => setSelectedView("table")}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${selectedView === "table"
                  ? "bg-white text-black"
                  : "text-zinc-400 hover:text-white"
                  }`}
              >
                Table
              </button>
              <button
                onClick={() => setSelectedView("calendar")}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${selectedView === "calendar"
                  ? "bg-white text-black"
                  : "text-zinc-400 hover:text-white"
                  }`}
              >
                Calendar
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar / Filters */}
      {/* <div className="px-6 py-4 border-b border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="max-w-xs w-full sm:w-auto">
          <label className="block text-xs text-zinc-400 mb-2">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#12151c] px-4 py-2 text-white outline-none"
          >
            <option value="" className="bg-[#12151c]">
              All
            </option>
            <option value="pending" className="bg-[#12151c]">
              Pending
            </option>
            <option value="approved" className="bg-[#12151c]">
              Approved
            </option>
            <option value="rejected" className="bg-[#12151c]">
              Rejected
            </option>
          </select>
        </div>

        <div className="flex items-end self-start sm:self-auto h-full">
          <div className="flex rounded-xl bg-white/[0.03] p-1 border border-white/10">
            <button
              onClick={() => setSelectedView("table")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                selectedView === "table"
                  ? "bg-white text-black"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Table
            </button>
            <button
              onClick={() => setSelectedView("calendar")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                selectedView === "calendar"
                  ? "bg-white text-black"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Calendar
            </button>
          </div>
        </div>
      </div> */}

      {/* Views */}
      <div>
        {selectedView === "table" ? (
          <ListBooking
            bookings={bookings}
            loading={bookingLoading}
            onRefresh={fetchBookings}
          />
        ) : (
          <Calender bookings={bookings} loading={bookingLoading} onRefresh={fetchBookings} />
        )}
      </div>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Booking"
      >
        <CreateBooking
          onClose={() => {
            setIsCreateModalOpen(false);
            fetchBookings();
          }}
        />
      </Modal>
    </section>
  );
}
