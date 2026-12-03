import { LoaderCircle } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PipelinePage } from "@/components/dashboard/pipeline";
import { RequireUser } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Pipeline — Dropzone" };

export default function Page() {
  return (
    <RequireUser>
      {/* PipelinePage reads the slug with useParams, which needs a Suspense boundary to prerender. */}
      <Suspense
        fallback={
          <div className="flex justify-center py-24">
            <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
          </div>
        }
      >
        <PipelinePage />
      </Suspense>
    </RequireUser>
  );
}
