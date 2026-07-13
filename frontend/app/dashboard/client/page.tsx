import React from "react";
import { Metadata } from "next";
import ListClient from "@/components/Dashboard/Client/ListClient";

export const metadata: Metadata = {
  title: "My Clients",
  description: "Manage all your clients.",
};

export default function page() {
  return (
    <>
      <ListClient />
    </>
  );
}

