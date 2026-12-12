"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Save,
  Trash2,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  Code2,
} from "lucide-react";
import { toast } from "react-toastify";

import { useProjectStore } from "@/context/ProjectContext";
import { useCredentialStore, type CredentialType, type CredentialScope } from "@/context/CredentialContext";
import { useAuthStore } from "@/context/AuthContext";
import Modal from "@/components/Dashboard/Utils/Modal";
import SearchableProjectSelect from "@/components/Dashboard/Task/SearchableProjectSelect";
import DevelopmentCredentialFields, {
  emptyDevelopmentFormState,
  type DevelopmentFormState,
} from "./DevelopmentCredentialFields";

interface CredentialForm {
  templateId: string;
  credentialType: CredentialType;
  name: string;
  description: string;
  username: string;
  password: string;
  url: string;
  devFields: DevelopmentFormState;
}

const templates = [
  {
    id: "general",
    credentialType: "general" as CredentialType,
    name: "General",
    description: "General Credential (URL, Username & Password)",
    url: "",
    icon: KeyRound,
  },
  {
    id: "development",
    credentialType: "development" as CredentialType,
    name: "Development",
    description: "Development Environment Credentials",
    url: "",
    icon: Code2,
  },
];

export default function ProjectCredential() {
  const router = useRouter();
  const { getProjectsForSelect } = useProjectStore();
  const {
    createMultipleCredentials,
    credentialLoading,
  } = useCredentialStore();

  const profile = useAuthStore((state) => state.profile);

  const [scope, setScope] = useState<CredentialScope>("project");
  const [projectId, setProjectId] = useState("");
  const [credentials, setCredentials] = useState<CredentialForm[]>([]);

  // Mask/unmask password on card list items
  const [showPasswordList, setShowPasswordList] = useState<Record<number, boolean>>({});

  // Template Type selector modal state
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0].id);

  useEffect(() => {
    getProjectsForSelect();
  }, []);

  const handleOpenTypeModal = () => {
    if (scope === "project" && !projectId) {
      toast.error("Please select a project first.");
      return;
    }
    setSelectedTemplateId(templates[0].id);
    setIsTypeModalOpen(true);
  };

  const addTemplate = (templateId: string) => {
    const template = templates.find((t) => t.id === templateId);
    if (!template) return;

    setCredentials((prev) => [
      ...prev,
      {
        templateId: template.id,
        credentialType: template.credentialType,
        name: template.name,
        description: template.description,
        username: "",
        password: "",
        url: template.url,
        devFields: emptyDevelopmentFormState(),
      },
    ]);
    toast.success(`${template.name} credential card added to list.`);
  };

  const removeCredential = (index: number) => {
    setCredentials((prev) => prev.filter((_, i) => i !== index));
    toast.info("Credential removed from list.");
  };

  const updateField = <K extends keyof CredentialForm>(
    index: number,
    field: K,
    value: CredentialForm[K]
  ) => {
    setCredentials((prev) => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        [field]: value,
      };
      return copy;
    });
  };

  const togglePasswordList = (index: number) => {
    setShowPasswordList((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleSubmit = async () => {
    if (scope === "project" && !projectId) {
      toast.error("Please select a project.");
      return;
    }

    if (credentials.length === 0) {
      toast.error("Please add at least one credential.");
      return;
    }

    const missingNames = credentials.some((item) => !item.name.trim());
    if (missingNames) {
      toast.error("All credential cards must have a Name.");
      return;
    }

    const names = credentials.map((c) => c.name.trim());
    const hasDuplicateNames = new Set(names).size !== names.length;
    if (hasDuplicateNames) {
      toast.error("All credentials must have unique names. Duplicate names are not allowed.");
      return;
    }

    const payload = credentials.map((item) => {
      if (item.credentialType === "development") {
        return {
          name: item.name.trim(),
          credentialType: "development" as CredentialType,
          description: item.description.trim(),
          development: {
            livePublicUrl: item.devFields.livePublicUrl.trim(),
            designUrl: item.devFields.designUrl.trim(),
            adminAccess: item.devFields.adminAccess,
            serverHosting: item.devFields.serverHosting,
            sourceRepo: item.devFields.sourceRepo,
            cloudStorage: item.devFields.cloudStorage,
            envFileContent: item.devFields.envFileContent,
            envFileName: item.devFields.envFileName,
          },
        };
      }

      return {
        name: item.name.trim(),
        credentialType: "general" as CredentialType,
        description: item.description.trim(),
        general: {
          username: item.username.trim(),
          password: item.password.trim(),
          url: item.url.trim(),
        },
      };
    });

    try {
      await createMultipleCredentials({
        scope,
        ...(scope === "project" ? { project: projectId } : {}),
        createdBy: profile?._id,
        credentials: payload,
      });

      toast.success("All credentials saved successfully to the backend!");
      setProjectId("");
      setCredentials([]);
      setShowPasswordList({});
      router.push("/dashboard/credential");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <section className="min-h-screen bg-[#0c0f14] text-white p-6 md:p-8 flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            {scope === "company" ? "Company Credentials" : "Project Credentials"}
          </h1>
          <p className="mt-2 text-zinc-400">
            {scope === "company"
              ? "Create independent company-wide credentials without linking to a project."
              : "Select a project, choose credential templates, configure details inline, and save them."}
          </p>
        </div>
      </div>

      {/* Scope & Project Selection */}
      <div className="rounded-2xl border border-white/10 bg-[#12151c] p-6 mb-8 shrink-0 space-y-5">
        <div>
          <label className="mb-3 block text-sm font-medium text-zinc-300">
            Credential Scope
          </label>
          <div className="grid grid-cols-2 gap-3 max-w-md">
            {(
              [
                { value: "project", label: "Project Credential" },
                { value: "company", label: "Company Credential" },
              ] as { value: CredentialScope; label: string }[]
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setScope(option.value);
                  if (option.value === "company") {
                    setProjectId("");
                  }
                }}
                className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition cursor-pointer ${
                  scope === option.value
                    ? "bg-white text-black border-white"
                    : "bg-white/[0.03] text-zinc-300 border-white/10 hover:border-white/25"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {scope === "project" && (
          <div>
            <label className="mb-3 block text-sm font-medium text-zinc-300">
              Project
            </label>
            <SearchableProjectSelect
              value={projectId}
              onChange={(id) => setProjectId(id)}
              className="py-3 text-sm h-[46px]"
              placeholder="Select Project..."
            />
          </div>
        )}
      </div>

      {/* Main Body */}
      <div className="flex-1">
        {scope === "project" && !projectId ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#12151c]/30 p-12 text-center h-[30vh]">
            <KeyRound size={40} className="text-zinc-500 mb-4" />
            <h3 className="text-lg font-semibold text-white">Select a Project First</h3>
            <p className="text-sm text-zinc-400 mt-2 max-w-sm">
              Please choose a project from the selector above to manage credentials.
            </p>
          </div>
        ) : credentials.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#12151c]/30 p-12 text-center h-[30vh]">
            <Plus size={40} className="text-zinc-500 mb-4" />
            <h3 className="text-lg font-semibold text-white">No Credentials Added</h3>
            <p className="text-sm text-zinc-400 mt-2 mb-6 max-w-sm">
              Click the &apos;Add Credential&apos; button below to select a template and configure it.
            </p>
            <button
              onClick={handleOpenTypeModal}
              className="flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-semibold text-black transition hover:bg-white/90 cursor-pointer"
            >
              <Plus size={18} />
              <span>Add Credential</span>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold border-b border-white/10 pb-2 mb-4">
              Added Credentials ({credentials.length})
            </h2>

            <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
              {credentials.map((credential, index) => {
                const iconMap: Record<string, any> = {
                  general: KeyRound,
                  development: Code2,
                };
                const Icon = iconMap[credential.templateId] || KeyRound;
                const isDevelopment = credential.credentialType === "development";

                return (
                  <div
                    key={index}
                    className={`rounded-2xl border border-white/10 bg-[#12151c] p-6 ${
                      isDevelopment ? "md:col-span-2" : ""
                    }`}
                  >
                    {/* Card Header */}
                    <div className="flex items-center justify-between gap-4 mb-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 text-blue-400">
                          <Icon size={20} />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-white leading-tight capitalize">
                            {credential.templateId} Type
                          </h3>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeCredential(index)}
                        className="p-2 border border-white/10 rounded-lg text-red-400 hover:bg-white/5 transition cursor-pointer"
                        title="Remove credential"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    {/* Card Fields */}
                    <div className="space-y-4">
                      {/* Name */}
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                          Credential Name
                        </label>
                        <input
                          type="text"
                          value={credential.name}
                          onChange={(e) => updateField(index, "name", e.target.value)}
                          placeholder={
                            isDevelopment
                              ? "e.g. Production Web & API"
                              : "e.g. Social Media, Dashboard Login"
                          }
                          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 outline-none focus:border-blue-500 text-white text-sm"
                        />
                      </div>

                      {/* Description */}
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                          Description
                        </label>
                        <textarea
                          rows={2}
                          value={credential.description}
                          onChange={(e) => updateField(index, "description", e.target.value)}
                          placeholder="Description"
                          className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 outline-none focus:border-blue-500 text-white text-sm"
                        />
                      </div>

                      {isDevelopment ? (
                        <DevelopmentCredentialFields
                          value={credential.devFields}
                          onChange={(next) => updateField(index, "devFields", next)}
                          readEnvFileAsText
                        />
                      ) : (
                        <>
                          {/* URL */}
                          <div>
                            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                              URL
                            </label>
                            <input
                              type="text"
                              value={credential.url}
                              onChange={(e) => updateField(index, "url", e.target.value)}
                              placeholder="https://example.com"
                              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 outline-none focus:border-blue-500 text-white text-sm"
                            />
                          </div>

                          {/* Username */}
                          <div>
                            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                              Username / Email
                            </label>
                            <input
                              type="text"
                              value={credential.username}
                              onChange={(e) => updateField(index, "username", e.target.value)}
                              placeholder="admin@example.com"
                              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 outline-none focus:border-blue-500 text-white text-sm"
                            />
                          </div>

                          {/* Password */}
                          <div>
                            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                              Password / Secret
                            </label>
                            <div className="relative">
                              <input
                                type={showPasswordList[index] ? "text" : "password"}
                                value={credential.password}
                                onChange={(e) => updateField(index, "password", e.target.value)}
                                placeholder="••••••••"
                                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 pr-12 outline-none focus:border-blue-500 text-white text-sm font-mono"
                              />
                              <button
                                type="button"
                                onClick={() => togglePasswordList(index)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                              >
                                {showPasswordList[index] ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer Actions */}
            <div className="mt-10 flex justify-end gap-4">
              <button
                onClick={handleOpenTypeModal}
                className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 font-semibold text-black transition hover:bg-white/90 cursor-pointer shrink-0"
              >
                <Plus size={18} />
                <span>Add Credential</span>
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={credentialLoading}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                <Save size={18} />
                {credentialLoading ? "Saving..." : "Save All Credentials"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Select Type Dialog */}
      <Modal
        isOpen={isTypeModalOpen}
        onClose={() => setIsTypeModalOpen(false)}
        title="Select Credential Type"
      >
        <div className="p-4 space-y-6">
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Credential Type / Template
            </label>
            <select
              value={selectedTemplateId}
              onChange={(e) => setSelectedTemplateId(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#12151c] px-4 py-3 text-white outline-none transition focus:border-blue-500"
            >
              {templates.map((template) => (
                <option key={template.id} value={template.id} className="bg-[#12151c]">
                  {template.name} ({template.description})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
            <button
              onClick={() => setIsTypeModalOpen(false)}
              className="px-5 py-2.5 rounded-xl border border-white/10 bg-white/5 text-zinc-400 hover:text-white transition cursor-pointer font-semibold text-sm"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                addTemplate(selectedTemplateId);
                setIsTypeModalOpen(false);
              }}
              className="px-5 py-2.5 rounded-xl bg-white text-black hover:bg-white/90 transition cursor-pointer font-semibold text-sm"
            >
              Add Type
            </button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
