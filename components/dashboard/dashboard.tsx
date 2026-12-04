"use client";

import {
  CloudDownload,
  FolderGit2,
  LoaderCircle,
  Package,
  Rocket,
  Tag,
} from "lucide-react";
import { useEffect, useState } from "react";
import AnimatedList from "@/components/AnimatedList";
import CountUp from "@/components/CountUp";
import ShinyText from "@/components/ShinyText";
import SplitText from "@/components/SplitText";
import SpotlightCard from "@/components/SpotlightCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ago, byNewest, loadProjects, type ProjectStats, sum } from "./data";
import { useUser } from "./shell";

export function Dashboard() {
  const user = useUser();
  const [projects, setProjects] = useState<ProjectStats[] | null>(null);
  const [error, setError] = useState("");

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

  const name = user.display_name || user.username;
  const releases = projects
    .flatMap((p) => p.releases.map((r) => ({ ...r, project: p.name })))
    .sort(byNewest);
  const totalDownloads = sum(projects.map((p) => p.downloads));
  const files = sum(releases.map((r) => r.files.length));
  const ranked = [...projects].sort((a, b) => b.downloads - a.downloads);

  const kpis = [
    {
      label: "Projects",
      value: projects.length,
      icon: FolderGit2,
      tone: "text-primary",
      foot: "Hosted on Dropzone",
    },
    {
      label: "Releases",
      value: releases.length,
      icon: Rocket,
      tone: "text-blue-600 dark:text-blue-400",
      foot: releases[0]
        ? `Latest ${ago(releases[0].created_at)}`
        : "None published yet",
    },
    {
      label: "Total downloads",
      value: totalDownloads,
      icon: CloudDownload,
      tone: "text-emerald-700 dark:text-emerald-400",
      foot: "Across all release files",
    },
    {
      label: "Release files",
      value: files,
      icon: Package,
      tone: "text-amber-600 dark:text-amber-400",
      foot: "Binaries & archives",
    },
  ];

  return (
    <>
      {/* Welcome banner */}
      <Card className="relative flex-col gap-6 overflow-hidden p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="pointer-events-none absolute -top-16 -right-16 size-80 rounded-full bg-linear-to-br from-primary/10 via-blue-500/5 to-transparent blur-3xl" />
        <div className="relative flex items-center gap-4">
          <Avatar className="size-16 rounded-xl after:rounded-xl">
            {user.avatar_url && (
              <AvatarImage
                src={user.avatar_url}
                alt=""
                className="rounded-xl"
              />
            )}
            <AvatarFallback className="rounded-xl text-lg">
              {name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <SplitText
              tag="h2"
              text={`Welcome back, ${name.split(" ")[0]}`}
              splitType="words"
              delay={60}
              duration={0.7}
              trigger="load"
              textAlign="left"
              className="text-2xl font-semibold tracking-tight"
            />
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span>@{user.username}</span>
              <span>·</span>
              <span>Joined {ago(user.created_at)}</span>
              <Badge variant="outline" className="gap-1.5">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
                <ShinyText
                  text="Maintainer"
                  color="#5b5f64"
                  shineColor="#a73300"
                  dark={{ color: "#a1a1aa", shineColor: "#ff8a5c" }}
                  speed={3}
                />
              </Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <SpotlightCard
            key={k.label}
            spotlightColor="rgba(167, 51, 0, 0.1)"
            className="rounded-xl! p-5! ring-1 ring-foreground/10"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {k.label}
              </span>
              <span className={`rounded-lg bg-muted p-1.5 ${k.tone}`}>
                <k.icon className="size-5" />
              </span>
            </div>
            <div className="mt-4 text-3xl font-bold tracking-tight">
              <CountUp to={k.value} separator="," duration={1.5} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{k.foot}</p>
          </SpotlightCard>
        ))}
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          {/* Downloads by project */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Downloads by project</CardTitle>
              <CardDescription>
                Share of all-time downloads across your release files
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {ranked.length === 0 && <Empty />}
              {ranked.map((p) => {
                const pct = totalDownloads
                  ? Math.round((p.downloads / totalDownloads) * 100)
                  : 0;
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-4 rounded-lg bg-muted p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{p.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {p.downloads.toLocaleString()} downloads ·{" "}
                        {p.releases.length} releases
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <div className="h-2 w-32 overflow-hidden rounded-full bg-background">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-10 text-right font-mono text-sm font-semibold">
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Projects */}
          <Card id="projects" className="scroll-mt-20">
            <CardHeader>
              <CardTitle className="text-lg">Your projects</CardTitle>
              <CardDescription>
                {projects.length} project{projects.length === 1 ? "" : "s"}{" "}
                under @{user.username}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {projects.length === 0 && <Empty />}
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="flex items-start gap-3.5 rounded-xl bg-muted p-4 transition-colors hover:bg-accent"
                >
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <FolderGit2 className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{p.name}</span>
                      {p.latest && (
                        <Badge
                          variant="outline"
                          className="bg-background font-mono"
                        >
                          {p.latest.version}
                        </Badge>
                      )}
                    </div>
                    {p.summary && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {p.summary}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                      <span>
                        <strong className="text-foreground">
                          {p.downloads.toLocaleString()}
                        </strong>{" "}
                        downloads
                      </span>
                      <span>·</span>
                      <span>Updated {ago(p.updated_at)}</span>
                      <span>·</span>
                      <code className="text-xs">{p.slug}</code>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Activity */}
        <Card id="activity" className="scroll-mt-20 lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Recent releases</CardTitle>
            <CardDescription>Newest first</CardDescription>
          </CardHeader>
          <CardContent>
            {releases.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No releases published yet.
              </p>
            ) : (
              <AnimatedList
                frame={false}
                width="100%"
                maxHeight={420}
                accentColor="#a73300"
                selectOnHover={false}
                enableArrowNavigation={false}
                items={releases.slice(0, 20).map((r) => ({
                  id: r.id,
                  icon: <Tag className="size-4 text-primary" />,
                  title: `${r.project} ${r.version}`,
                  description: r.title || `${r.files.length} files`,
                  meta: ago(r.created_at),
                }))}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function Empty() {
  return (
    <p className="rounded-lg bg-muted p-6 text-center text-sm text-muted-foreground">
      You haven’t published any projects yet.
    </p>
  );
}
