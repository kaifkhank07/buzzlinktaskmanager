"use client";

import React, { useState, useRef } from "react";
import { useTaskStore } from "@/context/TaskContext";
import { Upload, FileSpreadsheet, Download, RefreshCcw, CheckCircle, AlertTriangle, Loader2 } from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";

interface ImportTaskModalProps {
  onClose: () => void;
}

export default function ImportTaskModal({ onClose }: ImportTaskModalProps) {
  const { importTasks, backendUrl } = useTaskStore();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  
  // Report State
  const [report, setReport] = useState<{
    success: boolean;
    message: string;
    stats: {
      totalRows: number;
      created: number;
      skipped: number;
      successRate: number;
    };
    skippedFile?: {
      available: boolean;
      filename: string;
      url: string;
    };
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      const ext = selectedFile.name.split(".").pop()?.toLowerCase();
      if (ext !== "xlsx" && ext !== "xls") {
        toast.error("Only Excel files (.xlsx, .xls) are supported.");
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        return;
      }
      setFile(selectedFile);
      setReport(null); // Clear previous reports when changing file
    }
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setStatusMessage("Uploading and reading file...");
    setReport(null);

    try {
      // Simulate reading/upload state progress
      setTimeout(() => {
        if (loading) setStatusMessage("Processing rows...");
      }, 1500);

      const data = await importTasks(file);
      
      setReport({
        success: data.success,
        message: data.message,
        stats: data.stats,
        skippedFile: data.skippedFile,
      });

      // Clear selected file
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error: any) {
      // Errors are already toasted by the store
    } finally {
      setLoading(false);
      setStatusMessage("");
    }
  };

  const handleDownloadSkipped = async () => {
    if (!report?.skippedFile?.url || !report?.skippedFile?.filename) return;

    try {
      const response = await axios.get(`${backendUrl}${report.skippedFile.url}`, {
        responseType: "blob",
        withCredentials: true,
      });

      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = blobUrl;
      link.setAttribute("download", report.skippedFile.filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      toast.success("Skipped tasks Excel file downloaded.");
    } catch (error) {
      toast.error("Failed to download skipped tasks file.");
    }
  };

  return (
    <div className="text-white">
      {!report && (
        <form onSubmit={handleImport} className="space-y-6">
          <div className="border-2 border-dashed border-white/10 rounded-2xl p-8 text-center bg-white/[0.01] hover:bg-white/[0.03] transition relative">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".xlsx, .xls"
              disabled={loading}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
            />
            
            <div className="flex flex-col items-center justify-center space-y-3">
              <div className="p-4 bg-white/5 rounded-full text-white/60">
                <FileSpreadsheet size={32} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  {file ? file.name : "Click or drag Excel file to upload"}
                </p>
                <p className="text-xs text-zinc-400 mt-1">
                  Supports .xlsx, .xls formats up to 5MB
                </p>
              </div>
            </div>
          </div>

          {loading && (
            <div className="flex flex-col items-center justify-center py-4 space-y-2">
              <Loader2 className="animate-spin text-cyan-400" size={24} />
              <p className="text-xs text-cyan-400 font-medium">{statusMessage}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="w-full px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition cursor-pointer text-white text-sm disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!file || loading}
              className="w-full px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer text-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Upload size={16} />
                  <span>Upload & Import</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {report && (
        <div className="space-y-6">
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              {report.stats.skipped > 0 ? (
                <AlertTriangle className="text-amber-400" size={24} />
              ) : (
                <CheckCircle className="text-green-400" size={24} />
              )}
              <div>
                <h3 className="font-semibold text-white">Task Import Completed</h3>
                <p className="text-xs text-zinc-400 mt-0.5">{report.message}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-b border-white/5 py-4 my-4">
              <div>
                <p className="text-xs text-zinc-400">Total Rows</p>
                <p className="text-xl font-bold text-white mt-1">{report.stats.totalRows}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Success Rate</p>
                <p className="text-xl font-bold text-white mt-1">{report.stats.successRate}%</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Successfully Imported</p>
                <p className="text-xl font-bold text-green-400 mt-1">{report.stats.created}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-400">Skipped Rows</p>
                <p className="text-xl font-bold text-red-400 mt-1">{report.stats.skipped}</p>
              </div>
            </div>

            {report.skippedFile?.available && (
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <p className="text-xs font-semibold text-amber-400">Skipped Rows Detected</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">Download the report to view error reasons for skipped tasks.</p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadSkipped}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs transition cursor-pointer shrink-0"
                >
                  <Download size={14} />
                  <span>Download Report</span>
                </button>
              </div>
            )}

            {report.stats.skipped === 0 && (
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                <p className="text-xs font-semibold text-green-400">All tasks imported successfully.</p>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setReport(null);
                setFile(null);
              }}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 transition cursor-pointer text-white text-sm"
            >
              <RefreshCcw size={16} />
              <span>Import Another File</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 transition cursor-pointer text-sm"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
