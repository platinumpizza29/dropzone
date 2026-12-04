import type { Metadata } from "next";
import { Settings } from "@/components/dashboard/settings";
import { RequireUser } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Settings — Dropzone" };

export default function Page() {
  return (
    <RequireUser>
      <Settings />
    </RequireUser>
  );
}
