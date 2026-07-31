"use client";

import React, { useEffect, useState } from "react";
import { useClientStore } from "@/context/ClientContext";
import Loading from "@/components/Dashboard/Utils/Loading";
import Modal from "@/components/Dashboard/Utils/Modal";
import EditClient from "./EditClient";
import Link from "next/link";
import {
  Building2,
  Mail,
  Phone,
  UserCheck,
  Calendar,
  Clock,
  Edit,
  CheckCircle2,
  XCircle,
  Hash,
  Briefcase,
  Layers,
  ExternalLink,
  BarChart3,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";

interface DetailsClientProps {
  clientId: string;
}

export default function DetailsClient({ clientId }: DetailsClientProps) {
  const { getClient, getClientProjects, currentClient, clientLoading } = useClientStore();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [clientProjects, setClientProjects] = useState<any[]>([]);
  const [projectStats, setProjectStats] = useState<any>(null);
  const [projectsLoading, setProjectsLoading] = useState(true);

  const fetchClientDataAndProjects = () => {
    if (clientId) {
      getClient(clientId);
      setProjectsLoading(true);
      getClientProjects(clientId)
        .then((res: any) => {
          if (res?.success) {
            setClientProjects(res.data || []);
            setProjectStats(res.stats || null);
          }
        })
        .catch(() => {})
        .finally(() => setProjectsLoading(false));
    }
  };

  useEffect(() => {
    fetchClientDataAndProjects();
  }, [clientId]);

  if (clientLoading || !currentClient) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loading />
      </div>
    );
  }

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

  const statusColors: Record<string, string> = {
    active: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    "on-hold": "bg-amber-500/10 text-amber-400 border border-amber-500/20",
    completed: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  };

  const typeColors: Record<string, string> = {
    video: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
    social: "bg-pink-500/10 text-pink-400 border border-pink-500/20",
    web: "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20",
    podcast: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
    erp: "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20",
    other: "bg-zinc-500/10 text-zinc-400 border border-zinc-500/20",
  };

  const customerObj =
    typeof currentClient.customer === "object" ? currentClient.customer : null;

  return (
    <div className="w-full mx-auto space-y-8 text-white">
      {/* Header Card */}
      <div className="relative overflow-hidden bg-[#12151c] border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner">
              <Building2 size={32} />
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {currentClient.name}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${
                    currentClient.isActive
                      ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                      : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                  }`}
                >
                  {currentClient.isActive ? (
                    <>
                      <CheckCircle2 size={12} /> Active Client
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
                  Client ID:{" "}
                  <strong className="text-zinc-300 font-mono">
                    {currentClient.clientId || currentClient._id}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsEditModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-xl text-sm font-medium text-white transition duration-200 cursor-pointer shadow-lg hover:shadow-indigo-500/5 active:scale-95"
          >
            <Edit size={16} className="text-indigo-400" />
            <span>Edit Client</span>
          </button>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Company & Contact */}
        <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition duration-300 flex flex-col justify-between shadow-lg">
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2.5 pb-4 mb-4 border-b border-white/5">
              <Mail className="text-indigo-400" size={18} />
              <span>Company Contact</span>
            </h2>
            <div className="space-y-4 text-sm">
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                  Primary Email
                </span>
                <span className="text-zinc-200 font-medium flex items-center gap-2">
                  <Mail size={14} className="text-zinc-500" />
                  {currentClient.email || "No Email Provided"}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                  Company Phone
                </span>
                <span className="text-zinc-200 font-medium flex items-center gap-2">
                  <Phone size={14} className="text-zinc-500" />
                  {currentClient.phone || "Not Provided"}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                  Associated Tenant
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
                    <span className="text-zinc-500 italic">Global / None</span>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Person Details */}
        <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition duration-300 flex flex-col justify-between shadow-lg">
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2.5 pb-4 mb-4 border-b border-white/5">
              <UserCheck className="text-emerald-400" size={18} />
              <span>Key Contact Person</span>
            </h2>
            {currentClient.contactPerson && currentClient.contactPerson.name ? (
              <div className="space-y-4 text-sm">
                <div>
                  <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                    Contact Name
                  </span>
                  <span className="text-zinc-200 font-semibold text-base block">
                    {currentClient.contactPerson.name}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                    Contact Email
                  </span>
                  <span className="text-zinc-200 font-medium flex items-center gap-2">
                    <Mail size={14} className="text-zinc-500" />
                    {currentClient.contactPerson.email || "No Email"}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                    Contact Phone
                  </span>
                  <span className="text-zinc-200 font-medium flex items-center gap-2">
                    <Phone size={14} className="text-zinc-500" />
                    {currentClient.contactPerson.phone || "No Phone"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-zinc-500 text-sm italic">
                  No contact person configured for this client.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Timeline & System Info */}
        <div className="bg-[#12151c] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition duration-300 flex flex-col justify-between shadow-lg">
          <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2.5 pb-4 mb-4 border-b border-white/5">
              <Calendar className="text-amber-400" size={18} />
              <span>System & Timeline</span>
            </h2>
            <div className="space-y-4 text-sm">
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                  Registered Date
                </span>
                <span className="text-zinc-300 font-medium flex items-center gap-2">
                  <Calendar size={14} className="text-zinc-500" />
                  {formatDate(currentClient.createdAt)}
                </span>
              </div>
              <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                  Last Updated
                </span>
                <span className="text-zinc-300 font-medium flex items-center gap-2">
                  <Clock size={14} className="text-zinc-500" />
                  {formatDate(currentClient.updatedAt)}
                </span>
              </div>
              {/* <div>
                <span className="text-zinc-500 block text-xs uppercase font-medium mb-1">
                  Internal UUID
                </span>
                <span className="text-zinc-400 font-mono text-xs block truncate p-2 bg-black/40 rounded-lg border border-white/5 mt-1">
                  {currentClient._id}
                </span>
              </div> */}
            </div>
          </div>
        </div>
      </div>

      {/* Associated Projects Section */}
      <div className="bg-[#12151c] border border-white/10 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400">
              <Layers size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">
                Associated Projects & Deliverables
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Overview of all project campaigns and engagements linked to this client
              </p>
            </div>
          </div>

          {projectStats && (
            <div className="flex items-center gap-2 flex-wrap text-xs font-medium">
              <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-zinc-300 flex items-center gap-1.5">
                <BarChart3 size={14} className="text-indigo-400" />
                Total Projects: <strong>{projectStats.total}</strong>
              </span>
              <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
                Active: <strong>{projectStats.active}</strong>
              </span>
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-400">
                On-Hold: <strong>{projectStats.onHold}</strong>
              </span>
              <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400">
                Completed: <strong>{projectStats.completed}</strong>
              </span>
            </div>
          )}
        </div>

        {projectsLoading ? (
          <div className="py-12 text-center text-zinc-500 text-sm animate-pulse">
            Loading associated projects...
          </div>
        ) : clientProjects && clientProjects.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead>
                <tr className="bg-white/[0.03] text-zinc-400 text-[11px] uppercase tracking-wider border-b border-white/5">
                  <th className="py-3 px-4 rounded-tl-lg font-semibold">Project Name</th>
                  <th className="py-3 px-4 font-semibold">Category Type</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold">Start Date</th>
                  <th className="py-3 px-4 font-semibold">Target End Date</th>
                  <th className="py-3 px-4 text-right rounded-tr-lg font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {clientProjects.map((proj) => (
                  <tr key={proj._id} className="hover:bg-white/[0.02] transition duration-150">
                    <td className="py-3.5 px-4 font-medium text-white">
                      <div className="flex items-center gap-2">
                        <Layers size={15} className="text-zinc-500 shrink-0" />
                        <span className="truncate max-w-[220px] sm:max-w-[300px]">{proj.name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${typeColors[proj.type] || "bg-white/10 text-zinc-300"}`}>
                        {proj.type || "Other"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${statusColors[proj.status] || "bg-white/10 text-white"}`}>
                        {proj.status ? proj.status.replace("-", " ") : "Active"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400 text-xs font-medium">
                      {formatShortDate(proj.startDate)}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-400 text-xs font-medium">
                      {formatShortDate(proj.endDate)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/dashboard/project/${proj._id}`}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-lg text-xs font-medium text-indigo-400 transition duration-150"
                      >
                        <span>View Project</span>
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
            <p className="text-zinc-400 font-medium text-sm">No associated projects found for this client</p>
            <p className="text-zinc-600 text-xs mt-1">Projects assigned to this client will appear here automatically.</p>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Client Details"
      >
        <EditClient
          clientId={clientId}
          onClose={() => {
            setIsEditModalOpen(false);
            fetchClientDataAndProjects();
          }}
        />
      </Modal>
    </div>
  );
}
