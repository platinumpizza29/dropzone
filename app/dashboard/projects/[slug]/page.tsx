import { LoaderCircle } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectDetail } from "@/components/dashboard/project-detail";
import { RequireUser } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Project — Dropzone" };

export default function Page() {
  return (
    <RequireUser>
      {/* ProjectDetail reads the slug with useParams, which needs a Suspense boundary to prerender. */}
      <Suspense
        fallback={
          <div className="flex justify-center py-24">
            <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
          </div>
        }
      >
        <ProjectDetail />
      </Suspense>
    </RequireUser>
  );
}
