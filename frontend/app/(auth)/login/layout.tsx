import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your Buzzlink Task Manager account to manage your projects, tasks, and collaborate with your team.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
