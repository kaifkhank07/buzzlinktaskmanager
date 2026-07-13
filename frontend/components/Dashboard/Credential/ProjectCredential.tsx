"use client";

import React, { useEffect, useState } from "react";
import {
  Save,
  Trash2,
  Eye,
  EyeOff,
  // Github,
  Database,
  Cloud,
  // Figma,
  Server,
  Globe,
  KeyRound,
} from "lucide-react";
import { toast } from "react-toastify";

import { useProjectStore } from "@/context/ProjectContext";
import { useCredentialStore } from "@/context/CredentialContext";
import { useAuthStore } from "@/context/AuthContext";

interface CredentialForm {
  templateId: string;
  name: string;
  description: string;
  username: string;
  password: string;
  url: string;
}

// const templates = [
//   {
//     id: "github",
//     name: "GitHub",
//     description: "GitHub Repository Credentials",
//     url: "https://github.com",
//     // icon: Github,
//     icon: Server,
//   },
//   {
//     id: "figma",
//     name: "Figma",
//     description: "Figma Workspace Credentials",
//     url: "https://figma.com",
//     // icon: Figma,
//     icon: Server,
//   },
//   {
//     id: "aws",
//     name: "AWS",
//     description: "AWS Console Credentials",
//     url: "https://console.aws.amazon.com",
//     icon: Cloud,
//   },
//   {
//     id: "firebase",
//     name: "Firebase",
//     description: "Firebase Console Credentials",
//     url: "https://console.firebase.google.com",
//     icon: Cloud,
//   },
//   {
//     id: "database",
//     name: "Database",
//     description: "Production / Staging Database",
//     url: "",
//     icon: Database,
//   },
//   {
//     id: "mongodb",
//     name: "MongoDB Atlas",
//     description: "MongoDB Atlas Credentials",
//     url: "https://cloud.mongodb.com",
//     icon: Database,
//   },
//   {
//     id: "cloudinary",
//     name: "Cloudinary",
//     description: "Cloudinary Dashboard",
//     url: "https://cloudinary.com",
//     icon: Cloud,
//   },
//   {
//     id: "vercel",
//     name: "Vercel",
//     description: "Deployment Credentials",
//     url: "https://vercel.com",
//     icon: Globe,
//   },
//   {
//     id: "railway",
//     name: "Railway",
//     description: "Railway Project Credentials",
//     url: "https://railway.app",
//     icon: Server,
//   },
//   {
//     id: "openai",
//     name: "OpenAI",
//     description: "OpenAI API Key",
//     url: "https://platform.openai.com",
//     icon: KeyRound,
//   },
//   {
//     id: "custom",
//     name: "Custom",
//     description: "Custom Credential",
//     url: "",
//     icon: KeyRound,
//   },
// ];


const templates = [
  {
    id: "facebook",
    name: "Facebook",
    description: "Facebook Business Manager",
    url: "https://business.facebook.com",
    icon: Globe,
  },
  {
    id: "instagram",
    name: "Instagram",
    description: "Instagram Business Account",
    url: "https://www.instagram.com",
    icon: Globe,
  },
  {
    id: "custom",
    name: "Custom",
    description: "Custom Credential",
    url: "",
    icon: KeyRound,
  },
]

