"use client";

import React, { useState, useEffect, useRef } from "react";
import { useUserStore } from "@/context/UserContext";
import { Search, X, Loader2, Check } from "lucide-react";
import { User } from "@/context/UserContext";

interface SearchableUserSelectProps {
  value: string;
  onChange: (userId: string) => void;
  initialUser?: any;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  dropdownDirection?: "down" | "up" | "auto";
}

export default function SearchableUserSelect({
  value,
  onChange,
  initialUser,
  placeholder = "Search users...",
  disabled = false,
  className,
  dropdownDirection = "auto",
}: SearchableUserSelectProps) {
  const { selectorUsers, getUsersForSelect } = useUserStore();
  const [isOpen, setIsOpen] = useState(false);
  const [openUp, setOpenUp] = useState(dropdownDirection === "up");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<User[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Parse initial user to display selected name correctly
  const getSelectedDisplayName = () => {
    if (!value) return "";
    // Check in options
    const found = options.find((u) => u._id === value);
    if (found) return found.name;
    // Check initialUser
    if (initialUser && typeof initialUser === "object" && initialUser._id === value) {
      return initialUser.name;
    }
    return value; // Fallback to ID
  };

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch initial users and determine dropdown placement when opened
  useEffect(() => {
    if (isOpen) {
      if (dropdownDirection === "up") {
        setOpenUp(true);
      } else if (dropdownDirection === "down") {
        setOpenUp(false);
      } else if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const spaceBelowViewport = window.innerHeight - rect.bottom;
        const spaceBelowDocument =
          document.documentElement.scrollHeight - (rect.bottom + window.scrollY);
        const spaceBelow = Math.min(spaceBelowViewport, spaceBelowDocument);
        const spaceAbove = rect.top;
        setOpenUp(spaceBelow < 320 && spaceAbove > spaceBelow);
      }
      loadAssignableUsers("");
    }
  }, [isOpen, dropdownDirection]);

  const loadAssignableUsers = async (searchQuery: string) => {
    setLoading(true);
    try {
      await getUsersForSelect(searchQuery);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Debounce search input
  useEffect(() => {
    if (!isOpen) return;
    const delayDebounce = setTimeout(() => {
      loadAssignableUsers(search);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  // Combine fetched selectorUsers with initial user to prevent empty display
  useEffect(() => {
    let list = [...(selectorUsers || [])];
    if (initialUser && typeof initialUser === "object" && initialUser._id) {
      const exists = list.some((u) => u._id === initialUser._id);
      if (!exists) {
        // Prepend initial user to the options list so it displays properly
        list.unshift(initialUser as User);
      }
    }
    setOptions(list);
  }, [selectorUsers, initialUser]);

  const handleSelect = (user: User) => {
    onChange(user._id);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setSearch("");
  };

  return (
    <div className="relative w-full text-white" ref={containerRef}>
      {/* Trigger Button */}
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full px-4 border border-white/10 rounded-xl bg-white/[0.03] outline-none transition cursor-pointer flex justify-between items-center ${
          disabled ? "opacity-50 cursor-not-allowed" : "hover:border-white/20"
        } ${className || "py-2 min-h-[44px]"}`}
      >
        <span className={`text-sm truncate pr-2 ${getSelectedDisplayName() ? "text-white" : "text-white/30"}`}>
          {getSelectedDisplayName() || placeholder}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {value && !disabled && (
            <button
              type="button"
              onClick={handleClear}
              className="text-white/40 hover:text-white transition p-0.5 cursor-pointer"
            >
              <X size={16} />
            </button>
          )}
          <span className="text-white/30 text-xs select-none">
            {isOpen ? "▲" : "▼"}
          </span>
        </div>
      </div>

      {/* Dropdown Overlay */}
      {isOpen && (
        <div
          className={`absolute z-50 w-full border border-white/10 rounded-xl bg-[#12151c] shadow-2xl p-2 max-h-[300px] flex flex-col ${
            openUp ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          {/* Search Box */}
          <div className="relative flex items-center mb-2 shrink-0">
            <Search className="absolute left-3 text-white/30 pointer-events-none" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-white/10 rounded-lg bg-white/[0.03] text-sm text-white placeholder:text-white/30 outline-none transition focus:border-white/20"
              placeholder="Search users..."
              autoFocus
            />
            {loading && (
              <Loader2 className="absolute right-3 animate-spin text-white/40" size={16} />
            )}
          </div>

          {/* Options List */}
          <div className="overflow-y-auto space-y-1 flex-1 pr-1 custom-scrollbar scrollbar-hide">
            {options.length === 0 ? (
              <div className="text-center py-6 text-sm text-white/30">
                {loading ? "Searching users..." : "No users found"}
              </div>
            ) : (
              options.map((u) => (
                <div
                  key={u._id}
                  onClick={() => handleSelect(u)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition ${
                    value === u._id
                      ? "bg-white/10 text-white"
                      : "hover:bg-white/[0.05] text-white/80 hover:text-white"
                  }`}
                >
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-medium truncate">{u.name}</span>
                    {u.email && (
                      <span className="text-xs text-white/40 truncate">{u.email}</span>
                    )}
                  </div>
                  {value === u._id && (
                    <Check size={16} className="text-white/80 shrink-0 ml-2" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
