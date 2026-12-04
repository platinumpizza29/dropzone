import { LoaderCircle } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { SharePage } from "@/components/dashboard/share";
import { RequireUser } from "@/components/dashboard/shell";

export const metadata: Metadata = { title: "Share — Dropzone" };

export default function Page() {
  return (
    <RequireUser>
      {/* SharePage reads the slug with useParams, which needs a Suspense boundary to prerender. */}
      <Suspense
        fallback={
          <div className="flex justify-center py-24">
            <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
          </div>
        }
      >
        <SharePage />
      </Suspense>
    </RequireUser>
  );
}
