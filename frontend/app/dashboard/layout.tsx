import type { Metadata } from "next";
// import { cookies } from "next/headers";
// import { redirect } from "next/navigation";
import DashboardLayout from "@/components/Dashboard/Layout/DashboardLayout";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Manage your bookings, view your assigned jobs, track surveys, and review moving quotations seamlessly.",
};

export default async function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <DashboardLayout>{children}</DashboardLayout>
    </>
  );
}
