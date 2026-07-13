"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type ViewType = "dayGridMonth" | "timeGridWeek" | "timeGridDay";

interface CalendarHeaderProps {
  currentDate: Date;
  currentView: ViewType;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onViewChange: (view: ViewType) => void;
}

export default function CalendarHeader({
  currentDate,
  currentView,
  onPrevious,
  onNext,
  onToday,
  onViewChange,
}: CalendarHeaderProps) {
  const getMonthTitle = () => {
    return currentDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  };

  const getDateRange = () => {
    if (currentView === "dayGridMonth") {
      return getMonthTitle();
    }

    if (currentView === "timeGridWeek") {
      const startOfWeek = new Date(currentDate);
      startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);

      return `${startOfWeek.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })} - ${endOfWeek.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })}`;
    }

    return currentDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const viewOptions = [
    { label: "Month", value: "dayGridMonth" as const },
    { label: "Week", value: "timeGridWeek" as const },
    { label: "Day", value: "timeGridDay" as const },
  ];

  return (
    <div className="mb-6 rounded-xl border border-white/10 bg-[#12151c] p-4">
      {/* Top Row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={onPrevious}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white transition hover:bg-white/10"
          >
            <ChevronLeft size={18} />
          </button>

          <button
            onClick={onToday}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
          >
            Today
          </button>

          <button
            onClick={onNext}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white transition hover:bg-white/10"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Title */}
        <h2 className="flex-1 text-center text-xl font-bold text-white">
          {getDateRange()}
        </h2>

        {/* View Buttons */}
        <div className="flex justify-center gap-2 lg:justify-end">
          {viewOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onViewChange(option.value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                currentView === option.value
                  ? "bg-indigo-600 text-white"
                  : "border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// 'use client';

// import React from 'react';
// import { Button } from '@/components/ui/button';
// import { ChevronLeft, ChevronRight } from 'lucide-react';

// type ViewType = 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay';

// interface CalendarHeaderProps {
//   currentDate: Date;
//   currentView: ViewType;
//   onPrevious: () => void;
//   onNext: () => void;
//   onToday: () => void;
//   onViewChange: (view: ViewType) => void;
// }

// const CalendarHeader: React.FC<CalendarHeaderProps> = ({
//   currentDate,
//   currentView,
//   onPrevious,
//   onNext,
//   onToday,
//   onViewChange,
// }) => {
//   const getMonthTitle = (): string => {
//     return currentDate.toLocaleDateString('en-US', {
//       month: 'long',
//       year: 'numeric',
//     });
//   };

//   const getDateRange = (): string => {
//     if (currentView === 'dayGridMonth') {
//       return getMonthTitle();
//     }

//     if (currentView === 'timeGridWeek') {
//       const startOfWeek = new Date(currentDate);
//       startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
//       const endOfWeek = new Date(startOfWeek);
//       endOfWeek.setDate(startOfWeek.getDate() + 6);

//       return `${startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
//     }

//     if (currentView === 'timeGridDay') {
//       return currentDate.toLocaleDateString('en-US', {
//         weekday: 'long',
//         month: 'long',
//         day: 'numeric',
//         year: 'numeric',
//       });
//     }

//     return getMonthTitle();
//   };

//   const viewOptions: { label: string; value: ViewType }[] = [
//     { label: 'Month', value: 'dayGridMonth' },
//     { label: 'Week', value: 'timeGridWeek' },
//     { label: 'Day', value: 'timeGridDay' },
//   ];

//   return (
//     <div className="mb-6 flex flex-col gap-4 rounded-lg border border-white/10 bg-background/40 p-4 backdrop-blur-sm">
//       {/* Title and Navigation */}
//       <div className="flex items-center justify-between gap-4">
//         {/* Previous/Next/Today Buttons */}
//         <div className="flex items-center gap-2">
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={onPrevious}
//             className="border-white/10 hover:bg-white/5"
//           >
//             <ChevronLeft className="h-4 w-4" />
//           </Button>
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={onToday}
//             className="border-white/10 hover:bg-white/5 min-w-20"
//           >
//             Today
//           </Button>
//           <Button
//             variant="outline"
//             size="sm"
//             onClick={onNext}
//             className="border-white/10 hover:bg-white/5"
//           >
//             <ChevronRight className="h-4 w-4" />
//           </Button>
//         </div>

//         {/* Month/Date Title */}
//         <h2 className="text-xl font-bold text-foreground flex-1 text-center">{getDateRange()}</h2>

//         {/* Spacer */}
//         <div className="w-32"></div>
//       </div>

//       {/* View Switcher */}
//       <div className="flex items-center justify-end gap-2">
//         <span className="text-sm text-muted-foreground">View:</span>
//         <div className="flex gap-2">
//           {viewOptions.map((option) => (
//             <Button
//               key={option.value}
//               variant={currentView === option.value ? 'default' : 'outline'}
//               size="sm"
//               onClick={() => onViewChange(option.value)}
//               className={
//                 currentView === option.value
//                   ? 'bg-indigo-600 hover:bg-indigo-700'
//                   : 'border-white/10 hover:bg-white/5'
//               }
//             >
//               {option.label}
//             </Button>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CalendarHeader;
