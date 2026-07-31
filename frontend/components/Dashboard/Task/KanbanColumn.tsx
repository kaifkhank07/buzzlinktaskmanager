import React from "react";
import { Task } from "@/context/TaskContext";
import TaskCard from "./TaskCard";

interface KanbanColumnProps {
  id: string;
  title: string;
  tasks: Task[];

  onDropTask?: (taskId: string, status: string) => void;

  onView?: (id: string) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;

  onStatus?: (id: string) => void;
  onComments?: (id: string) => void;

  hideEdit?: boolean;
  hideDelete?: boolean;
  disableDrag?: boolean;
}

export default function KanbanColumn({
  id,
  title,
  tasks,
  onDropTask,
  onView,
  onEdit,
  onDelete,
  onStatus,
  onComments,
  hideEdit = false,
  hideDelete = false,
  disableDrag = false,
}: KanbanColumnProps) {
  // const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
  //   if (disableDrag) return;

  //   e.preventDefault();
  //   e.dataTransfer.dropEffect = "move";
  // };

  const handleDragOver = (
    e: React.DragEvent<HTMLDivElement>
  ) => {
    if (disableDrag) return;

    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  // const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
  //   if (disableDrag) return;

  //   e.preventDefault();

  //   const taskId = e.dataTransfer.getData("taskId");

  //   if (taskId && onDropTask) {
  //     onDropTask(taskId, id);
  //   }
  // };

  const handleDrop = (
    e: React.DragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();

    if (disableDrag || !onDropTask) return;

    const taskId = e.dataTransfer.getData("taskId");

    if (taskId) {
      onDropTask(taskId, id);
    }
  };

  return (
    <div
      className="flex flex-col bg-[#12151c] rounded-xl border border-white/5 h-auto sm:h-[calc(100vh-220px)] overflow-hidden"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className="p-4 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
        <h3 className="font-semibold text-white/90 text-sm uppercase tracking-wider">
          {title}
        </h3>

        <span className="bg-white/10 text-white/70 text-xs px-2 py-0.5 rounded-full font-medium">
          {tasks.length}
        </span>
      </div>

      <div className="flex-1 flex flex-row sm:flex-col gap-3 sm:gap-0 items-start sm:items-stretch overflow-x-auto sm:overflow-x-hidden overflow-y-hidden sm:overflow-y-auto p-3 custom-scrollbar scrollbar-hide">
        {tasks.map((task) => (
          <TaskCard
            key={task._id}
            task={task}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatus={onStatus}
            onComments={onComments}
            hideEdit={hideEdit}
            hideDelete={hideDelete}
            disableDrag={disableDrag}
          />
        ))}

        {tasks.length === 0 && (
          <div className="h-full flex items-center justify-center border-2 border-dashed border-white/5 rounded-lg p-6 text-center">
            <p className="text-sm text-zinc-500">No tasks</p>
          </div>
        )}
      </div>
    </div>
  );
}


// import React from "react";
// import { Task } from "@/context/TaskContext";
// import TaskCard from "./TaskCard";

// interface KanbanColumnProps {
//   id: string;
//   title: string;
//   tasks: Task[];
//   onDropTask: (taskId: string, targetStatus: string) => void;
//   onEdit: (taskId: string) => void;
//   onDelete: (taskId: string) => void;
// }

// export default function KanbanColumn({
//   id,
//   title,
//   tasks,
//   onDropTask,
//   onEdit,
//   onDelete,
// }: KanbanColumnProps) {
//   const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
//     e.preventDefault();
//     e.dataTransfer.dropEffect = "move";
//   };

//   const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
//     e.preventDefault();
//     const taskId = e.dataTransfer.getData("taskId");
//     if (taskId) {
//       onDropTask(taskId, id);
//     }
//   };

//   return (
//     <div
//       className="flex flex-col bg-[#12151c] rounded-xl border border-white/5 h-[calc(100vh-220px)] overflow-hidden"
//       onDragOver={handleDragOver}
//       onDrop={handleDrop}
//     >
//       <div className="p-4 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
//         <h3 className="font-semibold text-white/90 text-sm uppercase tracking-wider">{title}</h3>
//         <span className="bg-white/10 text-white/70 text-xs px-2 py-0.5 rounded-full font-medium">
//           {tasks.length}
//         </span>
//       </div>

//       <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
//         {tasks.map((task) => (
//           <TaskCard
//             key={task._id}
//             task={task}
//             onEdit={onEdit}
//             onDelete={onDelete}
//           />
//         ))}

//         {tasks.length === 0 && (
//           <div className="h-full flex items-center justify-center border-2 border-dashed border-white/5 rounded-lg p-6 text-center">
//             <p className="text-sm text-zinc-500">No tasks</p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
