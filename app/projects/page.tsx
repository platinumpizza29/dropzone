import { LoaderCircle } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowsePage } from "@/components/public/browse";

export const metadata: Metadata = { title: "Browse projects — Dropzone" };

export default function Page() {
  return (
    // BrowsePage reads ?q= with useSearchParams, which needs a Suspense boundary to prerender.
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center">
          <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <BrowsePage />
    </Suspense>
  );
}
