"use client";

import Link from "next/link";
import { Send, CircleDot } from "lucide-react";
import { FaSlack, FaXTwitter } from "react-icons/fa6";

export default function FooterBottom() {
    return (
        <footer className="bg-black px-4 text-white sm:px-6 lg:px-0">
            <div className="relative mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 border-t border-white/5 py-8 text-center lg:flex-row lg:text-left">
                {/* LEFT */}
                <div className="flex flex-col items-center gap-4 text-sm text-gray-500 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-6 lg:items-center lg:justify-start">
                    <p>Copyright © 2026 Buzzlink Task Manager. All rights reserved.</p>

                    <Link
                        href="/terms-and-conditions"
                        className="text-gray-300 transition-colors hover:text-white"
                    >
                        Terms of Services
                    </Link>

                    <Link
                        href="/privacy-policy"
                        className="text-gray-300 transition-colors hover:text-white"
                    >
                        Privacy Policy
                    </Link>
                </div>

                {/* CENTER */}
                <div className="flex items-center gap-5 text-zinc-400">
                    <Link href="https://twitter.com" target="_blank">
                        <FaXTwitter className="text-xl transition hover:text-white" />
                    </Link>

                    <Link href="https://slack.com" target="_blank">
                        <FaSlack className="text-lg transition hover:text-white" />
                    </Link>

                    <Link href="https://instagram.com" target="_blank">
                        <CircleDot className="h-5 w-5 transition hover:text-white" />
                    </Link>

                    <Link href="https://linkedin.com" target="_blank">
                        <Send className="h-5 w-5 transition hover:text-white" />
                    </Link>
                </div>

                {/* RIGHT */}
                <div className="flex items-center gap-3 text-sm text-orange-300 transition-colors hover:text-orange-500">
                    <div className="h-4 w-4 rounded-sm bg-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.9)]" />
                    <Link
                        href="https://www.buzzlinkstudios.com"
                        target="_blank"
                    >
                        Made with Buzzlink Studios
                    </Link>
                </div>
            </div>
        </footer>
    );
}