import { LoaderCircle } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { UserProfilePage } from "@/components/public/user-profile";

export const metadata: Metadata = { title: "Profile — Dropzone" };

export default function Page() {
  return (
    // UserProfilePage reads the username with useParams, which needs a Suspense boundary to prerender.
    <Suspense
      fallback={
        <div className="flex flex-1 items-center justify-center">
          <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <UserProfilePage />
    </Suspense>
  );
}
