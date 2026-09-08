"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useBookingStore, DayAvailability } from "@/context/BookingContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import { Calendar, ChevronLeft, ChevronRight, Clock, CheckCircle2, XCircle } from "lucide-react";

export default function PublicBookingPage() {
  const { getPublicAvailability, bookingLoading } = useBookingStore();

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [availabilityData, setAvailabilityData] = useState<DayAvailability[]>([]);
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1; // 1-indexed for API

  const fetchAvailability = async () => {
    try {
      const data = await getPublicAvailability(year, month);
      setAvailabilityData(data || []);
    } catch (err) {
      console.error("Failed to load availability:", err);
    }
  };

  useEffect(() => {
    fetchAvailability();
  }, [year, month]);

  // Calendar calculations
  const monthName = currentDate.toLocaleString("default", { month: "long" });

  const firstDayOfMonth = new Date(year, currentDate.getMonth(), 1);
  // Shift Sunday (0) to 6, Mon (1) to 0
  const startDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(year, currentDate.getMonth() + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, currentDate.getMonth() - 1, 1));
    setSelectedDateStr(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, currentDate.getMonth() + 1, 1));
    setSelectedDateStr(null);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
    setSelectedDateStr(null);
  };

  // Map availability array to lookup dictionary
  const availabilityMap = useMemo(() => {
    const map: Record<string, DayAvailability> = {};
    availabilityData.forEach((item) => {
      map[item.date] = item;
    });
    return map;
  }, [availabilityData]);

  const selectedDayInfo = useMemo(() => {
    if (!selectedDateStr) return null;
    return availabilityMap[selectedDateStr] || null;
  }, [selectedDateStr, availabilityMap]);

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  const getDateStatus = (dateStr: string) => {
    const dateObj = new Date(`${dateStr}T23:59:59`);
    if (dateObj < now && dateStr !== todayStr) {
      return { label: "PAST", shortLabel: "Past", type: "past" };
    }

    const item = availabilityMap[dateStr];
    if (!item) return { label: "AVAILABLE", shortLabel: "Avail", type: "available" };

    if (item.firstHalf === "available" && item.secondHalf === "available") {
      return { label: "AVAILABLE", shortLabel: "Avail", type: "available" };
    }
    if (item.firstHalf === "blocked" && item.secondHalf === "blocked") {
      return { label: "FULLY BOOKED", shortLabel: "Booked", type: "blocked" };
    }
    return { label: "PARTIALLY AVAILABLE", shortLabel: "Partial", type: "partial" };
  };

  const handleDateClick = (dateStr: string) => {
    const status = getDateStatus(dateStr);
    if (status.type === "past") return;

    setSelectedDateStr(dateStr);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0c0f14] text-white p-3 sm:p-6 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 bg-white/[0.02] border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-6">
          <div>
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-white">
                  Booking Availability Calendar
                </h1>
                <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">
                  Click any date to view slots availability.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
            <button
              onClick={handleToday}
              className="px-2.5 py-1.5 rounded-lg border border-white/10 bg-white/5 text-xs font-semibold text-zinc-300 hover:bg-white/10 transition cursor-pointer"
            >
              Today
            </button>

            <div className="flex items-center gap-1 bg-white/[0.03] border border-white/10 rounded-xl p-1">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-300 hover:text-white transition cursor-pointer"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="px-2 sm:px-3 text-xs font-bold text-white min-w-[100px] sm:min-w-[120px] text-center uppercase tracking-wide">
                {monthName} {year}
              </span>

              <button
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-300 hover:text-white transition cursor-pointer"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Calendar View Container */}
        <div className="bg-white/[0.02] border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-6">

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2 sm:mb-4 text-center">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <div key={day} className="text-[10px] sm:text-xs font-bold text-zinc-400 uppercase tracking-wider py-1">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Days */}
          {bookingLoading ? (
            <div className="h-64 sm:h-96 flex items-center justify-center text-zinc-400 text-sm">
              <div className="flex items-center gap-3">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                <span>Loading availability...</span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {/* Empty padding cells */}
              {Array.from({ length: startDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} className="h-16 sm:h-20 md:h-24 rounded-lg sm:rounded-xl bg-transparent"></div>
              ))}

              {/* Days */}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const dayStr = String(dayNum).padStart(2, "0");
                const monthStr = String(month).padStart(2, "0");
                const dateStr = `${year}-${monthStr}-${dayStr}`;

                const status = getDateStatus(dateStr);
                const isSelected = selectedDateStr === dateStr;
                const isToday = dateStr === todayStr;
                const isPast = status.type === "past";

                let styleClass = "bg-white/[0.03] border-white/10 hover:border-white/20 text-white cursor-pointer";
                let badgeClass = "bg-zinc-800 text-zinc-400";

                if (isPast) {
                  styleClass = "bg-white/[0.01] border-white/5 text-zinc-600 cursor-not-allowed opacity-40";
                  badgeClass = "bg-zinc-900 text-zinc-600";
                } else if (status.type === "available") {
                  styleClass = "bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-500/60 text-emerald-300 cursor-pointer";
                  badgeClass = "bg-emerald-950 text-emerald-400 border border-emerald-500/30";
                } else if (status.type === "partial") {
                  styleClass = "bg-amber-500/10 border-amber-500/30 hover:border-amber-500/60 text-amber-300 cursor-pointer";
                  badgeClass = "bg-amber-950 text-amber-400 border border-amber-500/30";
                } else if (status.type === "blocked") {
                  styleClass = "bg-rose-500/10 border-rose-500/30 hover:border-rose-500/60 text-rose-300 cursor-pointer";
                  badgeClass = "bg-rose-950 text-rose-400 border border-rose-500/30";
                }

                if (isSelected) {
                  styleClass += " ring-2 ring-blue-500 ring-offset-2 ring-offset-[#0c0f14]";
                }

                return (
                  <button
                    key={dateStr}
                    disabled={isPast}
                    onClick={() => handleDateClick(dateStr)}
                    className={`h-16 sm:h-20 md:h-24 p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl border transition flex flex-col justify-between text-left ${styleClass}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className={`text-xs sm:text-sm font-bold ${isToday ? "bg-blue-600 text-white px-1.5 sm:px-2 py-0.5 rounded" : ""}`}>
                        {dayNum}
                      </span>
                    </div>

                    <span className={`text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0.5 rounded font-bold truncate w-full text-center tracking-tight ${badgeClass}`}>
                      <span className="hidden sm:inline">{status.label}</span>
                      <span className="sm:hidden">{status.shortLabel}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Legend */}
          <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-white/10 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-[10px] sm:text-xs text-zinc-400">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-500 shrink-0"></span>
              <span>Available</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-500 shrink-0"></span>
              <span>Partially Available</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-rose-500 shrink-0"></span>
              <span>Fully Booked</span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-zinc-700 shrink-0"></span>
              <span>Past Date</span>
            </div>
          </div>
        </div>

      </div>

      {/* Slot Details Modal Dialog */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Daily Slot Details"
      >
        {selectedDateStr && (
          <div className="space-y-4 sm:space-y-6 text-white p-1">
            {/* Selected Date Header */}
            <div>
              <span className="text-[10px] sm:text-xs text-zinc-400 uppercase tracking-wider font-bold">Selected Date</span>
              <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                {new Date(`${selectedDateStr}T00:00:00`).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </h3>
            </div>

            {/* Slot 1: First Half */}
            <div className="bg-white/[0.03] border border-white/10 rounded-xl p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span className="font-semibold text-xs sm:text-sm text-white">First Half</span>
                </div>

                {getDateStatus(selectedDateStr).type === "past" ? (
                  <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-500">
                    PAST
                  </span>
                ) : selectedDayInfo?.firstHalf === "available" ? (
                  <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> AVAILABLE
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full bg-rose-950 text-rose-400 border border-rose-500/30">
                    <XCircle className="w-3.5 h-3.5" /> BLOCKED
                  </span>
                )}
              </div>

              <p className="text-xs text-zinc-400 font-medium pl-6">
                09:00 AM &ndash; 03:00 PM
              </p>
            </div>

            {/* Slot 2: Second Half */}
            <div className="bg-white/[0.03] border border-white/10 rounded-xl p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
                  <span className="font-semibold text-xs sm:text-sm text-white">Second Half</span>
                </div>

                {getDateStatus(selectedDateStr).type === "past" ? (
                  <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-500">
                    PAST
                  </span>
                ) : selectedDayInfo?.secondHalf === "available" ? (
                  <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" /> AVAILABLE
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full bg-rose-950 text-rose-400 border border-rose-500/30">
                    <XCircle className="w-3.5 h-3.5" /> BLOCKED
                  </span>
                )}
              </div>

              <p className="text-xs text-zinc-400 font-medium pl-6">
                03:00 PM &ndash; 06:00 PM
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
