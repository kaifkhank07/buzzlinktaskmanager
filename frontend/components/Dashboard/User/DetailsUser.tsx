"use client";

import React, { useEffect, useState } from "react";
import { useUserStore } from "@/context/UserContext";
import Loading from "@/components/Dashboard/Utils/Loading";
import Modal from "@/components/Dashboard/Utils/Modal";
import EditUser from "./EditUser";
import Link from "next/link";
import {
  User as UserIcon,
  Mail,
  Phone,
  Building2,
  Shield,
  Briefcase,
  Calendar,
  Clock,
  Edit,
  CheckCircle2,
  XCircle,
  Hash,
  ListTodo,
  ExternalLink,
  BarChart3,
  AlertCircle,
  KeyRound,
} from "lucide-react";
import { format } from "date-fns";

interface DetailsUserProps {
  userId: string;
}

export default function DetailsUser({ userId }: DetailsUserProps) {
  const { getUser, getUserTasks, getUserCredentials, currentUser, userLoading } = useUserStore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [assignedTasks, setAssignedTasks] = useState<any[]>([]);
  const [taskStats, setTaskStats] = useState<any>(null);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [sharedCredentials, setSharedCredentials] = useState<any[]>([]);
  const [credentialStats, setCredentialStats] = useState<any>(null);
  const [credentialsLoading, setCredentialsLoading] = useState(true);

  const fetchUserDataAndTasks = () => {
    if (userId) {
      getUser(userId);
      setTasksLoading(true);
      getUserTasks(userId)
        .then((res: any) => {
          if (res?.success) {
            setAssignedTasks(res.data || []);
            setTaskStats(res.stats || null);
          }
        })
        .catch(() => { })
        .finally(() => setTasksLoading(false));

      setCredentialsLoading(true);
      getUserCredentials(userId)
        .then((res: any) => {
          if (res?.success) {
            setSharedCredentials(res.data || []);
            setCredentialStats(res.stats || null);
          }
        })
        .catch(() => { })
        .finally(() => setCredentialsLoading(false));
    }
  };

  useEffect(() => {
    fetchUserDataAndTasks();
  }, [userId]);

  if (userLoading || !currentUser) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loading />
      </div>
    );
  }

  const roleBadgeColor = {
    "super-admin": "bg-purple-500/10 text-purple-400 border border-purple-500/20",
    admin: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    employee: "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20",
  };

  const priorityColors: Record<string, string> = {
    urgent: "bg-rose-500/10 text-rose-400 border border-rose-500/20",
    high: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
    medium: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
    low: "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20",
  };

  const statusColors: Record<string, string> = {
    "to-do": "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20",
    "in-progress": "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20",
    review: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    completed: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    try {
      return format(new Date(dateStr), "PPP p");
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

  return (
    <div className="w-full mx-auto space-y-8 text-white">
      {/* Header Card */}
      <div className="relative overflow-hidden bg-[#12151c] border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shadow-inner">
              <UserIcon size={32} />
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {currentUser.name}
                </h1>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${roleBadgeColor[currentUser.type] || "bg-white/10 text-white"
                    }`}
                >
                  {currentUser.type}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${currentUser.isActive
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    }`}
                >
                  {currentUser.isActive ? (
                    <>
                      <CheckCircle2 size={12} /> Active
                    </>
                  ) : (
                    <>
                      <XCircle size={12} /> Inactive
                    </>
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-zinc-400 mt-2">
                <Hash size={14} className="text-zinc-500" />
                <span>
                  User ID: <strong className="text-zinc-300 font-mono">{currentUser.userId || currentUser._id}</strong>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsEditModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-xl text-sm font-medium text-white transition duration-200 cursor-pointer shadow-lg hover:shadow-cyan-500/5 active:scale-95"
          >
            <Edit size={16} className="text-cyan-400" />
            <span>Edit User</span>
          </button>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Contact & Identity */}
        <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition duration-300 flex flex-col justify-between shadow-lg">
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2.5 pb-4 mb-4 border-b border-white/5">
              <Mail className="text-cyan-400" size={18} />
              <span>Contact & Identity</span>
            </h2>
            <div className="space-y-4 text-sm">
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">Email Address</span>
                <span className="text-zinc-200 font-medium flex items-center gap-2">
                  <Mail size={14} className="text-zinc-500" />
                  {currentUser.email || "No Email Provided"}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">Phone Number</span>
                <span className="text-zinc-200 font-medium flex items-center gap-2">
                  <Phone size={14} className="text-zinc-500" />
                  {currentUser.phone || "Not Provided"}
                </span>
              </div>
              {/* <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">Associated Tenant / Customer</span>
                <span className="text-zinc-200 font-medium flex items-center gap-2">
                  <Building2 size={14} className="text-zinc-500" />
                  {currentUser.customer ? (
                    <>
                      {currentUser.customer.name}
                      <span className="text-xs text-zinc-500 font-mono">({currentUser.customer.customerId})</span>
                    </>
                  ) : (
                    <span className="text-zinc-500 italic">System / Unassigned</span>
                  )}
                </span>
              </div> */}
            </div>
          </div>
        </div>

        {/* Organization Role */}
        <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition duration-300 flex flex-col justify-between shadow-lg">
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2.5 pb-4 mb-4 border-b border-white/5">
              <Briefcase className="text-amber-400" size={18} />
              <span>Organization & Role</span>
            </h2>
            <div className="space-y-4 text-sm">
              {/* <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">Department</span>
                <span className="text-zinc-200 font-medium flex items-center gap-2">
                  <Briefcase size={14} className="text-zinc-500" />
                  {currentUser.department ? currentUser.department.name : "No Department Assigned"}
                </span>
              </div> */}
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">Role Permission Group</span>
                <span className="text-zinc-200 font-medium flex items-center gap-2">
                  <Shield size={14} className="text-zinc-500" />
                  {currentUser.role ? currentUser.role.name : "Default / Custom Role"}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">Account Privilege Level</span>
                <span className="text-zinc-200 font-semibold capitalize px-2 py-0.5 bg-white/[0.04] border border-white/10 rounded-md text-xs inline-block mt-0.5">
                  {currentUser.type.replace("-", " ")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline & System Info */}
        <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition duration-300 flex flex-col justify-between shadow-lg">
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2.5 pb-4 mb-4 border-b border-white/5">
              <Calendar className="text-emerald-400" size={18} />
              <span>Timeline & System Info</span>
            </h2>
            <div className="space-y-4 text-sm">
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">Created At</span>
                <span className="text-zinc-300 font-medium flex items-center gap-2">
                  <Calendar size={14} className="text-zinc-500" />
                  {formatDate(currentUser.createdAt)}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">Last Updated</span>
                <span className="text-zinc-300 font-medium flex items-center gap-2">
                  <Clock size={14} className="text-zinc-500" />
                  {formatDate(currentUser.updatedAt)}
                </span>
              </div>
              {/* <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">System UUID</span>
                <span className="text-zinc-400 font-mono text-xs block truncate p-2 bg-black/40 rounded-lg border border-white/5 mt-1">
                  {currentUser._id}
                </span>
              </div> */}
            </div>
          </div>
        </div>
      </div>

      {/* Related Tasks & Workload Section */}
      <div className="bg-[#12151c] border border-white/10 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400">
              <ListTodo size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Assigned Tasks & Workload Breakdown
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Overview of all project deliverables and tasks assigned to this employee
              </p>
            </div>
          </div>

          {taskStats && (
            <div className="flex items-center gap-2 flex-wrap text-xs font-medium">
              <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-zinc-300 flex items-center gap-1.5">
                <BarChart3 size={14} className="text-cyan-400" />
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
            Loading assigned tasks...
          </div>
        ) : assignedTasks && assignedTasks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="bg-white/[0.03] text-zinc-400 text-[11px] uppercase tracking-wider border-b border-white/5">
                  <th className="py-3 px-4 rounded-tl-lg font-semibold">Task Name</th>
                  <th className="py-3 px-4 font-semibold">Project</th>
                  <th className="py-3 px-4 font-semibold">Priority</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Due Date</th>
                  <th className="py-3 px-4 text-right rounded-tr-lg font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {assignedTasks.map((task) => (
                  <tr key={task._id} className="hover:bg-white/[0.02] transition duration-150">
                    <td className="py-3.5 px-4 font-medium text-white">
                      <div className="flex items-center gap-2">
                        <ListTodo size={15} className="text-zinc-500 shrink-0" />
                        <span className="truncate max-w-[220px] sm:max-w-[300px]">{task.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300">
                      {task.project ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-white/5 border border-white/10 rounded-md text-xs">
                          {task.project.name}
                        </span>
                      ) : (
                        <span className="text-zinc-500 italic text-xs">General / No Project</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${priorityColors[task.priority] || "bg-white/10 text-white"}`}>
                        {task.priority || "Normal"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${statusColors[task.status] || "bg-white/10 text-white"}`}>
                        {task.status ? task.status.replace("-", " ") : "Pending"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400 text-xs font-medium">
                      {formatShortDate(task.dueDate)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/dashboard/task/${task._id}`}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-lg text-xs font-medium text-cyan-400 transition duration-150"
                      >
                        <span>View</span>
                        <ExternalLink size={12} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 bg-black/20 border border-white/5 rounded-xl text-center flex flex-col items-center justify-center">
            <AlertCircle size={32} className="text-zinc-600 mb-2" />
            <p className="text-zinc-400 font-medium text-sm">No tasks currently assigned to this employee</p>
            <p className="text-zinc-600 text-xs mt-1">When tasks are assigned to this user, they will appear here automatically.</p>
          </div>
        )}
      </div>

      {/* Shared Credentials & Access Section */}
      <div className="bg-[#12151c] border border-white/10 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <KeyRound size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Shared Credentials & Access
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Credentials shared with or granted access to this user
              </p>
            </div>
          </div>

          {credentialStats && (
            <div className="flex items-center gap-2 flex-wrap text-xs font-medium">
              <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-zinc-300 flex items-center gap-1.5">
                <BarChart3 size={14} className="text-indigo-400" />
                Total: <strong>{credentialStats.total}</strong>
              </span>
              <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-300">
                Company: <strong>{credentialStats.company ?? 0}</strong>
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
            Loading shared credentials...
          </div>
        ) : sharedCredentials && sharedCredentials.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="bg-white/[0.03] text-zinc-400 text-[11px] uppercase tracking-wider border-b border-white/5">
                  <th className="py-3 px-4 rounded-tl-lg font-semibold">Credential Name</th>
                  <th className="py-3 px-4 font-semibold">Type</th>
                  <th className="py-3 px-4 font-semibold">Project</th>
                  <th className="py-3 px-4 font-semibold">Shared By</th>
                  <th className="py-3 px-4 font-semibold">Shared Date</th>
                  <th className="py-3 px-4 text-right rounded-tr-lg font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {sharedCredentials.map((access) => {
                  const cred = access.credential;
                  if (!cred) return null;
                  const isDev = cred.credentialType === "development";

                  return (
                    <tr key={access._id} className="hover:bg-white/[0.02] transition duration-150">
                      <td className="py-3.5 px-4 font-medium text-white">
                        <div className="flex items-center gap-2">
                          <KeyRound size={15} className="text-zinc-500 shrink-0" />
                          <span className="truncate max-w-[220px] sm:max-w-[300px]">{cred.name}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${isDev
                            ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                            : "bg-zinc-500/10 text-zinc-300 border border-zinc-500/20"
                            }`}
                        >
                          {cred.credentialType || "general"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-300">
                        {cred.scope === "company" ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-md text-xs font-medium">
                            Company-Wide
                          </span>
                        ) : cred.project ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-white/5 border border-white/10 rounded-md text-xs">
                            {cred.project.name}
                          </span>
                        ) : (
                          <span className="text-zinc-500 italic text-xs">No Project</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-zinc-300 text-xs">
                        {access.grantedBy?.name || <span className="text-zinc-500 italic">N/A</span>}
                      </td>
                      <td className="py-3.5 px-4 text-zinc-400 text-xs font-medium">
                        {formatShortDate(access.createdAt)}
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
            <p className="text-zinc-400 font-medium text-sm">No credentials currently shared with this user</p>
            <p className="text-zinc-600 text-xs mt-1">When credentials are shared with this user, they will appear here automatically.</p>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit User Details"
      >
        <EditUser
          userId={userId}
          onClose={() => {
            setIsEditModalOpen(false);
            fetchUserDataAndTasks();
          }}
        />
      </Modal>
    </div>
  );
}
