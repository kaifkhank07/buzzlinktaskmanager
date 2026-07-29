import React from "react";
import { Metadata } from "next";
import ListPermission from "@/components/Dashboard/Permission/ListPermission";

export const metadata: Metadata = {
  title: "My Permissions",
  description: "Manage all your permissions.",
};

export default function page() {
  return (
    <>
      <ListPermission />
    </>
  );
}