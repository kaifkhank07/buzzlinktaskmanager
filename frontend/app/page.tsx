import Hero from "@/components/Home/Hero";
import Header from "@/components/Layout/Header";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home | Apna Packers & Movers",
  description: "Your trusted partner for safe, fast, and affordable packing and moving services in India. Experience hassle-free relocation today.",
};

export default function Home() {
  return (
    <>
      <Header />
      <Hero />
    </>
  );
}
