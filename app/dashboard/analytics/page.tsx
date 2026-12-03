import type { Metadata } from "next";
import { AnalyticsPage } from "@/components/dashboard/analytics";
import { RequireUser } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Analytics — Dropzone" };

export default function Page() {
  return (
    <RequireUser>
      <AnalyticsPage />
    </RequireUser>
  );
}
