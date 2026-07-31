"use client";

import React from "react";
import { Task } from "@/context/TaskContext";
import {
  Eye,
  Edit,
  Trash2,
  MessageSquare,
  RefreshCcw,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface TaskCardProps {
  task: Task;

  onView?: (taskId: string) => void;
  onEdit?: (taskId: string) => void;
  onDelete?: (taskId: string) => void;

  onStatus?: (taskId: string) => void;
  onComments?: (taskId: string) => void;

  hideEdit?: boolean;
  hideDelete?: boolean;
  disableDrag?: boolean;
}

export default function TaskCard({
  task,
  onView,
  onEdit,
  onDelete,
  onStatus,
  onComments,
  hideEdit = false,
  hideDelete = false,
  disableDrag = false,
}: TaskCardProps) {
  const router = useRouter();

  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>
  ) => {
    if (disableDrag) return;

    e.dataTransfer.setData("taskId", task._id);
    e.dataTransfer.effectAllowed = "move";
  };

  const priorityColors = {
    low: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    medium: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    high: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    urgent: "bg-red-500/10 text-red-500 border-red-500/20",
  };

  return (
    <div
      draggable={!disableDrag}
      onDragStart={handleDragStart}
      className={`bg-[#1a1d24] border border-white/5 rounded-xl p-4 hover:border-white/10 transition-colors shadow-sm w-[280px] shrink-0 mb-0 sm:w-full sm:shrink sm:mb-3 group ${disableDrag
        ? "cursor-default"
        : "cursor-grab active:cursor-grabbing"
        }`}
    >
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-medium text-white text-sm line-clamp-2">
          {task.name}
        </h4>

        <span
          className={`text-[10px] px-2 py-0.5 rounded-full border capitalize shrink-0 ml-2 ${priorityColors[task.priority]
            }`}
        >
          {task.priority}
        </span>
      </div>

      <div className="space-y-1.5 mb-3">
        {task.project &&
          typeof task.project === "object" && (
            <p className="text-xs text-zinc-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
              <span className="truncate">
                {task.project.name}
              </span>
            </p>
          )}

        {task.assignedTo &&
          typeof task.assignedTo === "object" && (
            <p className="text-xs text-zinc-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span className="truncate">
                {task.assignedTo.name}
              </span>
            </p>
          )}

        {task.dueDate && (
          <p className="text-xs text-zinc-500">
            Due:{" "}
            {new Date(task.dueDate).toLocaleDateString()}
          </p>
        )}

        {task.assignedDate && (
          <p className="text-xs text-zinc-500">
            Assigned:{" "}
            {new Date(task.assignedDate).toLocaleDateString()}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-white/5 pt-3">
        {onView && (
          <button
            onClick={() => onView(task._id)}
            className="p-2 text-cyan-400 hover:bg-cyan-500/10 rounded-md transition cursor-pointer relative after:absolute after:-inset-2 sm:after:hidden"
            title="Details"
          >
            <Eye size={14} />
          </button>
        )}

        {!hideEdit && (
          <button
            onClick={() => onEdit?.(task._id)}
            className="p-2 text-amber-400 hover:bg-amber-500/10 rounded-md relative after:absolute after:-inset-2 sm:after:hidden"
            title="Edit"
          >
            <Edit size={14} />
          </button>
        )}

        {!hideDelete && (
          <button
            onClick={() => onDelete?.(task._id)}
            className="p-2 text-red-400 hover:bg-red-500/10 rounded-md relative after:absolute after:-inset-2 sm:after:hidden"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        )}

        {onStatus && (
          <button
            onClick={() => onStatus(task._id)}
            className="p-2 text-amber-400 hover:bg-amber-500/10 rounded-md relative after:absolute after:-inset-2 sm:after:hidden"
            title="Status"
          >
            <RefreshCcw size={14} />
          </button>
        )}

        {onComments && (
          <button
            onClick={() => onComments(task._id)}
            className="p-2 text-cyan-400 hover:bg-cyan-500/10 rounded-md relative after:absolute after:-inset-2 sm:after:hidden"
            title="Comments"
          >
            <MessageSquare size={14} />
          </button>
        )}
      </div>
    </div>
  );
}


// import React from "react";
// import { Task } from "@/context/TaskContext";
// import { Eye, Edit, Trash2 } from "lucide-react";
// import { useRouter } from "next/navigation";

// interface TaskCardProps {
//   task: Task;
//   onEdit: (taskId: string) => void;
//   onDelete: (taskId: string) => void;
// }

// export default function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
//   const router = useRouter();

//   const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
//     e.dataTransfer.setData("taskId", task._id);
//     e.dataTransfer.effectAllowed = "move";
//   };

//   const priorityColors = {
//     low: "bg-blue-500/10 text-blue-500 border-blue-500/20",
//     medium: "bg-amber-500/10 text-amber-500 border-amber-500/20",
//     high: "bg-orange-500/10 text-orange-500 border-orange-500/20",
//     urgent: "bg-red-500/10 text-red-500 border-red-500/20",
//   };

//   return (
//     <div
//       draggable
//       onDragStart={handleDragStart}
//       className="bg-[#1a1d24] border border-white/5 rounded-xl p-4 cursor-grab active:cursor-grabbing hover:border-white/10 transition-colors shadow-sm mb-3 group"
//     >
//       <div className="flex justify-between items-start mb-2">
//         <h4 className="font-medium text-white text-sm line-clamp-2">{task.name}</h4>
//         <span
//           className={`text-[10px] px-2 py-0.5 rounded-full border capitalize shrink-0 ml-2 ${priorityColors[task.priority]
//             }`}
//         >
//           {task.priority}
//         </span>
//       </div>

//       <div className="space-y-1.5 mb-3">
//         {task.project && typeof task.project === "object" && (
//           <p className="text-xs text-zinc-400 flex items-center gap-1.5">
//             <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
//             <span className="truncate">{task.project.name}</span>
//           </p>
//         )}

//         {task.assignedTo && typeof task.assignedTo === "object" && (
//           <p className="text-xs text-zinc-400 flex items-center gap-1.5">
//             <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
//             <span className="truncate">{task.assignedTo.name}</span>
//           </p>
//         )}

//         {task.dueDate && (
//           <p className="text-xs text-zinc-500 mt-1">
//             Due: {new Date(task.dueDate).toLocaleDateString()}
//           </p>
//         )}
//       </div>

//       <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity justify-end border-t border-white/5 pt-2">
//         <button
//           onClick={() => router.push(`/dashboard/task/${task._id}`)}
//           className="p-1.5 text-blue-400 hover:bg-blue-500/10 rounded-md transition cursor-pointer"
//           title="View"
//         >
//           <Eye size={14} />
//         </button>
//         <button
//           onClick={() => onEdit(task._id)}
//           className="p-1.5 text-amber-400 hover:bg-amber-500/10 rounded-md transition cursor-pointer"
//           title="Edit"
//         >
//           <Edit size={14} />
//         </button>
//         <button
//           onClick={() => onDelete(task._id)}
//           className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-md transition cursor-pointer"
//           title="Delete"
//         >
//           <Trash2 size={14} />
//         </button>
//       </div>
//     </div>
//   );
// }
