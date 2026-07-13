'use client';

import React from 'react';
import { statusColorMap, statusDisplayMap } from './calendarColors';

const CalendarLegend: React.FC = () => {
  const statuses: Array<'pending' | 'approved' | 'rejected'> = [
    'pending',
    'approved',
    'rejected',
  ];

  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-6 rounded-lg border border-white/10 bg-background/40 p-4 backdrop-blur-sm">
      {statuses.map((status) => (
        <div key={status} className="flex items-center gap-3">
          {/* Color Dot */}
          <div
            className="h-3 w-3 rounded-full border border-white/20"
            style={{ backgroundColor: statusColorMap[status] }}
          ></div>
          {/* Label */}
          <span className="text-sm font-medium text-foreground capitalize">
            {statusDisplayMap[status]}
          </span>
        </div>
      ))}
    </div>
  );
};

export default CalendarLegend;
