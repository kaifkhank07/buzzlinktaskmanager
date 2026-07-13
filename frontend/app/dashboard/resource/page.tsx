import React from "react";
import { Metadata } from "next";
import ListResource from "@/components/Dashboard/Resource/ListResource";

export const metadata: Metadata = {
  title: "Resource Management",
  description: "Manage physical resources for your clients and projects.",
};

export default function page() {
  return (
    <>
      <ListResource />
    </>
  );
}
