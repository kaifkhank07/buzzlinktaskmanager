import React from "react";
import { Metadata } from "next";
import ListUser from "@/components/Dashboard/User/ListUser";

export const metadata: Metadata = {
  title: "My Users",
  description: "Manage all your users.",
};

export default function page() {
  return (
    <>
      <ListUser />
    </>
  );
}
