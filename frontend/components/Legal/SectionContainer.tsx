import React from "react";

export default function SectionContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="bg-[#090A0C] w-full min-h-screen">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:py-20 lg:px-8 space-y-12">
        {children}
      </div>
    </section>
  );
}
