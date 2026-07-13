import React from "react";
import { Metadata } from "next";
import MyCredentialList from "@/components/Dashboard/Credential/MyCredentailList";

export const metadata: Metadata = {
  title: "My Credentials",
  description: "View and manage credentials assigned specifically to you.",
};

export default function page() {
  return (
    <>
      <MyCredentialList />
    </>
  );
}
