import { formatDistanceToNow, format, differenceInMinutes } from 'date-fns';
import { statusColorMap } from './calendarColors';
import { Booking } from '@/context/BookingContext';
export type { Booking };

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  extendedProps: {
    booking: Booking;
    backgroundColor: string;
    borderColor: string;
  };
  backgroundColor: string;
  borderColor: string;
  textColor: string;
}

export const convertBookingsToEvents = (bookings: Booking[]): CalendarEvent[] => {
  if (!bookings || !Array.isArray(bookings)) return [];
  return bookings
    .filter((booking) => {
      if (!booking || !booking.startTime || !booking.endTime) return false;
      const start = new Date(booking.startTime);
      const end = new Date(booking.endTime);
      return !isNaN(start.getTime()) && !isNaN(end.getTime());
    })
    .map((booking) => {
      const startDate = new Date(booking.startTime);
      const endDate = new Date(booking.endTime);
      const backgroundColor = statusColorMap[booking.status] || '#6366f1';

      return {
        id: booking._id,
        title: booking.name,
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        backgroundColor,
        borderColor: backgroundColor,
        textColor: '#000000',
        extendedProps: {
          booking,
          backgroundColor,
          borderColor: backgroundColor,
        },
      };
    });
};

export const formatEventTime = (startTime: string | Date, endTime: string | Date): string => {
  const start = new Date(startTime);
  const end = new Date(endTime);
  return `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`;
};

export const getBookingDuration = (startTime: string | Date, endTime: string | Date): number => {
  const start = new Date(startTime);
  const end = new Date(endTime);
  return differenceInMinutes(end, start);
};

export const formatDurationText = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};
