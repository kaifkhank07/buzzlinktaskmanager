"use client";

import Link from "next/link";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAssets } from "@/data/assets";
import ForgotPasswordModal from "./ForgotPasswordModal";

export default function Login() {
  const { logo } = useAssets();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isForgotOpen, setIsForgotOpen] = useState(false);


  const login = useAuthStore((state) => state.login);
  const loading = useAuthStore((state) => state.loading);

  // LOGIN SUBMIT
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const success = await login({ email, password });

    if (success) {
      const redirect = sessionStorage.getItem("redirectAfterLogin");

      if (redirect) {
        sessionStorage.removeItem("redirectAfterLogin");
        router.replace(redirect);
      } else {
        router.replace("/dashboard");
      }
    }
  };

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-6 py-10 text-white  build-neutral">
      {/* HOME BUTTON */}
      <Link
        href="/"
        className="absolute left-8 top-8 z-20 flex items-center gap-2 text-sm text-zinc-300 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Home
      </Link>

      {/* LOGIN CARD */}
      <div className="relative z-10 w-full max-w-lg p-10 border border-white/10 rounded-3xl overflow-hidden">
        <div className="relative space-y-4 z-10">
          {/* LOGO */}
          <div>
            <Link href="/" className="transition duration-100 hover:opacity-70">
              {/* <Image
                src={logo}
                alt="Logo"
                width={120}
                height={40}
                priority
                className="h-auto w-[90px] object-contain sm:w-[110px] lg:w-[120px]"
              /> */}
              <span className="font-bold text-lg uppercase text-white font">Task Manager</span>
            </Link>
          </div>

          {/* TITLE */}
          <h1 className="text-2xl sm:text-3xl font-extrabold whitespace-pre-line">
            Sign In
          </h1>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* EMAIL */}
            <div>
              <label className="mb-1 block text-sm text-zinc-400">Email</label>
              <input
                type="email"
                placeholder="name@work-email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-md border-2 border-white/10 bg-black/60 px-5 py-2 text-base text-white outline-none transition-all placeholder:text-zinc-600"
              />
            </div>

            {/* PASSWORD */}
            <div>
              <label className="mb-1 block text-sm text-zinc-400">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-md border-2 border-white/10 bg-black/60 px-5 py-2 pr-12 text-base text-white outline-none transition-all placeholder:text-zinc-600"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 cursor-pointer" />
                  ) : (
                    <Eye className="h-5 w-5 cursor-pointer" />
                  )}
                </button>
              </div>
            </div>

            <div className="text-right">
              <button
                type="button"
                onClick={() => setIsForgotOpen(true)}
                className="text-sm text-zinc-400 hover:text-white transition cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black p-2 rounded-md cursor-pointer hover:bg-gray-200 transition"
            >
              {loading ? "LOADING" : "LOG IN"}
            </button>
          </form>
        </div>
      </div>

      <ForgotPasswordModal isOpen={isForgotOpen} onClose={() => setIsForgotOpen(false)} />
    </section>
  );
}
