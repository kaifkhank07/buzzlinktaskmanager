"use client";

import React, { useState, useEffect, useRef } from "react";
import { useProjectStore } from "@/context/ProjectContext";
import { Search, X, Loader2, Check } from "lucide-react";
import { Project } from "@/context/ProjectContext";

interface SearchableProjectSelectProps {
  value: string;
  onChange: (projectId: string) => void;
  initialProject?: any;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  mode?: "all" | "my";
}

export default function SearchableProjectSelect({
  value,
  onChange,
  initialProject,
  placeholder = "Search projects...",
  disabled = false,
  className,
  mode = "all",
}: SearchableProjectSelectProps) {
  const {
    selectorProjects,
    getProjectsForSelect,
    mySelectorProjects,
    getMyProjectsForSelect,
  } = useProjectStore();
  const activeSelectorProjects = mode === "my" ? mySelectorProjects : selectorProjects;
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState<Project[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const getSelectedDisplayName = () => {
    if (!value) return "";
    const found = options.find((p) => p._id === value);
    if (found) return found.name;
    if (initialProject && typeof initialProject === "object" && initialProject._id === value) {
      return initialProject.name;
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
      loadProjects("");
    }
  }, [isOpen]);

  const loadProjects = async (searchQuery: string) => {
    setLoading(true);
    try {
      if (mode === "my") {
        await getMyProjectsForSelect(searchQuery);
      } else {
        await getProjectsForSelect(searchQuery);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const delayDebounce = setTimeout(() => {
      loadProjects(search);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  useEffect(() => {
    let list = [...(activeSelectorProjects || [])];
    if (initialProject && typeof initialProject === "object" && initialProject._id) {
      const exists = list.some((p) => p._id === initialProject._id);
      if (!exists) {
        list.unshift(initialProject as Project);
      }
    }
    setOptions(list);
  }, [activeSelectorProjects, initialProject]);

  const handleSelect = (project: Project) => {
    onChange(project._id);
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
        className={`w-full px-4 border border-white/10 rounded-xl bg-white/[0.03] outline-none transition flex justify-between items-center ${
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-white/20"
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

      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-2 border border-white/10 rounded-xl bg-[#12151c] shadow-2xl p-2 max-h-[300px] flex flex-col">
          <div className="relative flex items-center mb-2 shrink-0">
            <Search className="absolute left-3 text-white/30 pointer-events-none" size={16} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-white/10 rounded-lg bg-white/[0.03] text-sm text-white placeholder:text-white/30 outline-none transition focus:border-white/20"
              placeholder="Search projects..."
              autoFocus
            />
            {loading && (
              <Loader2 className="absolute right-3 animate-spin text-white/40" size={16} />
            )}
          </div>

          <div className="overflow-y-auto space-y-1 flex-1 pr-1 custom-scrollbar scrollbar-hide">
            {options.length === 0 ? (
              <div className="text-center py-6 text-sm text-white/30">
                {loading ? "Searching projects..." : "No projects found"}
              </div>
            ) : (
              options.map((p) => (
                <div
                  key={p._id}
                  onClick={() => handleSelect(p)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition ${
                    value === p._id
                      ? "bg-white/10 text-white"
                      : "hover:bg-white/[0.05] text-white/80 hover:text-white"
                  }`}
                >
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-medium truncate">{p.name}</span>
                    {p.status && (
                      <span className="text-xs text-white/40 truncate capitalize">{p.status}</span>
                    )}
                  </div>
                  {value === p._id && (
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
