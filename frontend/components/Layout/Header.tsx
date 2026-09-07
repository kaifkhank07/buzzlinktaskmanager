"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ChevronRight, Menu, X } from "lucide-react";
import { useState } from "react";
import { FaYoutube, FaTelegram, FaLinkedin } from "react-icons/fa";
import { BsTwitterX } from "react-icons/bs";
import { useAuthStore } from "@/context/AuthContext";
import { useAssets } from "@/data/assets";

const community = [
  {
    title: "X.com",
    description: "Follow our latest news",
    href: "https://x.com/",
    icon: <BsTwitterX className="h-4 w-4 text-white" />,
  },
  {
    title: "LinkedIn",
    description: "Get updates",
    href: "https://www.linkedin.com/",
    icon: <FaLinkedin className="h-4 w-4 text-white" />,
  },
  {
    title: "Youtube",
    description: "Subscribe to the channel",
    href: "https://www.youtube.com/",
    icon: <FaYoutube className="h-4 w-4 text-white" />,
  },
  {
    title: "Telegram",
    description: "Read our dev blog",
    href: "https://t.me/",
    icon: <FaTelegram className="h-4 w-4 text-white" />,
  },
];

export default function Header() {
  const profile = useAuthStore((state) => state.profile);
  const assets = useAssets();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(false);

  return (
    <header className="absolute left-0 right-0 top-0 z-50 w-full px-4 sm:px-6 lg:px-16">
      <div className="max-w-7xl mx-auto flex h-18 items-center justify-between lg:px-8">
        {/* Left Side */}
        <div className="flex items-center gap-6 lg:gap-16">
          {/* Logo */}
          <Link href="/" className="transition duration-100 hover:opacity-70">
            {/* <Image
              src={assets.logo}
              alt="Logo"
              width={120}
              height={40}
              priority
              className="h-auto w-[90px] object-contain sm:w-[110px] lg:w-[120px]"
            /> */}

            <span className="font-bold text-lg uppercase text-white font">Task Manager</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:block">
            <ul className="flex items-center gap-1 text-base text-white">
              <li>
                <Link
                  href="/privacy-policy"
                  className="rounded-xl px-3 py-2 transition hover:text-blue-400"
                >
                  Privacy Policy
                </Link>
              </li>

              {/* Community Dropdown */}
              {/* <li className="group relative">
                <button className="flex items-center gap-1 rounded-xl px-3 py-2">
                  Community
                  <ChevronDown className="h-4 w-4 opacity-70" />
                </button>

                <div className="invisible absolute left-0 top-full z-50 mt-3 w-[340px] translate-y-2 opacity-0 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <ul className="rounded-2xl border border-white/10 bg-zinc-900 p-3 shadow-2xl backdrop-blur-xl">
                    {community.map((item) => (
                      <li key={item.title}>
                        <Link
                          href={item.href}
                          target="_blank"
                          className="group/item flex items-center rounded-2xl p-3 transition hover:bg-white/5"
                        >
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                            {item.icon || (
                              <div className="h-2 w-2 rounded-full bg-white/70" />
                            )}
                          </div>

                          <div className="ml-3 flex flex-col">
                            <span className="text-sm text-white">
                              {item.title}
                            </span>
                            <span className="mt-1 text-sm font-light text-zinc-400">
                              {item.description}
                            </span>
                          </div>

                          <ChevronRight className="ml-auto h-4 w-4 opacity-0 transition group-hover/item:opacity-100" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li> */}
            </ul>
          </nav>
        </div>

        {/* Desktop Right Side */}
        <div className="hidden items-center gap-3 md:flex">
          {profile ? (
            <Link
              href="/dashboard"
              className="flex h-8 items-center justify-center rounded-full border border-white/20 px-4 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-white hover:text-black"
            >
              dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="flex h-8 items-center justify-center rounded-full border border-white/20 px-4 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-white hover:text-black"
              >
                Sign In
              </Link>

              {/* <Link
                href="/signup"
                className="flex h-8 items-center justify-center rounded-full border border-white/20 px-4 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-white hover:text-black"
              >
                Sign Up
              </Link> */}
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white md:hidden"
        >
          {mobileMenu ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`overflow-hidden transition-all duration-300 md:hidden ${mobileMenu ? "mt-4 max-h-[700px] opacity-100" : "max-h-0 opacity-0"
          }`}
      >
        <div className="rounded-3xl border border-white/10 bg-zinc-900/95 p-4 shadow-2xl backdrop-blur-xl">
          <nav>
            <ul className="flex flex-col gap-2">
              <li>
                <Link
                  href="/privacy-policy"
                  className="flex rounded-xl px-3 py-3 text-sm text-white transition hover:bg-white/5"
                >
                  Privacy Policy
                </Link>
              </li>

              {/* Mobile Community */}
              {/* <li className="rounded-xl">
                <button
                  onClick={() => setCommunityOpen(!communityOpen)}
                  className="flex w-full items-center justify-between px-3 py-3 text-sm text-white"
                >
                  Community
                  <ChevronDown
                    className={`h-4 w-4 opacity-70 transition-transform duration-300 ${communityOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>

                <div
                  className={`overflow-hidden transition-all duration-300 ${communityOpen
                    ? "mt-2 max-h-[500px] opacity-100"
                    : "max-h-0 opacity-0"
                    }`}
                >
                  <div className="space-y-2">
                    {community.map((item) => (
                      <Link
                        key={item.title}
                        href={item.href}
                        target="_blank"
                        className="flex items-center rounded-2xl p-3 transition hover:bg-white/5"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                          {item.icon}
                        </div>

                        <div className="ml-3 flex flex-col">
                          <span className="text-sm text-white">
                            {item.title}
                          </span>
                          <span className="mt-1 text-xs font-light text-zinc-400">
                            {item.description}
                          </span>
                        </div>

                        <ChevronRight className="ml-auto h-4 w-4 text-white/70" />
                      </Link>
                    ))}
                  </div>
                </div>
              </li> */}
            </ul>
          </nav>

          {/* Mobile Buttons */}
          <div className="mt-5 flex flex-col gap-3">
            <Link
              href="/login"
              className="flex h-11 items-center justify-center rounded-full border border-white/20 px-4 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-white hover:text-black"
            >
              Sign In
            </Link>

            {/* <Link
              href="/signup"
              className="flex h-11 items-center justify-center rounded-full border border-white/20 px-4 text-xs font-bold uppercase tracking-wide text-white transition hover:bg-white hover:text-black"
            >
              Sign Up
            </Link> */}
          </div>
        </div>
      </div>
    </header>
  );
}