export default function ProjectCredential() {
  const { projects, getProjects } = useProjectStore();
  const [activeTab, setActiveTab] = useState<"templates" | "credentials">(
    "templates"
  );

  const {
    createMultipleCredentials,
    credentialLoading,
  } = useCredentialStore();

  const profile = useAuthStore((state) => state.profile);

  const [projectId, setProjectId] = useState("");

  const [credentials, setCredentials] = useState<CredentialForm[]>([]);

  const [showPassword, setShowPassword] = useState<
    Record<number, boolean>
  >({});

  useEffect(() => {
    getProjects();
  }, []);

  const addTemplate = (
    template: (typeof templates)[number]
  ) => {
    const alreadyExists = credentials.some(
      (item) => item.templateId === template.id
    );

    if (alreadyExists) {
      toast.warning("Credential already added.");
      return;
    }

    setCredentials((prev) => [
      ...prev,
      {
        templateId: template.id,
        name: template.name,
        description: template.description,
        username: "",
        password: "",
        url: template.url,
      },
    ]);
  };

  const removeCredential = (index: number) => {
    setCredentials((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  const updateField = (
    index: number,
    field: keyof CredentialForm,
    value: string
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

  const togglePassword = (index: number) => {
    setShowPassword((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleSubmit = async () => {
    if (!projectId) {
      toast.error("Please select a project.");
      return;
    }

    if (credentials.length === 0) {
      toast.error("Please add at least one credential.");
      return;
    }

    const payload = credentials.filter(
      (item) =>
        item.username ||
        item.password ||
        item.url
    );

    if (!payload.length) {
      toast.error("Please fill at least one credential.");
      return;
    }

    try {
      await createMultipleCredentials({
        project: projectId,
        createdBy: profile?._id,
        credentials: payload,
      });

      toast.success("Credentials created successfully.");

      setProjectId("");
      setCredentials([]);
      setShowPassword({});
    } catch (error) {
      console.error(error);
    }
  };


  return (
    <section className="min-h-screen bg-[#0c0f14] text-white p-6 md:p-8">

      {/* Header */}
      <div className="mb-8">

        <h1 className="text-3xl font-bold">
          Project Credentials
        </h1>

        <p className="mt-2 text-zinc-400">
          Select a project, choose credential templates, and save them all at once.
        </p>

      </div>

      {/* Project Selection */}
      <div className="rounded-2xl border border-white/10 bg-[#12151c] p-6">

        <label className="mb-3 block text-sm font-medium text-zinc-300">
          Project
        </label>

        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none transition focus:border-blue-500"
        >
          <option value="">Select Project</option>

          {projects.map((project) => (
            <option
              key={project._id}
              value={project._id}
            >
              {project.name}
            </option>
          ))}

        </select>

      </div>

      {/* <div className="mt-8 flex gap-3 border-b border-white/10">

        <button
          onClick={() => setActiveTab("templates")}
          className={`px-5 py-3 text-sm font-medium transition ${activeTab === "templates"
              ? "border-b-2 border-blue-500 text-white"
              : "text-zinc-500 hover:text-white"
            }`}
        >
          Templates
        </button>

        <button
          onClick={() => setActiveTab("credentials")}
          className={`px-5 py-3 text-sm font-medium transition ${activeTab === "credentials"
              ? "border-b-2 border-blue-500 text-white"
              : "text-zinc-500 hover:text-white"
            }`}
        >
          Added Credentials ({credentials.length})
        </button>

      </div> */}

      {/* Template Grid */}
      <div className="mt-8">

        <h2 className="mb-4 text-lg font-semibold">
          Choose Credential Type
        </h2>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">

          {templates.map((template) => {

            const Icon = template.icon;

            const exists = credentials.some(
              (item) => item.templateId === template.id
            );

            return (

              <button
                key={template.id}
                type="button"
                disabled={exists}
                onClick={() => addTemplate(template)}
                className={`rounded-2xl border p-5 text-left transition
                ${exists
                    ? "cursor-not-allowed border-green-500 bg-green-500/10"
                    : "border-white/10 bg-[#12151c] hover:border-blue-500 hover:bg-blue-500/10"
                  }`}
              >

                <Icon
                  size={28}
                  className="mb-4 text-blue-400"
                />

                <h3 className="font-semibold">
                  {template.name}
                </h3>

                <p className="mt-2 text-xs text-zinc-400">
                  {template.description}
                </p>

              </button>

            );

          })}

        </div>

      </div>

      {/* Credential Forms */}
      <div className="mt-10 space-y-6">

        {credentials.map((credential, index) => (

          <div
            key={index}
            className="rounded-2xl border border-white/10 bg-[#12151c] p-6"
          >

            <div className="mb-6 flex items-start justify-between">

              <div>

                <h2 className="text-xl font-semibold">
                  {credential.name}
                </h2>

                <p className="mt-1 text-sm text-zinc-400">
                  {credential.description}
                </p>

              </div>

              <button
                type="button"
                onClick={() => removeCredential(index)}
                className="rounded-lg border border-red-500 p-2 text-red-400 transition hover:bg-red-500 hover:text-white"
              >
                <Trash2 size={18} />
              </button>

            </div>


            <div className="grid gap-6 md:grid-cols-2">

              {/* Name */}

              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  Name
                </label>

                <input
                  value={credential.name}
                  readOnly={credential.templateId !== "custom"}
                  onChange={(e) =>
                    updateField(index, "name", e.target.value)
                  }
                  placeholder="Credential Name"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {/* URL */}

              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  URL
                </label>

                <input
                  value={credential.url}
                  onChange={(e) =>
                    updateField(index, "url", e.target.value)
                  }
                  placeholder="https://example.com"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {/* Description */}

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm text-zinc-400">
                  Description
                </label>

                <textarea
                  rows={2}
                  readOnly={credential.templateId !== "custom"}
                  value={credential.description}
                  onChange={(e) =>
                    updateField(index, "description", e.target.value)
                  }
                  placeholder="Description"
                  className="w-full resize-none rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {/* Username */}

              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  Username / Email
                </label>

                <input
                  value={credential.username}
                  onChange={(e) =>
                    updateField(index, "username", e.target.value)
                  }
                  placeholder="admin@example.com"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {/* Password */}

              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  Password / Secret
                </label>

                <div className="relative">

                  <input
                    type={
                      showPassword[index]
                        ? "text"
                        : "password"
                    }
                    value={credential.password}
                    onChange={(e) =>
                      updateField(index, "password", e.target.value)
                    }
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 pr-12 outline-none focus:border-blue-500"
                  />

                  <button
                    type="button"
                    onClick={() => togglePassword(index)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                  >
                    {showPassword[index] ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                </div>

              </div>

            </div>

          </div>

        ))}

      </div>


      {/* Footer */}
      {credentials.length > 0 && (
        <div className="mt-10 flex justify-end">

          <button
            type="button"
            onClick={handleSubmit}
            disabled={credentialLoading}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={18} />

            {credentialLoading ? "Saving..." : "Save All Credentials"}
          </button>

        </div>
      )}

    </section>
  );
}