import { Effects } from "@animate-ui/react/primitives/effects/effect";
import { ReducedMotionConfig } from "@animate-ui/react/utils/motion";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { GlowPanel } from "@/components/landing/glow-panel";
import { LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { PerspectiveGrid } from "@/components/ui/perspective-grid";
import "../landing.css";

export const metadata: Metadata = { title: "Sign in — Dropzone" };

export default function LoginPage() {
  return (
    <ReducedMotionConfig>
      <div className="hm" data-theme="landing">
        <main className="hm-login">
          <div className="hm-login__grid" aria-hidden="true">
            <PerspectiveGrid gridSize={24} fadeRadius={70} />
          </div>
          <div className="hm-login__toggle">
            <ThemeToggle />
          </div>
          <div className="hm-login__body">
            <a href="/" className="hm-brand" aria-label="Dropzone home">
              <LogoMark />
              <span>Dropzone</span>
            </a>
            {/* useSearchParams needs a Suspense boundary to prerender. */}
            <Suspense fallback={<div className="h-140 w-full" />}>
              <Effects fade slide={{ offset: 16 }} blur={{ initialBlur: 4 }}>
                <GlowPanel>
                  <AuthForm />
                </GlowPanel>
              </Effects>
            </Suspense>
          </div>
        </main>
      </div>
    </ReducedMotionConfig>
  );
}
