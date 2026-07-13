import React from "react";
import { Metadata } from "next";
import MyTaskList from "@/components/Dashboard/Task/MyTaskList";
import MyTaskKanbanList from "@/components/Dashboard/Task/MyTaskKanbanList";

export const metadata: Metadata = {
  title: "My Tasks",
  description: "View and manage tasks assigned specifically to you.",
};

export default function page() {
  return (
    <>
      {/* <MyTaskList /> */}
      <MyTaskKanbanList/>
    </>
  );
}
