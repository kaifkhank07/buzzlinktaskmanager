"use client";

import React, { useEffect, useState } from "react";
import { useAuthStore } from "@/context/AuthContext";
import axios from "axios";
import Modal from "@/components/Dashboard/Utils/Modal";
import { toast } from "react-toastify";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Users,
  AlertCircle,
  Trash2,
  TrendingUp,
  UserCheck,
  Activity,
  ArrowUpRight,
  TrendingDown,
  Layers,
  ListTodo,
} from "lucide-react";

export default function Dashboard() {
  const { profile, backendUrl } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adminData, setAdminData] = useState<any>(null);
  const [employeeData, setEmployeeData] = useState<any>(null);
  const [isOverdueModalOpen, setIsOverdueModalOpen] = useState(false);
  const [overdueTasksList, setOverdueTasksList] = useState<any[]>([]);
  const [overdueLoading, setOverdueLoading] = useState(false);
  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);

  const priorityColors: Record<string, string> = {
    low: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    high: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    urgent: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  const fetchOverdueTasks = async (silent = false) => {
    try {
      if (!silent) setOverdueLoading(true);
      const isEmployee = profile?.type === "employee";
      const endpoint = isEmployee
        ? `${backendUrl}/api/task/frontend/my-tasks`
        : `${backendUrl}/api/task/frontend/list`;

      const res = await axios.get(endpoint, {
        params: {
          overdue: "true",
          isDeleted: false,
          limit: 100,
        },
        withCredentials: true,
      });

      if (res.data.success) {
        setOverdueTasksList(res.data.data);
      }
    } catch (err) {
      console.error("Error fetching overdue tasks:", err);
    } finally {
      if (!silent) setOverdueLoading(false);
    }
  };

  const handleOpenOverdueModal = () => {
    setIsOverdueModalOpen(true);
    fetchOverdueTasks();
  };

  const fetchDashboardData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setError(null);

      if (profile?.type === "super-admin") {
        const res = await axios.get(`${backendUrl}/api/dashboard/super-admin`, {
          withCredentials: true,
        });
        if (res.data.success) {
          setAdminData(res.data.data);
        } else {
          setError(res.data.message || "Failed to load super admin dashboard data");
        }
      } else if (profile?.type === "admin") {
        const res = await axios.get(`${backendUrl}/api/dashboard/admin`, {
          withCredentials: true,
        });
        if (res.data.success) {
          setAdminData(res.data.data);
        } else {
          setError(res.data.message || "Failed to load admin dashboard data");
        }
      } else if (profile?.type === "employee") {
        const res = await axios.get(`${backendUrl}/api/dashboard/employee`, {
          withCredentials: true,
        });
        if (res.data.success) {
          setEmployeeData(res.data.data);
        } else {
          setError(res.data.message || "Failed to load employee dashboard data");
        }
      }
    } catch (err: any) {
      console.error("Dashboard fetch error:", err);
      if (!silent) {
        setError(err.response?.data?.message || "Failed to fetch dashboard metrics");
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    if (profile) {
      fetchDashboardData();
    }
  }, [profile, backendUrl]);

  const handleMarkComplete = async (taskId: string) => {
    try {
      setCompletingTaskId(taskId);
      const res = await axios.patch(
        `${backendUrl}/api/task/frontend/status/${taskId}`,
        { status: "completed", message: "Task marked complete from overdue list" },
        { withCredentials: true }
      );

      if (res.data.success) {
        toast.success(res.data.message || "Task marked as completed");
        // Re-fetch overdue task list silently and refresh dashboard data
        await Promise.all([
          fetchOverdueTasks(true),
          fetchDashboardData(true)
        ]);
      } else {
        toast.error(res.data.message || "Failed to update task status");
      }
    } catch (err: any) {
      console.error("Error marking task complete:", err);
      toast.error(err.response?.data?.message || "Failed to update task status");
    } finally {
      setCompletingTaskId(null);
    }
  };

  // Loading Skeleton State
  if (loading) {
    return (
      <section className="min-h-screen bg-[#0c0f14] p-4 sm:p-6 text-white space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-48 bg-zinc-800 rounded-lg"></div>
          <div className="h-4 w-72 bg-zinc-800/60 rounded-lg"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-[#12151c] border border-white/5 rounded-2xl animate-pulse"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-80 bg-[#12151c] border border-white/5 rounded-2xl animate-pulse lg:col-span-2"></div>
          <div className="h-80 bg-[#12151c] border border-white/5 rounded-2xl animate-pulse"></div>
        </div>
      </section>
    );
  }

  // Error State
  if (error) {
    return (
      <section className="min-h-screen bg-[#0c0f14] p-4 sm:p-6 text-white flex flex-col items-center justify-center">
        <div className="bg-[#12151c] border border-red-500/10 rounded-2xl p-8 max-w-md text-center space-y-4">
          <AlertCircle size={48} className="text-red-500 mx-auto" />
          <h3 className="text-lg font-bold">Failed to Load Dashboard</h3>
          <p className="text-sm text-zinc-400">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2.5 font-semibold text-sm transition"
          >
            Retry Connection
          </button>
        </div>
      </section>
    );
  }

  // Render Admin Dashboard
  if (profile?.type === "admin" || profile?.type === "super-admin") {
    const { overview = {}, taskAnalytics = {}, employeeAnalytics = [], projectProgress = [], recentActivities = [] } = adminData || {};
    const byStatus = taskAnalytics.byStatus || {};
    const byPriority = taskAnalytics.byPriority || {};

    // Calculations for Donut Chart (Status)
    const statusTotal = (byStatus["to-do"] || 0) + (byStatus["in-progress"] || 0) + (byStatus["review"] || 0) + (byStatus["completed"] || 0) || 1;
    const todoPercentage = Math.round(((byStatus["to-do"] || 0) / statusTotal) * 100);
    const progressPercentage = Math.round(((byStatus["in-progress"] || 0) / statusTotal) * 100);
    const reviewPercentage = Math.round(((byStatus["review"] || 0) / statusTotal) * 100);
    const completedPercentage = Math.round(((byStatus["completed"] || 0) / statusTotal) * 100);

    return (
      <section className="min-h-screen bg-[#0c0f14] p-4 sm:p-6 text-white space-y-6">
        {/* WELCOME */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/5 pb-5 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Hello, {profile.name}! 👋
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Workspace analytics overview for <span className="text-indigo-400 font-semibold">{profile.customer?.name || "Buzzlink Customer"}</span>
            </p>
          </div>
          <div className="bg-[#12151c] border border-white/10 px-3.5 py-1.5 rounded-full text-xs font-semibold text-indigo-400 tracking-wider uppercase">
            {profile.type}
          </div>
        </div>

        {/* METRICS GRID */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 ${profile.type === "super-admin" ? "lg:grid-cols-5" : "lg:grid-cols-4"} gap-4 sm:gap-6`}>
          {/* Projects Card */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 hover:border-indigo-500/20 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl -mr-6 -mt-6"></div>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-zinc-400 font-medium tracking-wide uppercase">Total Projects</p>
                <h3 className="text-2xl font-bold mt-2.5">{overview.totalProjects || 0}</h3>
              </div>
              <div className="bg-indigo-500/10 p-2.5 rounded-xl text-indigo-400">
                <Briefcase size={20} />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 text-xs text-zinc-400">
              <span className="text-emerald-400 font-semibold">{overview.activeProjects || 0} Active</span>
              <span>•</span>
              <span>{overview.completedProjects || 0} Completed</span>
            </div>
          </div>

          {/* Tasks Card */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 hover:border-sky-500/20 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 rounded-full blur-2xl -mr-6 -mt-6"></div>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-zinc-400 font-medium tracking-wide uppercase">Total Tasks</p>
                <h3 className="text-2xl font-bold mt-2.5">{overview.totalTasks || 0}</h3>
              </div>
              <div className="bg-sky-500/10 p-2.5 rounded-xl text-sky-400">
                <ListTodo size={20} />
              </div>
            </div>
            <div className="flex items-center gap-1.5 mt-4 text-xs text-zinc-400">
              <span className="text-sky-400 font-semibold">{overview.inProgressTasks || 0} In Progress</span>
              <span>•</span>
              <span className="text-emerald-400 font-semibold">{overview.completedTasks || 0} Done</span>
            </div>
          </div>

          {/* Overdue Card */}
          <div
            onClick={handleOpenOverdueModal}
            className="bg-[#12151c] border border-white/5 rounded-2xl p-5 hover:border-red-500/20 transition-all group relative overflow-hidden cursor-pointer"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-2xl -mr-6 -mt-6"></div>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-zinc-400 font-medium tracking-wide uppercase">Overdue Tasks</p>
                <h3 className="text-2xl font-bold mt-2.5 text-red-400">{overview.overdueTasks || 0}</h3>
              </div>
              <div className="bg-red-500/10 p-2.5 rounded-xl text-red-400">
                <Clock size={20} />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 text-xs">
              {overview.overdueTasks > 0 ? (
                <span className="text-red-400 font-medium flex items-center gap-1">
                  <TrendingUp size={14} /> Attention Required
                </span>
              ) : (
                <span className="text-emerald-400 font-medium flex items-center gap-1">
                  <UserCheck size={14} /> All targets healthy
                </span>
              )}
            </div>
          </div>

          {/* Employees Card */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 hover:border-emerald-500/20 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl -mr-6 -mt-6"></div>
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-zinc-400 font-medium tracking-wide uppercase">Total Employees</p>
                <h3 className="text-2xl font-bold mt-2.5">{overview.totalEmployees || 0}</h3>
              </div>
              <div className="bg-emerald-500/10 p-2.5 rounded-xl text-emerald-400">
                <Users size={20} />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4 text-xs text-zinc-400">
              <span className="text-emerald-400 font-semibold">{overview.activeEmployees || 0} Active</span>
              <span>•</span>
              <span>{overview.totalEmployees - overview.activeEmployees || 0} Offline</span>
            </div>
          </div>

          {/* Customers Card (Only for Super Admin) */}
          {profile.type === "super-admin" && (
            <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 hover:border-violet-500/20 transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 rounded-full blur-2xl -mr-6 -mt-6"></div>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-zinc-400 font-medium tracking-wide uppercase">Total Customers</p>
                  <h3 className="text-2xl font-bold mt-2.5">{overview.totalCustomers || 0}</h3>
                </div>
                <div className="bg-violet-500/10 p-2.5 rounded-xl text-violet-400">
                  <Layers size={20} />
                </div>
              </div>
              <div className="flex items-center gap-2 mt-4 text-xs text-zinc-400">
                <span className="text-emerald-400 font-semibold">{overview.activeCustomers || 0} Active</span>
                <span>•</span>
                <span>{overview.totalCustomers - overview.activeCustomers || 0} Suspended</span>
              </div>
            </div>
          )}
        </div>

        {/* WORKLOADS & TASKS CHARTS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Custom Donut Chart & Task Distribution */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <Activity size={18} className="text-indigo-400" /> Task Distribution
            </h3>
            {/* Custom SVG Pie Chart */}
            <div className="relative flex justify-center py-6">
              <svg width="140" height="140" viewBox="0 0 36 36" className="transform -rotate-90">
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#27272a" strokeWidth="3" />
                {/* Completed - Green */}
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="3.2"
                  strokeDasharray={`${completedPercentage} ${100 - completedPercentage}`}
                  strokeDashoffset="0"
                />
                {/* In Progress - Sky */}
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="none"
                  stroke="#0ea5e9"
                  strokeWidth="3.2"
                  strokeDasharray={`${progressPercentage} ${100 - progressPercentage}`}
                  strokeDashoffset={`-${completedPercentage}`}
                />
                {/* Review - Indigo */}
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="3.2"
                  strokeDasharray={`${reviewPercentage} ${100 - reviewPercentage}`}
                  strokeDashoffset={`-${completedPercentage + progressPercentage}`}
                />
                {/* To-Do - Zinc */}
                <circle
                  cx="18"
                  cy="18"
                  r="15.915"
                  fill="none"
                  stroke="#71717a"
                  strokeWidth="3.2"
                  strokeDasharray={`${todoPercentage} ${100 - todoPercentage}`}
                  strokeDashoffset={`-${completedPercentage + progressPercentage + reviewPercentage}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black">{overview.totalTasks || 0}</span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Tasks</span>
              </div>
            </div>
            {/* Legend */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block"></span>
                <span className="text-zinc-400">Completed ({completedPercentage}%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500 block"></span>
                <span className="text-zinc-400">In Progress ({progressPercentage}%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 block"></span>
                <span className="text-zinc-400">Review ({reviewPercentage}%)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-500 block"></span>
                <span className="text-zinc-400">To-Do ({todoPercentage}%)</span>
              </div>
            </div>
          </div>

          {/* Projects progress tracker */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 lg:col-span-2 flex flex-col justify-between space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-semibold text-white">Project Health Overview</h3>
              <span className="text-xs text-zinc-500">Task completion progress</span>
            </div>
            <div className="space-y-4 overflow-y-auto max-h-60 pr-1 scrollbar-hide">
              {projectProgress.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 text-sm">No projects currently tracked.</div>
              ) : (
                projectProgress.map((proj: any) => (
                  <div key={proj._id} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold text-zinc-200">{proj.name}</span>
                      <span className="text-xs text-zinc-400">{proj.progress}% ({proj.completedTasks}/{proj.totalTasks} Tasks)</span>
                    </div>
                    <div className="w-full bg-zinc-800/50 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-sky-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${proj.progress}%` }}
                      ></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* WORKLOADS & ACTIVITIES */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Employee Workload Summary */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 lg:col-span-2 space-y-4">
            <h3 className="text-base font-semibold text-white">Employee Workload</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-zinc-400 text-xs uppercase">
                    <th className="py-3 font-semibold">Employee</th>
                    <th className="py-3 font-semibold">Workload Status</th>
                    <th className="py-3 font-semibold text-center">Completed</th>
                    <th className="py-3 font-semibold text-center">Total Tasks</th>
                    <th className="py-3 font-semibold text-right">Success Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {employeeAnalytics.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-10 text-zinc-500">
                        No workloads assigned yet.
                      </td>
                    </tr>
                  ) : (
                    employeeAnalytics.map((emp: any) => (
                      <tr key={emp.employeeId} className="hover:bg-white/[0.01] transition-colors">
                        <td className="py-3.5">
                          <div className="font-medium text-zinc-200">{emp.name}</div>
                          <div className="text-xs text-zinc-500">{emp.email}</div>
                        </td>
                        <td className="py-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-sky-500 block"></span>
                            <span className="text-xs text-zinc-300">
                              {emp.inProgressTasks} In Progress
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 text-center text-emerald-400 font-semibold">{emp.completedTasks}</td>
                        <td className="py-3.5 text-center text-zinc-400 font-medium">{emp.totalTasks}</td>
                        <td className="py-3.5 text-right font-bold text-zinc-200">{emp.completionRate}%</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Activity Log */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-semibold text-white">Recent Activity Log</h3>
            <div className="space-y-4 overflow-y-auto max-h-80 pr-1 scrollbar-hide">
              {recentActivities.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 text-sm">No activity recorded.</div>
              ) : (
                recentActivities.map((act: any, i: number) => (
                  <div key={i} className="flex gap-3 relative pb-2 group">
                    {i !== recentActivities.length - 1 && (
                      <span className="absolute left-[9px] top-6 bottom-0 w-0.5 bg-zinc-800"></span>
                    )}
                    <div className="z-10 mt-1">
                      {act.type === "project_created" && (
                        <div className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-[10px]">
                          <Briefcase size={10} />
                        </div>
                      )}
                      {act.type === "task_created" && (
                        <div className="w-5 h-5 rounded-full bg-sky-500/10 text-sky-400 flex items-center justify-center text-[10px]">
                          <ListTodo size={10} />
                        </div>
                      )}
                      {act.type === "task_completed" && (
                        <div className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-[10px]">
                          <CheckCircle2 size={10} />
                        </div>
                      )}
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs text-zinc-200 leading-normal">{act.description}</p>
                      <span className="text-[10px] text-zinc-500 block">
                        {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{" "}
                        {new Date(act.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <Modal
          isOpen={isOverdueModalOpen}
          onClose={() => setIsOverdueModalOpen(false)}
          title="Overdue Tasks"
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4 text-white">
            {overdueLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="h-20 bg-zinc-800/40 rounded-xl animate-pulse border border-white/5"
                  ></div>
                ))}
              </div>
            ) : overdueTasksList.length === 0 ? (
              <div className="text-center py-10 text-zinc-400 space-y-2">
                <div className="text-4xl">🎉</div>
                <p className="font-semibold text-lg text-white">No Overdue Tasks!</p>
                <p className="text-sm text-zinc-500">
                  You've got everything completed or on track. Keep up the excellent work!
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1 scrollbar-hide">
                {overdueTasksList.map((task: any) => (
                  <div
                    key={task._id}
                    className="bg-[#181b24] border border-white/5 hover:border-red-500/30 transition-all rounded-xl p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3"
                  >
                    <div className="space-y-1.5 font-sans">
                      <h4 className="font-semibold text-white text-sm sm:text-base">
                        {task.name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                        {task.project?.name && (
                          <span className="flex items-center gap-1 bg-white/[0.03] border border-white/5 px-2 py-0.5 rounded-md">
                            <Briefcase size={12} className="text-zinc-500" />
                            {task.project.name}
                          </span>
                        )}
                        {task.assignedTo?.name && (
                          <span className="flex items-center gap-1 bg-white/[0.03] border border-white/5 px-2 py-0.5 rounded-md">
                            <UserCheck size={12} className="text-zinc-500" />
                            {task.assignedTo.name}
                          </span>
                        )}
                        {task.dueDate && (
                          <span className="flex items-center gap-1 text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-md">
                            <Clock size={12} />
                            {new Date(task.dueDate).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide uppercase border ${priorityColors[task.priority] ||
                          "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                          }`}
                      >
                        {task.priority}
                      </div>
                      <button
                        onClick={() => handleMarkComplete(task._id)}
                        disabled={completingTaskId === task._id}
                        className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors border border-emerald-500/20 shadow-sm cursor-pointer"
                      >
                        {/* {completingTaskId === task._id ? (
                          <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        ) : (
                          <CheckCircle2 size={13} />
                        )} 
                        <span className="whitespace-nowrap">Mark Complete</span> */}
                        {completingTaskId === task._id ? (
                          <span className="whitespace-nowrap">Completing...</span>
                        ) : (
                          <span className="whitespace-nowrap">Mark Complete</span>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal>
      </section>
    );
  }

  // Render Employee Dashboard
  if (profile?.type === "employee") {
    const { overview = {}, recentActivity = {}, myProjects = [], productivity = {} } = employeeData || {};
    const { recentlyAssigned = [], recentlyCompleted = [], recentStatusChanges = [] } = recentActivity;

    return (
      <section className="min-h-screen bg-[#0c0f14] p-4 sm:p-6 text-white space-y-6">
        {/* WELCOME */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-white/5 pb-5 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Hello, {profile.name}! 👋
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Your personalized workspace overview and productivity indicators
            </p>
          </div>
          <div className="bg-[#12151c] border border-white/10 px-3.5 py-1.5 rounded-full text-xs font-semibold text-indigo-400 tracking-wider uppercase">
            Employee Workspace
          </div>
        </div>

        {/* METRICS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
          {/* Total Tasks */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 hover:border-indigo-500/20 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/5 rounded-full blur-2xl -mr-6 -mt-6"></div>
            <p className="text-xs text-zinc-400 font-medium tracking-wide uppercase">My Tasks</p>
            <h3 className="text-2xl font-bold mt-2.5">{overview.myTasks || 0}</h3>
            <div className="flex items-center gap-1.5 mt-4 text-[10px] text-zinc-500 font-medium">
              <span>ASSIGNED TO ME</span>
            </div>
          </div>

          {/* Pending Tasks */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 hover:border-zinc-500/20 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-zinc-500/5 rounded-full blur-2xl -mr-6 -mt-6"></div>
            <p className="text-xs text-zinc-400 font-medium tracking-wide uppercase">Pending</p>
            <h3 className="text-2xl font-bold mt-2.5 text-zinc-300">{overview.pendingTasks || 0}</h3>
            <div className="flex items-center gap-1.5 mt-4 text-[10px] text-zinc-500 font-medium">
              <span>TO-DO STATUS</span>
            </div>
          </div>

          {/* In Progress */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 hover:border-sky-500/20 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-sky-500/5 rounded-full blur-2xl -mr-6 -mt-6"></div>
            <p className="text-xs text-zinc-400 font-medium tracking-wide uppercase">In Progress</p>
            <h3 className="text-2xl font-bold mt-2.5 text-sky-400">{overview.inProgressTasks || 0}</h3>
            <div className="flex items-center gap-1.5 mt-4 text-[10px] text-sky-500/20 font-medium">
              <span className="text-sky-400/80">CURRENT WORKFLOW</span>
            </div>
          </div>

          {/* Completed */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 hover:border-emerald-500/20 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-2xl -mr-6 -mt-6"></div>
            <p className="text-xs text-zinc-400 font-medium tracking-wide uppercase">Completed</p>
            <h3 className="text-2xl font-bold mt-2.5 text-emerald-400">{overview.completedTasks || 0}</h3>
            <div className="flex items-center gap-1.5 mt-4 text-[10px] text-emerald-500/20 font-medium">
              <span className="text-emerald-400/80">FINISHED TARGETS</span>
            </div>
          </div>

          {/* Overdue */}
          <div
            onClick={handleOpenOverdueModal}
            className="bg-[#12151c] border border-white/5 rounded-2xl p-5 hover:border-red-500/20 transition-all group relative overflow-hidden cursor-pointer"
          >
            <div className="absolute top-0 right-0 w-20 h-20 bg-red-500/5 rounded-full blur-2xl -mr-6 -mt-6"></div>
            <p className="text-xs text-zinc-400 font-medium tracking-wide uppercase">Overdue Tasks</p>
            <h3 className="text-2xl font-bold mt-2.5 text-red-400">{overview.overdueTasks || 0}</h3>
            <div className="flex items-center gap-1.5 mt-4 text-[10px] text-red-500/20 font-medium">
              <span className="text-red-400/80">OVER DUE DATE</span>
            </div>
          </div>
        </div>

        {/* PRODUCTIVITY & PROJECTS WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Productivity Board */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 flex flex-col justify-between space-y-4">
            <h3 className="text-base font-semibold text-white">Productivity Dashboard</h3>
            <div className="grid grid-cols-2 gap-4 py-3">
              <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3.5 text-center">
                <span className="text-xs text-zinc-500 block uppercase font-medium">This Week</span>
                <span className="text-xl font-bold text-emerald-400 mt-1 block">{productivity.completedThisWeek || 0}</span>
                <span className="text-[10px] text-zinc-400 mt-0.5 block">Tasks Done</span>
              </div>
              <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3.5 text-center">
                <span className="text-xs text-zinc-500 block uppercase font-medium">This Month</span>
                <span className="text-xl font-bold text-indigo-400 mt-1 block">{productivity.completedThisMonth || 0}</span>
                <span className="text-[10px] text-zinc-400 mt-0.5 block">Tasks Done</span>
              </div>
            </div>
            {/* Custom Circular Radial Indicator */}
            <div className="flex items-center gap-4 border-t border-white/5 pt-4">
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg width="60" height="60" viewBox="0 0 36 36" className="transform -rotate-90">
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#27272a" strokeWidth="3" />
                  <circle
                    cx="18"
                    cy="18"
                    r="15.915"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="3"
                    strokeDasharray={`${productivity.completionPercentage || 0} ${100 - (productivity.completionPercentage || 0)}`}
                  />
                </svg>
                <span className="absolute text-[11px] font-bold text-zinc-200">
                  {productivity.completionPercentage || 0}%
                </span>
              </div>
              <div>
                <span className="text-sm font-semibold text-zinc-200 block">Overall Target Success</span>
                <span className="text-xs text-zinc-500 mt-0.5 block">
                  You have a pending workload of <span className="text-sky-400 font-semibold">{productivity.pendingWorkload || 0} tasks</span>
                </span>
              </div>
            </div>
          </div>

          {/* Assigned Projects */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 lg:col-span-2 flex flex-col justify-between space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-semibold text-white">Projects Workspace</h3>
              <span className="text-xs text-zinc-500">Your task completion percentage</span>
            </div>
            <div className="space-y-4 overflow-y-auto max-h-60 pr-1 scrollbar-hide">
              {myProjects.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 text-sm">
                  You are not assigned to any projects.
                </div>
              ) : (
                myProjects.map((proj: any) => (
                  <div key={proj._id} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold text-zinc-200">{proj.name}</span>
                      <span className="text-xs text-zinc-400">
                        {proj.myProgress}% ({proj.myCompletedTasks}/{proj.myTotalTasks} Tasks)
                      </span>
                    </div>
                    <div className="w-full bg-zinc-800/50 rounded-full h-1.5">
                      <div
                        className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${proj.myProgress}%` }}
                      ></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* WORKLOADS & TIMELINES */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recently Assigned Tasks */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-semibold text-white">Recently Assigned Tasks</h3>
            <div className="divide-y divide-white/5 overflow-y-auto max-h-60 pr-1 scrollbar-hide">
              {recentlyAssigned.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 text-sm">No pending assignments.</div>
              ) : (
                recentlyAssigned.map((task: any) => (
                  <div key={task._id} className="py-3 flex justify-between items-center group">
                    <div className="space-y-1">
                      <span className="font-semibold text-zinc-200 text-sm">{task.name}</span>
                      <span className="text-[11px] text-indigo-400/80 bg-indigo-500/5 border border-indigo-500/10 px-2 py-0.5 rounded-full block w-max">
                        {task.project?.name || "No Project"}
                      </span>
                    </div>
                    <span className="text-[11px] text-zinc-500">
                      {new Date(task.assignedDate || task.createdAt).toLocaleDateString([], {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Status Updates */}
          <div className="bg-[#12151c] border border-white/5 rounded-2xl p-5 space-y-4">
            <h3 className="text-base font-semibold text-white">Recent Status Updates</h3>
            <div className="space-y-4 overflow-y-auto max-h-60 pr-1 scrollbar-hide">
              {recentStatusChanges.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 text-sm">No recent updates.</div>
              ) : (
                recentStatusChanges.map((log: any, i: number) => (
                  <div key={i} className="flex gap-3 relative pb-1">
                    {i !== recentStatusChanges.length - 1 && (
                      <span className="absolute left-[9px] top-6 bottom-0 w-0.5 bg-zinc-800"></span>
                    )}
                    <div className="z-10 mt-1">
                      <div className="w-5 h-5 rounded-full bg-sky-500/10 text-sky-400 flex items-center justify-center text-[10px]">
                        <Clock size={10} />
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-xs text-zinc-200">
                        Status of <span className="font-semibold text-zinc-100">{log.taskName}</span> changed from{" "}
                        <span className="text-zinc-400 uppercase text-[10px] bg-zinc-800 px-1 rounded">{log.from}</span> to{" "}
                        <span className="text-emerald-400 uppercase text-[10px] bg-emerald-500/10 px-1 rounded">{log.to}</span>
                      </p>
                      <span className="text-[10px] text-zinc-500 block">
                        {new Date(log.changedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}{" "}
                        {new Date(log.changedAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <Modal
          isOpen={isOverdueModalOpen}
          onClose={() => setIsOverdueModalOpen(false)}
          title="Overdue Tasks"
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4 text-white">
            {overdueLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="h-20 bg-zinc-800/40 rounded-xl animate-pulse border border-white/5"
                  ></div>
                ))}
              </div>
            ) : overdueTasksList.length === 0 ? (
              <div className="text-center py-10 text-zinc-400 space-y-2">
                <div className="text-4xl">🎉</div>
                <p className="font-semibold text-lg text-white">No Overdue Tasks!</p>
                <p className="text-sm text-zinc-500">
                  You've got everything completed or on track. Keep up the excellent work!
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1 scrollbar-hide">
                {overdueTasksList.map((task: any) => (
                  <div
                    key={task._id}
                    className="bg-[#181b24] border border-white/5 hover:border-red-500/30 transition-all rounded-xl p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3"
                  >
                    <div className="space-y-1.5 font-sans">
                      <h4 className="font-semibold text-white text-sm sm:text-base">
                        {task.name}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                        {task.project?.name && (
                          <span className="flex items-center gap-1 bg-white/[0.03] border border-white/5 px-2 py-0.5 rounded-md">
                            <Briefcase size={12} className="text-zinc-500" />
                            {task.project.name}
                          </span>
                        )}
                        {task.assignedTo?.name && (
                          <span className="flex items-center gap-1 bg-white/[0.03] border border-white/5 px-2 py-0.5 rounded-md">
                            <UserCheck size={12} className="text-zinc-500" />
                            {task.assignedTo.name}
                          </span>
                        )}
                        {task.dueDate && (
                          <span className="flex items-center gap-1 text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-md">
                            <Clock size={12} />
                            {new Date(task.dueDate).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide uppercase border ${priorityColors[task.priority] ||
                          "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                          }`}
                      >
                        {task.priority}
                      </div>
                      <button
                        onClick={() => handleMarkComplete(task._id)}
                        disabled={completingTaskId === task._id}
                        className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors border border-emerald-500/20 shadow-sm cursor-pointer"
                      >
                        {completingTaskId === task._id ? (
                          <span className="whitespace-nowrap">Completing...</span>
                        ) : (
                          <span className="whitespace-nowrap">Mark Complete</span>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal>
      </section>
    );
  }

  return null;
}
