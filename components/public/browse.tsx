"use client";

import { LoaderCircle, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Project, searchProjects } from "@/lib/api";
import { PublicHeader } from "./header";
import { ProjectCard } from "./project-card";

const PAGE = 24;

export function BrowsePage() {
  const router = useRouter();
  const q = useSearchParams().get("q") ?? "";
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function load(offset: number) {
    setLoading(true);
    setError("");
    try {
      const page = await searchProjects(q, PAGE, offset);
      setProjects((prev) => (offset ? [...(prev ?? []), ...page] : page));
      setMore(page.length === PAGE);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load projects.");
    } finally {
      setLoading(false);
    }
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: reload from the start whenever the query changes
  useEffect(() => {
    setProjects(null);
    load(0);
  }, [q]);

  return (
    <>
      <PublicHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-10 sm:px-8">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold tracking-tight">Browse projects</h1>
          <search>
            <form
              className="flex max-w-xl gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const next = String(
                  new FormData(e.currentTarget).get("q") ?? "",
                ).trim();
                router.replace(
                  next
                    ? `/projects?q=${encodeURIComponent(next)}`
                    : "/projects",
                );
              }}
            >
              <Input
                key={q}
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Search by name, summary or slug"
                aria-label="Search projects"
                className="h-10"
              />
              <Button type="submit" className="h-10">
                <Search /> Search
              </Button>
            </form>
          </search>
        </div>

        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}

        {projects === null ? (
          !error && (
            <div className="flex justify-center py-24">
              <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
            </div>
          )
        ) : projects.length === 0 ? (
          <p className="rounded-xl bg-muted p-10 text-center text-muted-foreground">
            {q ? `No projects match “${q}”.` : "No projects yet."}
          </p>
        ) : (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <li key={p.id}>
                  <ProjectCard project={p} />
                </li>
              ))}
            </ul>
            {more && (
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  disabled={loading}
                  onClick={() => load(projects.length)}
                >
                  {loading && <LoaderCircle className="animate-spin" />}
                  Load more
                </Button>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
