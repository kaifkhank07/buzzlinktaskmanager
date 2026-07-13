"use client";

import React, { useState } from "react";
import Loading from "@/components/Dashboard/Utils/Loading";
import BookingCalendar from "./Calender/BookingCalendar";
import type { Booking } from "@/context/BookingContext";
import { useBookingStore } from "@/context/BookingContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";
import EditBooking from "./EditBooking";
import { Pencil, Trash2, Clock, Folder, Cpu, AlignLeft } from "lucide-react";

interface CalenderProps {
  bookings: Booking[];
  loading: boolean;
  onRefresh: () => void;
}

export default function Calender({ bookings, loading, onRefresh }: CalenderProps) {
  const { deleteBooking } = useBookingStore();

  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  if (loading && bookings.length === 0) {
    return (
      <div className="flex items-center justify-center p-12 bg-[#0c0f14]">
        <Loading />
      </div>
    );
  }

  const handleDelete = async () => {
    if (!selectedBooking) return;

    await deleteBooking(selectedBooking._id);
    setSelectedBooking(null);
    setIsDeleteModalOpen(false);
    onRefresh();
  };

  const formatBookingDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatBookingTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="p-6 bg-[#0c0f14] text-white">
      <BookingCalendar
        bookings={bookings}
        loading={loading}
        onEventClick={(booking: Booking) => {
          setSelectedBooking(booking);
          setIsDetailModalOpen(true);
        }}
      />

      {/* Details Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Booking Details"
      >
        {selectedBooking && (
          <div className="space-y-6 text-white p-2">
            {/* Actions */}
            <div className="flex justify-end gap-3 pb-4 border-b border-white/10">
              <button
                onClick={() => {
                  setIsDetailModalOpen(false);
                  setIsEditModalOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-amber-400 hover:bg-white/10 transition cursor-pointer"
              >
                <Pencil size={14} />
                <span>Edit</span>
              </button>
              <button
                onClick={() => {
                  setIsDetailModalOpen(false);
                  setIsDeleteModalOpen(true);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-white/10 transition cursor-pointer"
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            </div>

            {/* Title & Status */}
            <div className="flex items-start gap-3">
              <div
                className="w-4 h-4 rounded-full mt-1.5 border border-white/20 shrink-0"
                style={{
                  backgroundColor:
                    selectedBooking.status === "approved"
                      ? "#22c55e"
                      : selectedBooking.status === "pending"
                      ? "#eab308"
                      : "#ef4444",
                }}
              />
              <div>
                <h3 className="text-xl font-bold">{selectedBooking.name}</h3>
                <span className="inline-block text-xs font-medium text-zinc-400 mt-0.5 capitalize">
                  {selectedBooking.status}
                </span>
              </div>
            </div>

            {/* Time Details */}
            <div className="flex items-start gap-3 text-zinc-300">
              <Clock className="w-5 h-5 mt-0.5 text-zinc-400 shrink-0" />
              <div className="text-sm space-y-1">
                <p className="font-semibold text-white">
                  {formatBookingDate(selectedBooking.startTime)}
                </p>
                <p className="text-xs text-zinc-400">
                  {formatBookingTime(selectedBooking.startTime)} - {formatBookingTime(selectedBooking.endTime)}
                </p>
              </div>
            </div>

            {/* Project Details */}
            <div className="flex items-start gap-3 text-zinc-300 text-sm">
              <Folder className="w-5 h-5 text-zinc-400 shrink-0" />
              <div>
                <p className="text-zinc-400 text-xs">Project</p>
                <p className="font-medium text-white">
                  {typeof selectedBooking.project === "object" && selectedBooking.project !== null
                    ? selectedBooking.project?.name
                    : selectedBooking.project || "N/A"}
                </p>
              </div>
            </div>

            {/* Resource Details */}
            <div className="flex items-start gap-3 text-zinc-300 text-sm">
              <Cpu className="w-5 h-5 text-zinc-400 shrink-0" />
              <div>
                <p className="text-zinc-400 text-xs">Resource</p>
                <p className="font-medium text-white">
                  {typeof selectedBooking.resource === "object" && selectedBooking.resource !== null
                    ? selectedBooking.resource?.name
                    : selectedBooking.resource || "No Resource"}
                </p>
              </div>
            </div>

            {/* Description Details */}
            {selectedBooking.description && (
              <div className="flex items-start gap-3 text-zinc-300 text-sm">
                <AlignLeft className="w-5 h-5 text-zinc-400 shrink-0" />
                <div>
                  <p className="text-zinc-400 text-xs">Description</p>
                  <p className="font-medium text-white whitespace-pre-line">
                    {selectedBooking.description}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Booking"
      >
        {selectedBooking && (
          <EditBooking
            bookingId={selectedBooking._id}
            onClose={() => {
              setIsEditModalOpen(false);
              onRefresh();
            }}
          />
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Booking"
        message="Are you sure you want to delete this booking? This action cannot be undone."
      />
    </div>
  );
}