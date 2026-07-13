import React from "react";
import { Metadata } from "next";
import ProjectCredential from "@/components/Dashboard/Credential/ProjectCredential";

export const metadata: Metadata = {
  title: "Create Credentials",
  description: "Create your credentials.",
};

export default function page() {
  return (
    <>  
      <ProjectCredential />
    </>
  );
}
