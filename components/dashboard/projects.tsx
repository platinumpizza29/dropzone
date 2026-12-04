"use client";

import {
  CloudDownload,
  FolderGit2,
  LoaderCircle,
  Plus,
  Rocket,
  Search,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import CountUp from "@/components/CountUp";
import SplitText from "@/components/SplitText";
import SpotlightCard from "@/components/SpotlightCard";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ago, loadProjects, type ProjectStats, sum } from "./data";
import { useUser } from "./shell";

type Filter = "all" | "released" | "unreleased";

export function ProjectsPage() {
  const user = useUser();
  const [projects, setProjects] = useState<ProjectStats[] | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    loadProjects(user.username)
      .then(setProjects)
      .catch((e) => setError(e.message ?? "Couldn't load your projects."));
  }, [user.username]);

  if (error)
    return (
      <Card className="mx-auto max-w-sm p-6 text-center">
        <p className="font-semibold">Couldn’t load your projects</p>
        <p className="text-muted-foreground">{error}</p>
      </Card>
    );

  if (!projects)
    return (
      <div className="flex justify-center py-24">
        <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
      </div>
    );

  const released = projects.filter((p) => p.latest);
  const q = query.trim().toLowerCase();
  const visible = projects.filter(
    (p) =>
      (filter === "all" || (filter === "released") === !!p.latest) &&
      (!q ||
        [p.name, p.slug, p.summary].some((f) => f.toLowerCase().includes(q))),
  );

  const stats = [
    { label: "Projects", value: projects.length, icon: FolderGit2 },
    {
      label: "Releases",
      value: sum(projects.map((p) => p.releases.length)),
      icon: Rocket,
    },
    {
      label: "Total downloads",
      value: sum(projects.map((p) => p.downloads)),
      icon: CloudDownload,
    },
    {
      label: "Release files",
      value: sum(
        projects.flatMap((p) => p.releases.map((r) => r.files.length)),
      ),
      icon: Tag,
    },
  ];

  return (
    <>
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Registry Workspace · @{user.username}
          </p>
          <SplitText
            tag="h2"
            text="Hosted Projects"
            splitType="chars"
            delay={30}
            duration={0.6}
            trigger="load"
            textAlign="left"
            className="text-4xl font-bold tracking-tight"
          />
          <p className="text-muted-foreground">
            Manage your packages, releases and distribution files.
          </p>
        </div>
        <Link
          href="/dashboard/projects/new"
          className={buttonVariants({ className: "h-10 px-4" })}
        >
          <Plus /> Register New Project
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <SpotlightCard
            key={s.label}
            spotlightColor="rgba(167, 51, 0, 0.1)"
            className="rounded-xl! p-4! ring-1 ring-foreground/10"
          >
            <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {s.label}
              <s.icon className="size-4 text-primary" />
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight">
              <CountUp to={s.value} separator="," duration={1.5} />
            </div>
          </SpotlightCard>
        ))}
      </div>

      <Card className="flex-col justify-between gap-3 p-2 md:flex-row md:items-center">
        <Tabs value={filter} onValueChange={(v) => v && setFilter(v as Filter)}>
          <TabsList>
            <TabsTrigger value="all" className="px-3">
              All
              <Badge variant="secondary">{projects.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="released" className="px-3">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Released
              <Badge variant="secondary">{released.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="unreleased" className="px-3">
              <span className="size-1.5 rounded-full bg-amber-500" />
              No releases
              <Badge variant="secondary">
                {projects.length - released.length}
              </Badge>
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative w-full md:w-80">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Filter projects"
            placeholder="Filter by name, slug or summary..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </Card>

      <div className="flex flex-col gap-4">
        {visible.length === 0 && (
          <Card className="items-center gap-3 p-10 text-center">
            <FolderGit2 className="size-8 text-muted-foreground" />
            <p className="font-semibold">
              {projects.length ? "No projects match" : "No projects yet"}
            </p>
            <p className="text-muted-foreground">
              {projects.length
                ? "Try a different filter or search."
                : "Register your first project to start publishing releases."}
            </p>
            {!projects.length && (
              <Link href="/dashboard/projects/new" className={buttonVariants()}>
                <Plus /> Register New Project
              </Link>
            )}
          </Card>
        )}
        {visible.map((p) => (
          <Link
            key={p.id}
            href={`/dashboard/projects/${p.slug}`}
            className="rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <Card className="gap-6 p-6 transition-shadow hover:shadow-md">
              <div className="flex items-start gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <FolderGit2 className="size-6" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-bold">{p.name}</span>
                    {p.latest ? (
                      <>
                        <Badge variant="outline" className="font-mono">
                          {p.latest.version}
                        </Badge>
                        <Badge className="gap-1 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400">
                          <span className="size-1.5 rounded-full bg-emerald-600" />
                          Released
                        </Badge>
                      </>
                    ) : (
                      <Badge className="gap-1 bg-amber-500/15 text-amber-700 dark:text-amber-400">
                        <span className="size-1.5 rounded-full bg-amber-500" />
                        No releases yet
                      </Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground">
                    {p.summary || "No summary yet."}
                  </p>
                </div>
              </div>
              <dl className="grid gap-4 rounded-lg bg-muted p-4 text-sm sm:grid-cols-2 md:grid-cols-4">
                {[
                  ["Slug", <code key="s">{p.slug}</code>],
                  ["Downloads", p.downloads.toLocaleString()],
                  [
                    "Releases",
                    `${p.releases.length} · ${sum(p.releases.map((r) => r.files.length))} files`,
                  ],
                  ["Latest release", p.latest ? ago(p.latest.created_at) : "—"],
                ].map(([k, v]) => (
                  <div key={k as string} className="space-y-0.5">
                    <dt className="text-xs font-semibold text-muted-foreground uppercase">
                      {k}
                    </dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
