import Hero from "@/components/Home/Hero";
import Header from "@/components/Layout/Header";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home | Buzzlink Task Manager",
  description: "Buzzlink Task Manager - Streamline your projects, assign tasks, track progress, and collaborate seamlessly with your team.",
};

export default function Home() {
  return (
    <>
      <Header />
      <Hero />
    </>
  );
}
