import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/AdminApp";

// Reached only by adding /admin to the address. Nothing on the public site links here, and search engines are told to skip it.
export const metadata: Metadata = {
  title: "Team console | TinkerBase",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminPage() {
  return <AdminApp />;
}
