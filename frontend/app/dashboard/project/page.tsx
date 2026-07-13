import React from "react";
import { Metadata } from "next";
import ListProject from "@/components/Dashboard/Project/ListProject";

export const metadata: Metadata = {
  title: "My Projects",
  description: "Manage all your projects.",
};

export default function page() {
  return (
    <>
      <ListProject />
    </>
  );
}
