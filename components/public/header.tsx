import Link from "next/link";
import { UserMenu } from "@/components/auth/user-menu";
import { LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2">
          <LogoMark className="size-8 text-primary" />
          <span className="font-display text-xl font-bold tracking-tight">
            Dropzone
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/projects"
            className={buttonVariants({ variant: "ghost" })}
          >
            Browse
          </Link>
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
