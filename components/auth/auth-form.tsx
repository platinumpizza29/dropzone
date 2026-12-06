"use client";

import { Button as PressButton } from "@animate-ui/react/primitives/buttons/button";
import {
  Tabs,
  TabsHighlight,
  TabsHighlightItem,
  TabsList,
  TabsTrigger,
} from "@animate-ui/react/primitives/tabs";
import { LoaderCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import StaggerText from "@/components/ui/staggerText";
import {
  ApiError,
  githubLoginUrl,
  login,
  refresh,
  register,
  safeRedirect,
} from "@/lib/api";

// Codes the server's GitHub callback sends back as /login?error=<code>.
const oauthErrors: Record<string, string> = {
  invalid_state: "Your GitHub sign-in expired. Please try again.",
  github_denied: "GitHub sign-in was cancelled.",
  github_no_verified_email:
    "Your GitHub account has no verified email address.",
  github_failed: "GitHub sign-in failed. Please try again.",
};

type Mode = "login" | "register";

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-current">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

export function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = safeRedirect(params.get("redirect") ?? "/dashboard");
  const [mode, setMode] = useState<Mode>("login");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(
    oauthErrors[params.get("error") ?? ""] ?? "",
  );
  const [fields, setFields] = useState<Record<string, string>>({});

  // Already signed in (e.g. back button after login): skip the form.
  useEffect(() => {
    refresh()
      .then((u) => u && router.replace(redirect))
      .catch(() => {});
  }, [router, redirect]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<
      string,
      string
    >;
    setPending(true);
    setError("");
    setFields({});
    try {
      if (mode === "login") await login(f.email, f.password);
      else
        await register({
          email: f.email,
          username: f.username,
          password: f.password,
          display_name: f.display_name ?? "",
        });
      router.replace(redirect);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFields(err.fields);
      } else setError("Something went wrong. Please try again.");
      setPending(false);
    }
  }

  const field = (
    name: string,
    label: string,
    props: React.ComponentProps<typeof Input>,
  ) => (
    <div className="grid gap-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        aria-invalid={!!fields[name] || undefined}
        aria-describedby={fields[name] ? `${name}-error` : undefined}
        className="h-10"
        {...props}
      />
      {fields[name] && (
        <p id={`${name}-error`} className="text-sm text-destructive">
          {label} {fields[name]}
        </p>
      )}
    </div>
  );

  return (
    <div className="hm-auth">
      <h1>
        {/* key replays the stagger when the mode switches */}
        <StaggerText key={mode}>
          {mode === "login" ? "Sign in to Dropzone" : "Create your account"}
        </StaggerText>
      </h1>
      <p className="hm-auth__sub">
        {mode === "login"
          ? "Manage your projects, releases and download counts."
          : "Publish releases with per-platform downloads and latest links."}
      </p>

      <Tabs
        value={mode}
        onValueChange={(v) => {
          if (!v) return;
          setMode(v as Mode);
          setError("");
          setFields({});
        }}
        className="mt-6"
      >
        <TabsHighlight className="hm-seg__highlight">
          <TabsList className="hm-seg hm-seg--full" aria-label="Account">
            <TabsHighlightItem value="login">
              <TabsTrigger value="login">Sign in</TabsTrigger>
            </TabsHighlightItem>
            <TabsHighlightItem value="register">
              <TabsTrigger value="register">Create account</TabsTrigger>
            </TabsHighlightItem>
          </TabsList>
        </TabsHighlight>
      </Tabs>

      <a
        href={githubLoginUrl(redirect)}
        className={buttonVariants({
          variant: "outline",
          className: "mt-6 h-10 w-full",
        })}
      >
        <GitHubIcon />
        Continue with GitHub
      </a>

      <div className="hm-auth__or">or</div>

      <form onSubmit={onSubmit} className="grid gap-4">
        {field("email", "Email", {
          type: "email",
          autoComplete: "email",
          required: true,
          placeholder: "you@work.com",
        })}
        {mode === "register" && (
          <>
            {field("username", "Username", {
              autoComplete: "username",
              required: true,
              minLength: 3,
              maxLength: 32,
              pattern: "[A-Za-z0-9][A-Za-z0-9_\\-]{1,30}[A-Za-z0-9]",
              title:
                "3-32 letters, numbers, - or _, starting and ending with a letter or number",
            })}
            {field("display_name", "Display name", {
              autoComplete: "name",
              maxLength: 64,
              placeholder: "Optional",
            })}
          </>
        )}
        {field("password", "Password", {
          type: "password",
          autoComplete: mode === "login" ? "current-password" : "new-password",
          required: true,
          minLength: mode === "register" ? 8 : undefined,
        })}

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        )}

        <PressButton
          type="submit"
          disabled={pending}
          aria-busy={pending || undefined}
          hoverScale={1}
          tapScale={0.97}
          className={buttonVariants({ className: "h-10 w-full" })}
        >
          {pending && <LoaderCircle className="animate-spin" />}
          {mode === "login" ? "Sign in" : "Create account"}
        </PressButton>
      </form>
    </div>
  );
}
