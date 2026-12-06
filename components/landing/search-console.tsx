"use client";

import { Button } from "@animate-ui/react/primitives/buttons/button";
import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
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

/** Styled by app/landing.css (.hm-search). */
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
    <div className="hm-search">
      <search>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            router.push(searchHref(input.current?.value.trim() ?? ""));
          }}
        >
          <div className="hm-search__field">
            <Search aria-hidden="true" />
            <input
              ref={input}
              type="search"
              name="q"
              aria-label="Search software"
              placeholder="Search projects"
              autoComplete="off"
            />
          </div>
          <Button
            type="submit"
            className="hm-btn"
            hoverScale={1}
            tapScale={0.97}
          >
            Search
            <Kbd className="hidden bg-transparent text-current opacity-80 md:inline-flex">
              ⌘K
            </Kbd>
          </Button>
        </form>
      </search>

      <ul className="hm-search__popular" aria-label="Popular searches">
        <li>Popular</li>
        {popular.map((tag) => (
          <li key={tag}>
            <Link href={searchHref(tag)}>{tag}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
