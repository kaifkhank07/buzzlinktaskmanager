"use client";

import React, { useEffect, useState } from "react";
import Loading from "@/components/Dashboard/Utils/Loading";
import { useCredentialStore, type CredentialType } from "@/context/CredentialContext";
import { useProjectStore } from "@/context/ProjectContext";
import { Eye, EyeOff } from "lucide-react";
import SearchableProjectSelect from "@/components/Dashboard/Task/SearchableProjectSelect";
import DevelopmentCredentialFields, {
  emptyDevelopmentFormState,
  type DevelopmentFormState,
} from "./DevelopmentCredentialFields";

export default function EditCredential({
  credentialId,
  onClose,
}: {
  credentialId: string;
  onClose: () => void;
}) {
  const { credentialLoading, getCredential, updateCredential, getCredentials } = useCredentialStore();
  const { getProjectsForSelect } = useProjectStore();

  const [loading, setLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [initialProject, setInitialProject] = useState<any>(null);
  const [credentialType, setCredentialType] = useState<CredentialType>("general");
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    project: "",
    username: "",
    password: "",
    url: "",
  });
  const [devFields, setDevFields] = useState<DevelopmentFormState>(emptyDevelopmentFormState);

  useEffect(() => {
    const init = async () => {
      await getProjectsForSelect();
      const res = await getCredential(credentialId);

      if (res?.data) {
        const cred = res.data;
        const gen = cred.general || {};
        const dev = cred.development || {};
        setInitialProject(cred.project);
        setCredentialType(cred.credentialType || "general");
        setFormData({
          name: cred.name || "",
          description: cred.description || "",
          project: typeof cred.project === "object" ? cred.project?._id : cred.project || "",
          username: gen.username || "",
          password: gen.password || "",
          url: gen.url || "",
        });
        setDevFields({
          livePublicUrl: dev.livePublicUrl || "",
          designUrl: dev.designUrl || "",
          adminAccess: {
            url: dev.adminAccess?.url || "",
            username: dev.adminAccess?.username || "",
            password: dev.adminAccess?.password || "",
          },
          serverHosting: {
            provider: dev.serverHosting?.provider || "",
            host: dev.serverHosting?.host || "",
            port: dev.serverHosting?.port || "",
            panelUrl: dev.serverHosting?.panelUrl || "",
            username: dev.serverHosting?.username || "",
            password: dev.serverHosting?.password || "",
            sshKey: dev.serverHosting?.sshKey || "",
            notes: dev.serverHosting?.notes || "",
          },
          sourceRepo: {
            provider: dev.sourceRepo?.provider || "",
            repoUrl: dev.sourceRepo?.repoUrl || "",
            branch: dev.sourceRepo?.branch || "",
            username: dev.sourceRepo?.username || "",
            token: dev.sourceRepo?.token || "",
          },
          cloudStorage: {
            provider: dev.cloudStorage?.provider || "",
            bucketName: dev.cloudStorage?.bucketName || "",
            region: dev.cloudStorage?.region || "",
            endpointUrl: dev.cloudStorage?.endpointUrl || "",
            accessKeyId: dev.cloudStorage?.accessKeyId || "",
            secretKey: dev.cloudStorage?.secretKey || "",
          },
          envFileUpload: null,
          envFileContent: "",
          envFileName: "",
          removeEnvFile: false,
          existingEnvFile: dev.envFile,
        });
      }
      setLoading(false);
    };

    init();
  }, [credentialId]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const base = {
        name: formData.name,
        description: formData.description,
        credentialType,
        project: formData.project || undefined,
      };

      const payload =
        credentialType === "development"
          ? {
              ...base,
              development: {
                livePublicUrl: devFields.livePublicUrl,
                designUrl: devFields.designUrl,
                adminAccess: devFields.adminAccess,
                serverHosting: devFields.serverHosting,
                sourceRepo: devFields.sourceRepo,
                cloudStorage: devFields.cloudStorage,
                removeEnvFile: devFields.removeEnvFile,
              },
              envFileUpload: devFields.envFileUpload,
            }
          : {
              ...base,
              general: {
                username: formData.username,
                password: formData.password,
                url: formData.url,
              },
            };

      await updateCredential(credentialId, payload);
      await getCredentials();
      onClose();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="py-10">
        <Loading />
      </div>
    );
  }

  const inputClass =
    "w-full px-4 py-3 border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20";

  return (
    <form onSubmit={handleUpdate} className="space-y-4 mt-4 max-h-[75vh] overflow-y-auto pr-1">
      <div>
        <label className="block text-sm text-white/60 mb-2">Credential Type</label>
        <div className="grid grid-cols-2 gap-3">
          {(["general", "development"] as CredentialType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setCredentialType(type)}
              className={`px-4 py-2.5 rounded-xl border text-sm font-medium capitalize transition cursor-pointer ${
                credentialType === type
                  ? "bg-white text-black border-white"
                  : "bg-white/[0.03] text-zinc-300 border-white/10 hover:border-white/25"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm text-white/60 mb-2">Credential Name</label>
        <input
          required
          name="name"
          value={formData.name}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm text-white/60 mb-2">Description</label>
        <textarea
          rows={2}
          name="description"
          value={formData.description}
          onChange={handleChange}
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm text-white/60 mb-2">Project</label>
        <SearchableProjectSelect
          value={formData.project}
          onChange={(projectId) =>
            setFormData((prev) => ({
              ...prev,
              project: projectId,
            }))
          }
          initialProject={initialProject}
          className="py-3 text-sm h-[46px]"
          placeholder="Search project..."
        />
      </div>

      {credentialType === "general" ? (
        <>
          <div>
            <label className="block text-sm text-white/60 mb-2">Username / Client ID</label>
            <input
              name="username"
              value={formData.username}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-2">Password / Secret</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={`${inputClass} pr-12`}
                placeholder="Keep empty if unchanged"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm text-white/60 mb-2">URL / Host</label>
            <input
              name="url"
              value={formData.url}
              onChange={handleChange}
              className={inputClass}
            />
          </div>
        </>
      ) : (
        <DevelopmentCredentialFields value={devFields} onChange={setDevFields} />
      )}

      <div className="flex gap-3 mt-8 pt-4 border-t border-white/5">
        <button
          type="button"
          onClick={onClose}
          className="w-full px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 text-white transition cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={credentialLoading}
          className="w-full px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition disabled:opacity-70 cursor-pointer"
        >
          {credentialLoading ? "Updating..." : "Update Credential"}
        </button>
      </div>
    </form>
  );
}
