"use client";

import React, { useState, useEffect, useRef } from "react";
import { useClientStore } from "@/context/ClientContext";
import { Search, X, Loader2, Check } from "lucide-react";
import { Client } from "@/context/ClientContext";

interface SearchableClientSelectProps {
  value: string;
  onChange: (clientId: string) => void;
  initialClient?: any;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export default function SearchableClientSelect({
  value,
  onChange,
  initialClient,
  placeholder = "Search clients...",
  disabled = false,
  className,
}: SearchableClientSelectProps) {
  const { selectorClients, getClientsForSelect } = useClientStore();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<Client[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const getSelectedDisplayName = () => {
    if (!value) return "";
    const found = options.find((c) => c._id === value);
    if (found) return found.name;
    if (initialClient && typeof initialClient === "object" && initialClient._id === value) {
      return initialClient.name;
    }
    return value;
  };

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

  useEffect(() => {
    if (isOpen) {
      loadClients("");
    }
  }, [isOpen]);

  const loadClients = async (searchQuery: string) => {
    setLoading(true);
    try {
      await getClientsForSelect(searchQuery);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const delayDebounce = setTimeout(() => {
      loadClients(search);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  useEffect(() => {
    let list = [...(selectorClients || [])];
    if (initialClient && typeof initialClient === "object" && initialClient._id) {
      const exists = list.some((c) => c._id === initialClient._id);
      if (!exists) {
        list.unshift(initialClient as Client);
      }
    }
    setOptions(list);
  }, [selectorClients, initialClient]);

  const handleSelect = (client: Client) => {
    onChange(client._id);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange("");
    setSearch("");
  };

  return (
    <div className="relative w-full text-white" ref={containerRef}>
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

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 border border-white/10 rounded-xl bg-[#12151c] shadow-2xl p-2 max-h-[300px] flex flex-col">
          <div className="relative flex items-center mb-2 shrink-0">
            <Search className="absolute left-3 text-white/30 pointer-events-none" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-white/10 rounded-lg bg-white/[0.03] text-sm text-white placeholder:text-white/30 outline-none transition focus:border-white/20"
              placeholder="Search clients..."
              autoFocus
            />
            {loading && (
              <Loader2 className="absolute right-3 animate-spin text-white/40" size={16} />
            )}
          </div>

          <div className="overflow-y-auto space-y-1 flex-1 pr-1 custom-scrollbar scrollbar-hide">
            {options.length === 0 ? (
              <div className="text-center py-6 text-sm text-white/30">
                {loading ? "Searching clients..." : "No clients found"}
              </div>
            ) : (
              options.map((c) => (
                <div
                  key={c._id}
                  onClick={() => handleSelect(c)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition ${
                    value === c._id
                      ? "bg-white/10 text-white"
                      : "hover:bg-white/[0.05] text-white/80 hover:text-white"
                  }`}
                >
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-medium truncate">{c.name}</span>
                    {c.email && (
                      <span className="text-xs text-white/40 truncate">{c.email}</span>
                    )}
                  </div>
                  {value === c._id && (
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
