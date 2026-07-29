"use client";

import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { X, Eye, EyeOff, Key, Mail, ShieldAlert } from "lucide-react";
import { useAuthStore } from "@/context/AuthContext";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const { backendUrl } = useAuthStore();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Stored strictly in React state (security requirement)
  const [resetToken, setResetToken] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen) return null;

  const handleClose = () => {
    // Reset all states
    setStep(1);
    setEmail("");
    setOtp("");
    setPassword("");
    setConfirmPassword("");
    setResetToken("");
    setErrorMsg("");
    setLoading(false);
    onClose();
  };

  // Step 1: Request OTP Email
  const handleRequestOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setErrorMsg("");

    try {
      const response = await axios.post(
        `${backendUrl}/api/user/frontend/forgot-password`,
        { email }
      );

      if (response.data.success) {
        toast.success(response.data.message || "OTP sent successfully!");
        setStep(2);
      } else {
        setErrorMsg(response.data.message || "Failed to send OTP.");
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    if (otp.length !== 6 || !/^\d+$/.test(otp)) {
      setErrorMsg("OTP must be exactly 6 numeric digits.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${backendUrl}/api/user/frontend/verify-forgot-password-otp`,
        { email, otp }
      );

      if (response.data.success && response.data.token) {
        toast.success(response.data.message || "OTP verified successfully!");
        setResetToken(response.data.token);
        setStep(3);
      } else {
        setErrorMsg(response.data.message || "Invalid OTP.");
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${backendUrl}/api/user/frontend/reset-password`,
        { password },
        {
          headers: {
            Authorization: `Bearer ${resetToken}`,
          },
        }
      );

      if (response.data.success) {
        toast.success(response.data.message || "Password reset successfully!");
        handleClose();
      } else {
        setErrorMsg(response.data.message || "Password reset failed.");
      }
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
      {/* MODAL CARD */}
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-zinc-950 p-8 text-white shadow-2xl">
        
        {/* CLOSE BUTTON */}
        <button
          onClick={handleClose}
          disabled={loading}
          className="absolute right-6 top-6 rounded-full p-1 text-zinc-400 hover:bg-white/5 hover:text-white transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* STEP INDICATOR */}
        <div className="mb-6 flex items-center gap-2">
          <span className={`h-2 flex-1 rounded-full ${step >= 1 ? "bg-white" : "bg-zinc-800"}`} />
          <span className={`h-2 flex-1 rounded-full ${step >= 2 ? "bg-white" : "bg-zinc-800"}`} />
          <span className={`h-2 flex-1 rounded-full ${step >= 3 ? "bg-white" : "bg-zinc-800"}`} />
        </div>

        {/* HEADER */}
        <div className="mb-6 text-left">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            {step === 1 && "Forgot Password"}
            {step === 2 && "Verify OTP"}
            {step === 3 && "Set New Password"}
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            {step === 1 && "Enter your email to receive a 6-digit verification code."}
            {step === 2 && `We sent a 6-digit OTP code to ${email}.`}
            {step === 3 && "Configure your new secure password."}
          </p>
        </div>

        {/* ERROR BOX */}
        {errorMsg && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-950/20 p-3 text-sm text-red-400">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: ENTER EMAIL */}
        {step === 1 && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-zinc-400">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  placeholder="name@work-email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full rounded-md border-2 border-white/10 bg-black/60 px-5 py-2 pl-12 text-base text-white outline-none transition-all placeholder:text-zinc-600 focus:border-white/20"
                />
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !email}
              className="mt-2 w-full bg-white text-black p-2.5 rounded-md font-semibold cursor-pointer hover:bg-zinc-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "SENDING OTP..." : "SEND OTP CODE"}
            </button>
          </form>
        )}

        {/* STEP 2: VERIFY OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-zinc-400">6-Digit OTP</label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  required
                  disabled={loading}
                  className="w-full text-center tracking-[0.5em] rounded-md border-2 border-white/10 bg-black/60 px-5 py-2 text-xl font-bold text-white outline-none transition-all placeholder:text-zinc-600 focus:border-white/20"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={loading}
                className="w-1/3 border border-white/10 text-white p-2.5 rounded-md font-semibold cursor-pointer hover:bg-white/5 transition disabled:opacity-50"
              >
                BACK
              </button>
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-2/3 bg-white text-black p-2.5 rounded-md font-semibold cursor-pointer hover:bg-zinc-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "VERIFYING..." : "VERIFY OTP"}
              </button>
            </div>
          </form>
        )}

        {/* STEP 3: RESET PASSWORD */}
        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-zinc-400">New Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full rounded-md border-2 border-white/10 bg-black/60 px-5 py-2 pr-12 text-base text-white outline-none transition-all placeholder:text-zinc-600 focus:border-white/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm text-zinc-400">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  disabled={loading}
                  className="w-full rounded-md border-2 border-white/10 bg-black/60 px-5 py-2 pr-12 text-base text-white outline-none transition-all placeholder:text-zinc-600 focus:border-white/20"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition"
                >
                  {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !password || !confirmPassword}
              className="mt-2 w-full bg-white text-black p-2.5 rounded-md font-semibold cursor-pointer hover:bg-zinc-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "RESETTING..." : "RESET PASSWORD"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
