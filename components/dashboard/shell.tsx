"use client";

import {
  ArrowUpRight,
  ChartLine,
  FolderGit2,
  LayoutDashboard,
  LoaderCircle,
  Package,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, Suspense, use, useEffect, useState } from "react";
import { UserMenu } from "@/components/auth/user-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { refresh, type User } from "@/lib/api";
import { cn } from "@/lib/utils";

const nav = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Hosted Projects", href: "/dashboard/projects", icon: FolderGit2 },
  { label: "Analytics", href: "/dashboard/analytics", icon: ChartLine },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

type Session = {
  user: User | null;
  error: string;
  setUser: (u: User) => void;
};
/** Exact match for Overview; prefix match for sections with sub-pages. */
const isActive = (href: string, pathname: string) =>
  pathname === href ||
  (href !== "/dashboard" && pathname.startsWith(`${href}/`));

const SessionContext = createContext<Session>({
  user: null,
  error: "",
  setUser: () => {},
});

/** The signed-in user; only call it inside <RequireUser>. */
export function useUser() {
  const { user } = use(SessionContext);
  if (!user) throw new Error("useUser must be used inside <RequireUser>");
  return user;
}

/** Replaces the signed-in user after an account change (profile, avatar, email). */
export const useSetUser = () => use(SessionContext).setUser;

/**
 * Page-level guard: shows a spinner until the session loads. The layout must
 * always render {children} for Next's instant-navigation check, so the guard
 * lives in each page rather than in the shell.
 */
export function RequireUser({ children }: { children: React.ReactNode }) {
  const { user, error } = use(SessionContext);
  if (error)
    return (
      <div className="py-24 text-center">
        <p className="font-semibold">Couldn’t load your dashboard</p>
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  if (!user)
    return (
      <div className="flex justify-center py-24">
        <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  return children;
}

// Each usePathname() read lives in its own small component under <Suspense>:
// dynamic routes like /dashboard/projects/[slug] don't know the path at
// prerender time, so the fallback renders the same UI without the highlight.

function SidebarNav({ pathname }: { pathname: string | null }) {
  return nav.map((n) => {
    const active = pathname !== null && isActive(n.href, pathname);
    return (
      <Link
        key={n.href}
        href={n.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2 transition-colors",
          active
            ? "bg-primary font-semibold text-primary-foreground"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        <n.icon className="size-5" />
        {n.label}
      </Link>
    );
  });
}

function MobileNav({ pathname }: { pathname: string | null }) {
  return nav.map((n) => (
    <Link
      key={n.href}
      href={n.href}
      aria-label={n.label}
      className={buttonVariants({
        variant:
          pathname !== null && isActive(n.href, pathname)
            ? "secondary"
            : "ghost",
        size: "icon",
      })}
    >
      <n.icon />
    </Link>
  ));
}

const PageTitle = ({ pathname }: { pathname: string | null }) =>
  (pathname !== null && nav.find((n) => isActive(n.href, pathname))?.label) ||
  "Dashboard";

/** Renders `view` with the current path, or with null while prerendering. */
function WithPathname({
  view: View,
}: {
  view: (props: { pathname: string | null }) => React.ReactNode;
}) {
  return (
    <Suspense fallback={<View pathname={null} />}>
      <CurrentPath view={View} />
    </Suspense>
  );
}

function CurrentPath({
  view: View,
}: {
  view: (props: { pathname: string | null }) => React.ReactNode;
}) {
  return <View pathname={usePathname()} />;
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    refresh()
      .then((u) => {
        if (u) setUser(u);
        else
          router.replace(
            `/login?redirect=${encodeURIComponent(window.location.pathname)}`,
          );
      })
      .catch((e) => setError(e.message ?? "Couldn't load your account."));
  }, [router]);

  return (
    <SessionContext value={{ user, error, setUser }}>
      <div className="flex min-h-svh flex-1">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r bg-background lg:flex">
          <Link href="/" className="flex h-16 items-center gap-3 px-6">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Package className="size-5" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-bold tracking-tight">Dropzone</span>
              <span className="text-xs text-muted-foreground">
                Maintainer Console
              </span>
            </span>
          </Link>
          <nav className="flex-1 space-y-1 px-3 py-4">
            <WithPathname view={SidebarNav} />
          </nav>
          <div className="p-4">
            <Link
              href="/"
              className={buttonVariants({
                variant: "outline",
                className: "w-full",
              })}
            >
              Back to site <ArrowUpRight />
            </Link>
          </div>
        </aside>

        <div className="flex flex-1 flex-col lg:pl-64">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b bg-background/90 px-4 backdrop-blur-xl sm:px-8">
            <h1 className="font-semibold">
              <WithPathname view={PageTitle} />
            </h1>
            {/* Mobile: the sidebar is hidden, so link the sections here. */}
            <nav className="flex flex-1 gap-1 lg:hidden">
              <WithPathname view={MobileNav} />
            </nav>
            <div className="flex items-center gap-1">
              <ThemeToggle />
              <UserMenu user={user} />
            </div>
          </header>
          <main className="mx-auto w-full max-w-360 flex-1 space-y-8 bg-muted/40 p-4 sm:p-8">
            {children}
          </main>
        </div>
      </div>
    </SessionContext>
  );
}
