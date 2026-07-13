'use client';

import React, { useRef, useCallback, useState, useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventClickArg } from "@fullcalendar/core";
import { Booking, convertBookingsToEvents, CalendarEvent } from './calendarUtils';
import CalendarHeader from './CalendarHeader';
import CalendarLegend from './CalendarLegend';
import './booking-calendar.css';

type ViewType = 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay';

interface BookingCalendarProps {
    bookings: Booking[];
    loading?: boolean;
    onEventClick: (booking: Booking) => void;
}

const BookingCalendar: React.FC<BookingCalendarProps> = ({
    bookings,
    loading = false,
    onEventClick,
}) => {
    const calendarRef = useRef<FullCalendar>(null);
    const [currentView, setCurrentView] = useState<ViewType>('dayGridMonth');
    const [currentDate, setCurrentDate] = useState<Date>(new Date());

    // Convert bookings to calendar events
    const events = useMemo<CalendarEvent[]>(() => {
        return convertBookingsToEvents(bookings);
    }, [bookings]);

    // Handle previous button
    const handlePrevious = useCallback(() => {
        const calendarApi = calendarRef.current?.getApi();
        if (calendarApi) {
            calendarApi.prev();
            setCurrentDate(new Date(calendarApi.getDate()));
        }
    }, []);

    // Handle next button
    const handleNext = useCallback(() => {
        const calendarApi = calendarRef.current?.getApi();
        if (calendarApi) {
            calendarApi.next();
            setCurrentDate(new Date(calendarApi.getDate()));
        }
    }, []);

    // Handle today button
    const handleToday = useCallback(() => {
        const calendarApi = calendarRef.current?.getApi();
        if (calendarApi) {
            calendarApi.today();
            setCurrentDate(new Date());
        }
    }, []);

    // Handle view change
    const handleViewChange = useCallback((view: ViewType) => {
        const calendarApi = calendarRef.current?.getApi();
        if (calendarApi) {
            calendarApi.changeView(view);
            setCurrentView(view);
        }
    }, []);

    // Handle date change
    const handleDatesSet = useCallback(() => {
        const calendarApi = calendarRef.current?.getApi();
        if (calendarApi) {
            setCurrentDate(new Date(calendarApi.getDate()));
        }
    }, []);

    // Handle event click
    const handleEventClick = useCallback(
        (clickInfo: EventClickArg) => {
            const booking = clickInfo.event.extendedProps.booking as Booking;
            onEventClick(booking);
        },
        [onEventClick]
    );

    return (
        <div className="w-full space-y-6">
            {/* Header with Controls */}
            <CalendarHeader
                currentDate={currentDate}
                currentView={currentView}
                onPrevious={handlePrevious}
                onNext={handleNext}
                onToday={handleToday}
                onViewChange={handleViewChange}
            />

            {/* Loading State */}
            {loading && (
                <div className="flex items-center justify-center rounded-lg border border-white/10 bg-background/40 p-8">
                    <div className="flex items-center gap-3">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
                        <span className="text-sm text-muted-foreground">Loading bookings...</span>
                    </div>
                </div>
            )}

            {/* Calendar */}
            {!loading && (
                <div className="overflow-hidden rounded-lg border border-white/10 bg-background/40 backdrop-blur-sm">
                    <FullCalendar
                        ref={calendarRef}
                        plugins={[
                            dayGridPlugin,
                            timeGridPlugin,
                            interactionPlugin,
                        ]}
                        initialView={currentView}
                        headerToolbar={false}
                        events={events}
                        eventClick={handleEventClick}
                        datesSet={handleDatesSet}
                        height="80vh"
                        nowIndicator
                        weekends
                        editable={false}
                        selectable={false}
                        dayMaxEventRows={3}
                        eventDisplay="block"
                        slotDuration="01:00:00"
                        slotLabelInterval="01:00"
                        slotMinTime="06:00:00"
                        slotMaxTime="22:00:00"
                        eventClassNames="booking-event"
                        dayCellClassNames="booking-day-cell"
                    />
                </div>
            )}

            {/* Legend */}
            <CalendarLegend />

            {/* Empty State */}
            {!loading && events.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-white/10 bg-background/40 p-12">
                    <p className="text-sm text-muted-foreground">No bookings scheduled</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Bookings will appear here once scheduled
                    </p>
                </div>
            )}
        </div>
    );
};

export default BookingCalendar;
