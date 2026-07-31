import React from "react";
import { Metadata } from "next";
import DetailsProject from "@/components/Dashboard/Project/DetailsProject";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Project Details",
  description: "View project scope, schedule timeline, and client allocation.",
};

export default async function page({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  return (
    <div className="min-h-screen bg-[#0c0f14] p-4 sm:p-6 lg:p-8">
      <div className="w-full mx-auto mb-6">
        <Link 
          href="/dashboard/project" 
          className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Back to Projects</span>
        </Link>
      </div>
      
      <DetailsProject projectId={resolvedParams.slug} />
    </div>
  );
}