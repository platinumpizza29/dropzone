import type { Metadata } from "next";
import { NewProject } from "@/components/dashboard/new-project";
import { RequireUser } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Register New Project — Dropzone" };

export default function Page() {
  return (
    <RequireUser>
      <NewProject />
    </RequireUser>
  );
}
