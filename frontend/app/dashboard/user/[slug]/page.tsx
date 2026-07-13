import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "User Details",
  description: "Manage all your users.",
};

export default function page() {
  return (
    <>
      <div className="max-w-6xl mx-auto py-8">
        <h1 className="text-2xl font-bold text-white">User Details</h1>
      </div>
    </>
  );
}