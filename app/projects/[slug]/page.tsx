import { LoaderCircle } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicProjectPage } from "@/components/public/project-page";

export const metadata: Metadata = { title: "Project — Dropzone" };

export default function Page() {
  return (
    // PublicProjectPage reads the slug with useParams, which needs a Suspense boundary to prerender.
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center">
          <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <PublicProjectPage />
    </Suspense>
  );
}
