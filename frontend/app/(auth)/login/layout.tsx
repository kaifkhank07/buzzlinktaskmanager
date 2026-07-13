import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your Apna Packers & Movers account to manage your bookings, surveys, and quotations.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
