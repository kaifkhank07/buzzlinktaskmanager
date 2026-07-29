"use client";

import React, { useEffect, useState } from "react";
import { User, useAuthStore } from "@/context/AuthContext";
import { useGoogleStore } from "@/context/GoogleContext";
import Loading from "../Utils/Loading";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";


export default function ProfileDetails() {
  const { profile, fetchProfile, updateProfile, loading } = useAuthStore();
  const {
    connected,
    email,
    googleLoading,
    getConnectionStatus,
    connectGoogle,
    disconnectGoogle,
  } = useGoogleStore();

  const [formData, setFormData] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const google = searchParams.get("google");

    if (!google) return;

    const handleGoogleCallback = async () => {
      if (google === "connected") {
        await getConnectionStatus();
        toast.success("Google account connected successfully.");
      }

      if (google === "failed") {
        toast.error("Failed to connect Google.");
      }

      // Remove query parameter
      router.replace("/dashboard/profile");
    };

    handleGoogleCallback();
  }, [searchParams, router, getConnectionStatus]);

  useEffect(() => {
    fetchProfile();
    getConnectionStatus();
  }, []);

  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
  }, [profile]);

  if (!formData) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) =>
      prev
        ? {
          ...prev,
          [name]: value,
        }
        : prev,
    );
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!formData) return;

    await updateProfile({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
    });

    setIsEditing(false);
  };

  const inputClass =
    "w-full px-4 py-3 border border-white/10 rounded-xl bg-white/[0.03] text-white outline-none transition placeholder:text-white/30 focus:border-white/20 disabled:opacity-70";

  return (
    <section className="min-h-screen overflow-hidden bg-[#0c0f14] text-white">
      {/* HEADER */}
      <div className="relative z-10 flex justify-start items-center gap-4 border-b border-white/5 px-4 py-5 sm:px-6">
        <div className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center font-bold text-2xl capitalize">
          {profile?.name?.[0] || "C"}
        </div>

        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            {profile?.name}
          </h2>

          <p className="text-sm sm:text-base text-zinc-400">Customer Profile</p>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <Loading />
      ) : (
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* NAME */}
            <div>
              <label className="block text-sm text-white/60 mb-2">Name</label>
              <input
                type="text"
                name="name"
                value={formData.name || ""}
                onChange={handleChange}
                disabled={!isEditing}
                className={inputClass}
              />
            </div>

            {/* EMAIL */}
            <div>
              <label className="block text-sm text-white/60 mb-2">Email</label>
              <input
                type="email"
                value={formData.email || ""}
                disabled
                className={inputClass}
              />
            </div>

            {/* MOBILE */}
            <div>
              <label className="block text-sm text-white/60 mb-2">Mobile</label>
              <input
                type="text"
                name="mobile"
                value={formData.phone || ""}
                onChange={handleChange}
                disabled={!isEditing}
                className={inputClass}
              />
            </div>

            {/* GOOGLE TASKS */}
            <div className="md:col-span-2">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                  <div>
                    <h3 className="text-lg font-semibold">
                      Google Tasks Integration
                    </h3>

                    <p className="mt-1 text-sm text-zinc-400">
                      Connect your Google account to automatically sync assigned tasks with
                      Google Tasks.
                    </p>

                    <div className="mt-4">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${connected
                          ? "bg-green-500/20 text-green-400"
                          : "bg-red-500/20 text-red-400"
                          }`}
                      >
                        {connected ? "Connected" : "Not Connected"}
                      </span>

                      {connected && email && (
                        <p className="mt-2 text-sm text-zinc-300">
                          {email}
                        </p>
                      )}
                    </div>
                  </div>

                  {connected ? (
                    <button
                      onClick={disconnectGoogle}
                      disabled={googleLoading}
                      className="px-6 py-3 rounded-xl border border-red-500 text-red-400 hover:bg-red-500/10 transition cursor-pointer disabled:opacity-50"
                    >
                      {googleLoading
                        ? "Disconnecting..."
                        : "Disconnect Google"}
                    </button>
                  ) : (
                    <button
                      onClick={connectGoogle}
                      disabled={googleLoading}
                      className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition cursor-pointer disabled:opacity-50"
                    >
                      {googleLoading
                        ? "Connecting..."
                        : "Connect Google"}
                    </button>
                  )}
                </div>
              </div>
            </div>



          </div>

          {/* BUTTONS */}
          <div className="flex gap-3 mt-8">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer"
              >
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  onClick={handleCancel}
                  className="px-6 py-3 rounded-xl border border-red-500 text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer"
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
