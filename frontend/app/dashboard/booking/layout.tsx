import { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Bookings",
  description: "Manage all your bookings.",
};

export default function BookingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
