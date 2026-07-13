'use client';

import React from 'react';
import { EventContentArg } from '@fullcalendar/core';
import { Booking, formatEventTime, formatDurationText, getBookingDuration } from './calendarUtils';
import { statusDisplayMap } from './calendarColors';

interface BookingEventProps {
  event: EventContentArg;
  onClick?: (booking: Booking) => void;
}

const BookingEvent: React.FC<BookingEventProps> = ({ event, onClick }) => {
  const booking = event.event.extendedProps.booking as Booking;
  const status = booking.status as 'pending' | 'approved' | 'rejected';
  const duration = getBookingDuration(booking.startTime, booking.endTime);
  const statusDisplay = statusDisplayMap[status] || 'Unknown';

  const handleClick = () => {
    onClick?.(booking);
  };

  const projectName = typeof booking.project === 'object' && booking.project !== null
    ? booking.project?.name
    : booking.project || 'N/A';

  const resourceName = typeof booking.resource === 'object' && booking.resource !== null
    ? booking.resource?.name
    : booking.resource || 'No Resource';

  return (
    <div
      onClick={handleClick}
      className="group relative flex cursor-pointer flex-col rounded-lg border border-white/10 bg-gradient-to-br p-3 transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/20"
      style={{
        backgroundColor: event.event.backgroundColor,
        borderColor: event.event.borderColor,
      }}
    >
      {/* Event Title */}
      <h3 className="truncate font-semibold text-sm group-hover:text-base transition-all" style={{ color: '#000000' }}>
        {booking.name}
      </h3>

      {/* Project Name */}
      <p className="truncate text-xs opacity-80" style={{ color: '#000000' }}>
        {projectName}
      </p>

      {/* Resource Name */}
      <p className="truncate text-xs opacity-75" style={{ color: '#000000' }}>
        {resourceName}
      </p>

      {/* Time */}
      <p className="text-xs mt-1 font-medium opacity-85" style={{ color: '#000000' }}>
        {formatEventTime(booking.startTime, booking.endTime)}
      </p>

      {/* Duration */}
      <p className="text-xs opacity-70" style={{ color: '#000000' }}>
        {formatDurationText(duration)}
      </p>

      {/* Status Badge */}
      <div className="mt-2 flex items-center justify-start">
        <span
          className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium"
          style={{
            backgroundColor: `${event.event.backgroundColor}dd`,
            color: '#000000',
          }}
        >
          {statusDisplay}
        </span>
      </div>
    </div>
  );
};

export default BookingEvent;
