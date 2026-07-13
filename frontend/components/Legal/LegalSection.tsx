import React from "react";
import GradientHeading from "./GradientHeading";
import ContentCard from "./ContentCard";

interface LegalSectionProps {
  id?: string;
  title: string;
  number?: string;
  children: React.ReactNode;
}

export default function LegalSection({
  id,
  title,
  number,
  children,
}: LegalSectionProps) {
  return (
    <div id={id} className="scroll-mt-32 space-y-6">
      <div className="flex items-center gap-4">
        {number && (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg font-bold text-white shadow-inner build-bold">
            {number}
          </span>
        )}
        <GradientHeading as="h2" className="text-2xl sm:text-3xl md:text-4xl">
          {title}
        </GradientHeading>
      </div>
      <ContentCard>{children}</ContentCard>
    </div>
  );
}
