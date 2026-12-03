import type { Metadata } from "next";
import { ProjectsPage } from "@/components/dashboard/projects";
import { RequireUser } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Hosted Projects — Dropzone" };

export default function Page() {
  return (
    <RequireUser>
      <ProjectsPage />
    </RequireUser>
  );
}
