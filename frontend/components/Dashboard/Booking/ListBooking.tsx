"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useBookingStore, Booking } from "@/context/BookingContext";
import Loading from "@/components/Dashboard/Utils/Loading";
import Modal from "@/components/Dashboard/Utils/Modal";
import ConfirmModal from "@/components/Dashboard/Utils/ConfirmModal";
import EditBooking from "./EditBooking";

interface ListBookingProps {
  bookings: Booking[];
  loading: boolean;
  onRefresh: () => void;
}

export default function ListBooking({ bookings, loading, onRefresh }: ListBookingProps) {
  const router = useRouter();

  const { deleteBooking } = useBookingStore();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);

  const statusColors = {
    pending: "bg-amber-500/10 text-amber-500",
    approved: "bg-green-500/10 text-green-500",
    rejected: "bg-red-500/10 text-red-500",
  };

  const handleDelete = async () => {
    if (!selectedBookingId) return;

    await deleteBooking(selectedBookingId);

    setSelectedBookingId(null);
    setIsDeleteModalOpen(false);

    onRefresh();
  };

  return (
    <div className="bg-[#0c0f14] text-white">
      {loading && bookings.length === 0 ? (
        <Loading />
      ) : (
        <div className="p-6">
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-white/[0.02]">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 uppercase text-xs text-white">
                <tr>
                  <th className="px-6 py-4">Booking</th>
                  <th className="px-6 py-4">Project</th>
                  <th className="px-6 py-4">Start Time</th>
                  <th className="px-6 py-4">End Time</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {bookings.map((booking) => (
                  <tr
                    key={booking._id}
                    className="hover:bg-white/[0.03]"
                  >
                    <td className="px-6 py-4 font-medium text-white">
                      {booking.name}
                    </td>

                    <td className="px-6 py-4 text-zinc-300">
                      {typeof booking.project === "object"
                        ? booking.project?.name
                        : booking.project || "N/A"}
                    </td>

                    <td className="px-6 py-4">
                      {new Date(
                        booking.startTime
                      ).toLocaleString()}
                    </td>

                    <td className="px-6 py-4">
                      {new Date(
                        booking.endTime
                      ).toLocaleString()}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded px-2 py-1 text-xs capitalize ${statusColors[booking.status]
                          }`}
                      >
                        {booking.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() =>
                            router.push(`/dashboard/my-booking/${booking._id}`)
                          }
                          className="rounded-md border border-blue-500 px-3 py-1 text-sm font-medium text-blue-400 transition hover:bg-blue-500 hover:text-white cursor-pointer"
                        >
                          View
                        </button>

                        <button
                          onClick={() => {
                            setSelectedBookingId(booking._id);
                            setIsEditModalOpen(true);
                          }}
                          className="rounded-md border border-amber-500 px-3 py-1 text-sm font-medium text-amber-400 transition hover:bg-amber-500 hover:text-white cursor-pointer"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => {
                            setSelectedBookingId(booking._id);
                            setIsDeleteModalOpen(true);
                          }}
                          className="rounded-md border border-red-500 px-3 py-1 text-sm font-medium text-red-400 transition hover:bg-red-500 hover:text-white cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {bookings.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-8 text-center text-zinc-500"
                    >
                      No bookings found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Booking"
      >
        {selectedBookingId && (
          <EditBooking
            bookingId={selectedBookingId}
            onClose={() => {
              setIsEditModalOpen(false);
              onRefresh();
            }}
          />
        )}
      </Modal>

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