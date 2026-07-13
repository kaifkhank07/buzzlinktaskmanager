import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface BreadcrumbItems {
  page: string;
  href: string;
}
interface DashoboardHeaderProps {
  heading: string;
  pages?: BreadcrumbItems[];
}

export const DashboardHeader = ({
  heading,
  pages = [
    {
      page: "Home",
      href: "/dashboard",
    },
  ],
}: DashoboardHeaderProps) => {
  return (
    <section className="w-full p-4 mb-8 flex justify-between items-center bg-blue-100 rounded-xl">
      <div className="space-y-2">
        <h3 className="text-xl sm:text-2xl font-medium text-gray-900">
          {heading}
        </h3>
        <div className="flex justify-start items-center gap-1 text-sm sm:text-md md:text-lg font-medium text-gray-600 flex-nowrap">
          {pages.map((page, index) => (
            <div key={index} className="flex justify-start items-center gap-1 flex-nowrap">
              <Link
                href={index < pages.length - 1 ? page.href : "#"}
                className={`hover:opacity-90 whitespace-nowrap ${index === pages.length - 1 ? "text-gray-900" : ""}`}
              >
                {page.page}
              </Link>
              {index < pages.length - 1 && <ChevronRight size={20} className="text-gray-700" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
