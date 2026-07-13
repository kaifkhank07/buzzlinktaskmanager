import React from "react";
import { Metadata } from "next";
import ListCredential from "@/components/Dashboard/Credential/ListCredential";

export const metadata: Metadata = {
  title: "My Credentials",
  description: "Manage all your credentials.",
};

export default function page() {
  return (
    <>
      <ListCredential />
    </>
  );
}
