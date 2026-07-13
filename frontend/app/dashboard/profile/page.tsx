import React from "react";
import { Metadata } from "next";
import { DashboardHeader } from "@/components/Dashboard/Utils/DashboardHeader";
import ProfileDetails from "@/components/Dashboard/Profile/ProfileDetails";

export const metadata: Metadata = {
  title: "My Profile",
  description: "Manage your personal information, contact details, and account preferences.",
};
export default function page() {
  const pages = [
    {
      page: "Home",
      href: "/dashboard",
    },
    {
      page: "My Profile",
      href: "/dashboard/profile",
    },
  ];
  return (
    <>
      {/* <DashboardHeader heading="My Profile" pages={pages} /> */}
      <ProfileDetails />
    </>
  );
}
