"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";

const popular = [
  "PostgreSQL",
  "Docker",
  "Next.js",
  "KeePass",
  "XAMPP",
  "Dory Studio",
  "NinjaOne",
];

const searchHref = (q: string) =>
  q ? `/projects?q=${encodeURIComponent(q)}` : "/projects";

export function SearchConsole() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);

  // ⌘K / Ctrl+K jumps to the search box from anywhere on the page.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="w-full max-w-4xl rounded-2xl bg-card p-3 text-left shadow-xl ring-1 ring-foreground/5 sm:p-4">
      <search>
        <form
          className="flex flex-col items-center gap-2 rounded-xl bg-muted p-1.5 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(searchHref(input.current?.value.trim() ?? ""));
          }}
        >
          <div className="flex w-full flex-1 items-center gap-2 px-2">
            <Search className="size-5 text-muted-foreground" />
            <Input
              ref={input}
              type="search"
              aria-label="Search software"
              placeholder="Search projects by name, summary or slug..."
              className="h-10 border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
            />
          </div>
          <Button type="submit" className="h-10 w-full px-5 sm:w-auto">
            Search
            <Kbd className="hidden bg-black/20 text-primary-foreground md:inline-flex">
              ⌘K
            </Kbd>
          </Button>
        </form>
      </search>

      <div className="flex flex-wrap items-center gap-1.5 px-1 pt-4">
        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Popular:
        </span>
        {popular.map((tag) => (
          <Link
            key={tag}
            href={searchHref(tag)}
            className="rounded-md bg-muted px-2 py-0.5 text-sm transition-colors hover:bg-accent"
          >
            {tag}
          </Link>
        ))}
      </div>
    </div>
  );
}
