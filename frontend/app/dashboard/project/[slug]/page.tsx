import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Project Details",
    description: "Manage all your projects.",
};

export default function page() {
    return (
        <>
            <div className="max-w-6xl mx-auto py-8">
                <h1 className="text-2xl font-bold text-white">Project Details</h1>
            </div>
        </>
    );
}