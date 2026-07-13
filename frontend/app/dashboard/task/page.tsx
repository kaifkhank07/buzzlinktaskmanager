import React from "react";
import { Metadata } from "next";
import ListTask from "@/components/Dashboard/Task/ListTask";

export const metadata: Metadata = {
  title: "My Tasks",
  description: "Manage all your tasks.",
};

export default function page() {
  return (
    <>
      <ListTask />
    </>
  );
}
