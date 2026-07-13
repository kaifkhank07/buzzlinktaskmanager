"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxWidth?: string;
  lockClose?: boolean;
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = "max-w-xl",
  lockClose = false,
}: Props) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => {
          if (!lockClose) onClose();
        }}
      />

      {/* Modal Wrapper */}
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        {/* Modal Content */}
        <div
          className={`relative w-full ${maxWidth} rounded-xl border border-white/10 bg-[#12151c] p-6 max-h-[90vh] overflow-y-auto scrollbar-hide`}
        >
          {/* HEADER */}
          <div className="mb-6 flex items-center justify-between">
            {title && (
              <h2 className="text-xl font-semibold text-white">{title}</h2>
            )}

            {/* Close Button */}
            {!lockClose && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-zinc-400 transition hover:text-white cursor-pointer"
              >
                <X size={22} />
              </button>
            )}
          </div>

          {/* BODY */}
          <div>{children}</div>
        </div>
      </div>
    </div>
  );
}
