"use client";

import React, { useEffect, useState } from "react";
import { useProjectStore } from "@/context/ProjectContext";
import Loading from "@/components/Dashboard/Utils/Loading";
import Modal from "@/components/Dashboard/Utils/Modal";
import EditProject from "./EditProject";
import Link from "next/link";
import {
  Layers,
  Calendar,
  Clock,
  Edit,
  Building2,
  User as UserIcon,
  FileText,
  Tag,
  Activity,
  Briefcase,
  ListTodo,
  ExternalLink,
  BarChart3,
  AlertCircle,
  KeyRound,
} from "lucide-react";
import { format } from "date-fns";

interface DetailsProjectProps {
  projectId: string;
}

export default function DetailsProject({ projectId }: DetailsProjectProps) {
  const { getProject, getProjectTasks, getProjectCredentials, currentProject, projectLoading } = useProjectStore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [projectTasks, setProjectTasks] = useState<any[]>([]);
  const [taskStats, setTaskStats] = useState<any>(null);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [projectCredentials, setProjectCredentials] = useState<any[]>([]);
  const [credentialStats, setCredentialStats] = useState<any>(null);
  const [credentialsLoading, setCredentialsLoading] = useState(true);

  const fetchProjectDataAndTasks = () => {
    if (projectId) {
      getProject(projectId);
      setTasksLoading(true);
      getProjectTasks(projectId)
        .then((res: any) => {
          if (res?.success) {
            setProjectTasks(res.data || []);
            setTaskStats(res.stats || null);
          }
        })
        .catch(() => {})
        .finally(() => setTasksLoading(false));

      setCredentialsLoading(true);
      getProjectCredentials(projectId)
        .then((res: any) => {
          if (res?.success) {
            setProjectCredentials(res.data || []);
            setCredentialStats(res.stats || null);
          }
        })
        .catch(() => {})
        .finally(() => setCredentialsLoading(false));
    }
  };

  useEffect(() => {
    fetchProjectDataAndTasks();
  }, [projectId]);

  if (projectLoading || !currentProject) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loading />
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    active: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    "on-hold": "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    completed: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  };

  const taskStatusColors: Record<string, string> = {
    "to-do": "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20",
    "in-progress": "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20",
    review: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    completed: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
  };

  const priorityColors: Record<string, string> = {
    urgent: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
    high: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
    medium: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
    low: "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20",
  };

  const typeColors: Record<string, string> = {
    video: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
    social: "bg-pink-500/10 text-pink-400 border border-pink-500/20",
    web: "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20",
    podcast: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
    erp: "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
    other: "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20",
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    try {
      return format(new Date(dateStr), "PPP");
    } catch (e) {
      return dateStr;
    }
  };

  const formatShortDate = (dateStr?: string) => {
    if (!dateStr) return "No Date";
    try {
      return format(new Date(dateStr), "MMM dd, yyyy");
    } catch (e) {
      return dateStr;
    }
  };

  const clientObj =
    typeof currentProject.client === "object" ? currentProject.client : null;
  const customerObj =
    typeof currentProject.customer === "object" ? currentProject.customer : null;

  return (
    <div className="w-full mx-auto space-y-8 text-white">
      {/* Header Card */}
      <div className="relative overflow-hidden bg-[#12151c] border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shadow-inner">
              <Layers size={32} />
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {currentProject.name}
                </h1>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                    statusColors[currentProject.status] || "bg-white/10 text-white"
                  }`}
                >
                  {currentProject.status.replace("-", " ")}
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                    typeColors[currentProject.type] || "bg-zinc-500/10 text-zinc-300 border border-zinc-500/20"
                  }`}
                >
                  {currentProject.type} Project
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm text-zinc-400 mt-2">
                {clientObj && (
                  <span className="inline-flex items-center gap-1.5 text-zinc-300">
                    <Building2 size={14} className="text-purple-400" />
                    Client: <strong>{clientObj.name}</strong>
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsEditModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-xl text-sm font-medium text-white transition duration-200 cursor-pointer shadow-lg hover:shadow-purple-500/5 active:scale-95"
          >
            <Edit size={16} className="text-purple-400" />
            <span>Edit Project</span>
          </button>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Overview & Description */}
        <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition duration-300 flex flex-col justify-between shadow-lg md:col-span-2 lg:col-span-1">
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2.5 pb-4 mb-4 border-b border-white/5">
              <FileText className="text-purple-400" size={18} />
              <span>Project Overview</span>
            </h2>
            <div className="space-y-4 text-sm">
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                  Description
                </span>
                <p className="text-zinc-300 leading-relaxed bg-white/[0.02] p-3.5 rounded-xl border border-white/5 min-h-[90px]">
                  {currentProject.description || (
                    <span className="text-zinc-500 italic">
                      No description available for this project.
                    </span>
                  )}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2">
                <div>
                  <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                    Category Type
                  </span>
                  <span className="text-zinc-200 font-medium capitalize flex items-center gap-1.5">
                    <Tag size={14} className="text-zinc-500" />
                    {currentProject.type}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                    Status State
                  </span>
                  <span className="text-zinc-200 font-medium capitalize flex items-center gap-1.5">
                    <Activity size={14} className="text-zinc-500" />
                    {currentProject.status.replace("-", " ")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Client & Ownership */}
        <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition duration-300 flex flex-col justify-between shadow-lg">
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2.5 pb-4 mb-4 border-b border-white/5">
              <Building2 className="text-cyan-400" size={18} />
              <span>Client & Ownership</span>
            </h2>
            <div className="space-y-4 text-sm">
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                  Assigned Client
                </span>
                <span className="text-zinc-200 font-medium flex items-center gap-2">
                  <Building2 size={14} className="text-zinc-500" />
                  {clientObj ? (
                    <>
                      {clientObj.name}{" "}
                      {clientObj.clientId && (
                        <span className="text-xs text-zinc-500 font-mono">
                          ({clientObj.clientId})
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-zinc-500 italic">Internal / Unassigned</span>
                  )}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                  Created By
                </span>
                <span className="text-zinc-200 font-medium flex items-center gap-2">
                  <UserIcon size={14} className="text-zinc-500" />
                  {currentProject.createdBy ? (
                    currentProject.createdBy.name
                  ) : (
                    <span className="text-zinc-500 italic">System Admin</span>
                  )}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                  Customer Tenant
                </span>
                <span className="text-zinc-200 font-medium flex items-center gap-2">
                  <Briefcase size={14} className="text-zinc-500" />
                  {customerObj ? (
                    <>
                      {customerObj.name}{" "}
                      <span className="text-xs text-zinc-500 font-mono">
                        ({customerObj.customerId})
                      </span>
                    </>
                  ) : (
                    <span className="text-zinc-500 italic">Global</span>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline & Schedule */}
        <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition duration-300 flex flex-col justify-between shadow-lg">
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2.5 pb-4 mb-4 border-b border-white/5">
              <Calendar className="text-emerald-400" size={18} />
              <span>Project Schedule</span>
            </h2>
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/[0.02] p-3 rounded-xl border border-white/5">
                  <span className="text-zinc-500 block text-[11px] uppercase font-semibold mb-1">
                    Start Date
                  </span>
                  <span className="text-zinc-200 font-medium flex items-center gap-1.5 text-xs">
                    <Calendar size={13} className="text-emerald-400 shrink-0" />
                    {formatDate(currentProject.startDate)}
                  </span>
                </div>
                <div className="bg-white/[0.02] p-3 rounded-xl border border-white/5">
                  <span className="text-zinc-500 block text-[11px] uppercase font-semibold mb-1">
                    Target End Date
                  </span>
                  <span className="text-zinc-200 font-medium flex items-center gap-1.5 text-xs">
                    <Calendar size={13} className="text-amber-400 shrink-0" />
                    {formatDate(currentProject.endDate)}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                  Record Created
                </span>
                <span className="text-zinc-300 font-medium flex items-center gap-2">
                  <Clock size={14} className="text-zinc-500" />
                  {formatDate(currentProject.createdAt)}
                </span>
              </div>

              {/* <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                  Project UUID
                </span>
                <span className="text-zinc-400 font-mono text-xs block truncate p-2 bg-black/40 rounded-lg border border-white/5 mt-1">
                  {currentProject._id}
                </span>
              </div> */}
            </div>
          </div>
        </div>
      </div>

      {/* Project Tasks & Execution Section */}
      <div className="bg-[#12151c] border border-white/10 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-400">
              <ListTodo size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Project Tasks & Execution Progress
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Breakdown of all deliverables and employee task allocations under this project
              </p>
            </div>
          </div>

          {taskStats && (
            <div className="flex items-center gap-2 flex-wrap text-xs font-medium">
              <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-zinc-300 flex items-center gap-1.5">
                <BarChart3 size={14} className="text-purple-400" />
                Total: <strong>{taskStats.total}</strong>
              </span>
              <span className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-lg text-cyan-400">
                In Progress: <strong>{taskStats.inProgress}</strong>
              </span>
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-400">
                Review: <strong>{taskStats.review}</strong>
              </span>
              <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
                Completed: <strong>{taskStats.completed}</strong>
              </span>
            </div>
          )}
        </div>

        {tasksLoading ? (
          <div className="py-12 text-center text-zinc-500 text-sm animate-pulse">
            Loading project tasks...
          </div>
        ) : projectTasks && projectTasks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="bg-white/[0.03] text-zinc-400 text-[11px] uppercase tracking-wider border-b border-white/5">
                  <th className="py-3 px-4 rounded-tl-lg font-semibold">Task Name</th>
                  <th className="py-3 px-4 font-semibold">Assigned To</th>
                  <th className="py-3 px-4 font-semibold">Priority</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Due Date</th>
                  {/* <th className="py-3 px-4 text-right rounded-tr-lg font-semibold">Action</th> */}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {projectTasks.map((task) => (
                  <tr key={task._id} className="hover:bg-white/[0.02] transition duration-150">
                    <td className="py-3.5 px-4 font-medium text-white">
                      <div className="flex items-center gap-2">
                        <ListTodo size={15} className="text-zinc-500 shrink-0" />
                        <span className="truncate max-w-[220px] sm:max-w-[300px]">{task.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {task.assignedTo ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-[10px] font-bold text-cyan-400 shrink-0">
                            {task.assignedTo.name ? task.assignedTo.name.charAt(0).toUpperCase() : "U"}
                          </div>
                          <span className="text-zinc-200 font-medium text-xs">{task.assignedTo.name}</span>
                        </div>
                      ) : (
                        <span className="text-zinc-500 italic text-xs">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${priorityColors[task.priority] || "bg-white/10 text-white"}`}>
                        {task.priority || "Normal"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${taskStatusColors[task.status] || "bg-white/10 text-white"}`}>
                        {task.status ? task.status.replace("-", " ") : "Pending"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400 text-xs font-medium">
                      {formatShortDate(task.dueDate)}
                    </td>
                    {/* <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/dashboard/task/${task._id}`}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-lg text-xs font-medium text-purple-400 transition duration-150"
                      >
                        <span>View</span>
                        <ExternalLink size={12} />
                      </Link>
                    </td> */}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 bg-black/20 border border-white/5 rounded-xl text-center flex flex-col items-center justify-center">
            <AlertCircle size={32} className="text-zinc-600 mb-2" />
            <p className="text-zinc-400 font-medium text-sm">No tasks currently registered under this project</p>
            <p className="text-zinc-600 text-xs mt-1">When tasks are created for this project, they will appear here automatically.</p>
          </div>
        )}
      </div>

      {/* Project Credentials Section */}
      <div className="bg-[#12151c] border border-white/10 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <KeyRound size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Project Credentials
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                All general and development credentials registered under this project
              </p>
            </div>
          </div>

          {credentialStats && (
            <div className="flex items-center gap-2 flex-wrap text-xs font-medium">
              <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-zinc-300 flex items-center gap-1.5">
                <BarChart3 size={14} className="text-indigo-400" />
                Total: <strong>{credentialStats.total}</strong>
              </span>
              <span className="px-3 py-1 bg-zinc-500/10 border border-zinc-500/20 rounded-lg text-zinc-300">
                General: <strong>{credentialStats.general}</strong>
              </span>
              <span className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-lg text-indigo-400">
                Development: <strong>{credentialStats.development}</strong>
              </span>
            </div>
          )}
        </div>

        {credentialsLoading ? (
          <div className="py-12 text-center text-zinc-500 text-sm animate-pulse">
            Loading project credentials...
          </div>
        ) : projectCredentials && projectCredentials.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="bg-white/[0.03] text-zinc-400 text-[11px] uppercase tracking-wider border-b border-white/5">
                  <th className="py-3 px-4 rounded-tl-lg font-semibold">Credential Name</th>
                  <th className="py-3 px-4 font-semibold">Type</th>
                  <th className="py-3 px-4 font-semibold">Username / URL</th>
                  <th className="py-3 px-4 font-semibold">Created By</th>
                  <th className="py-3 px-4 font-semibold">Created Date</th>
                  <th className="py-3 px-4 text-right rounded-tr-lg font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {projectCredentials.map((cred) => {
                  const isDev = cred.credentialType === "development";
                  const displayUser = isDev
                    ? cred.development?.adminAccess?.username || ""
                    : cred.general?.username || "";
                  const displayUrl = isDev
                    ? cred.development?.livePublicUrl ||
                      cred.development?.adminAccess?.url ||
                      cred.development?.sourceRepo?.repoUrl ||
                      cred.development?.designUrl ||
                      ""
                    : cred.general?.url || "";

                  return (
                    <tr key={cred._id} className="hover:bg-white/[0.02] transition duration-150">
                      <td className="py-3.5 px-4 font-medium text-white">
                        <div className="flex items-center gap-2">
                          <KeyRound size={15} className="text-zinc-500 shrink-0" />
                          <span className="truncate max-w-[220px] sm:max-w-[300px]">{cred.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                            isDev
                              ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                              : "bg-zinc-500/10 text-zinc-300 border border-zinc-500/20"
                          }`}
                        >
                          {cred.credentialType || "general"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-300 text-xs">
                        <div className="flex flex-col gap-0.5 max-w-[240px]">
                          {displayUser && (
                            <span className="truncate text-zinc-200">{displayUser}</span>
                          )}
                          {displayUrl ? (
                            <a
                              href={displayUrl.startsWith("http") ? displayUrl : `https://${displayUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="truncate text-blue-400 hover:underline"
                            >
                              {displayUrl}
                            </a>
                          ) : (
                            !displayUser && <span className="text-zinc-500 italic">N/A</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-300 text-xs">
                        {cred.createdBy?.name || <span className="text-zinc-500 italic">N/A</span>}
                      </td>
                      <td className="py-3.5 px-4 text-zinc-400 text-xs font-medium">
                        {formatShortDate(cred.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/dashboard/credential/${cred._id}`}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-lg text-xs font-medium text-indigo-400 transition duration-150"
                        >
                          <span>View</span>
                          <ExternalLink size={12} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 bg-black/20 border border-white/5 rounded-xl text-center flex flex-col items-center justify-center">
            <AlertCircle size={32} className="text-zinc-600 mb-2" />
            <p className="text-zinc-400 font-medium text-sm">No credentials currently registered under this project</p>
            <p className="text-zinc-600 text-xs mt-1">When credentials are added to this project, they will appear here automatically.</p>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Project Details"
      >
        <EditProject
          projectId={projectId}
          onClose={() => {
            setIsEditModalOpen(false);
            fetchProjectDataAndTasks();
          }}
        />
      </Modal>
    </div>
  );
}
