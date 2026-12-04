import { Package } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import DotGrid from "@/components/DotGrid";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata: Metadata = { title: "Sign in — Dropzone" };

export default function LoginPage() {
  return (
    <main className="relative flex min-h-svh flex-1 flex-col items-center justify-center overflow-hidden bg-muted px-4 py-12">
      <div className="absolute inset-0">
        <DotGrid
          dotSize={4}
          gap={22}
          baseColor="#d6dae0"
          activeColor="#a73300"
          dark={{ baseColor: "#3f3f46", activeColor: "#ff8a5c" }}
          proximity={120}
          glow={0.3}
        />
      </div>
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <a href="/" className="relative mb-8 flex items-center gap-2">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Package className="size-5" />
        </span>
        <span className="text-2xl font-semibold tracking-tight">Dropzone</span>
      </a>
      {/* useSearchParams needs a Suspense boundary to prerender. */}
      <Suspense fallback={<div className="h-140 w-full max-w-md" />}>
        <div className="relative w-full max-w-md">
          <AuthForm />
        </div>
      </Suspense>
    </main>
  );
}
