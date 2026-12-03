import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/dashboard";
import { RequireUser } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Dashboard — Dropzone" };

export default function DashboardPage() {
  return (
    <RequireUser>
      <Dashboard />
    </RequireUser>
  );
}
