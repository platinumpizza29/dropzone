"use client";

import {
  ChevronRight,
  ExternalLink,
  FolderGit2,
  Link2,
  LoaderCircle,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProjectCard } from "@/components/public/project-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getProject,
  listReleases,
  type Project,
  type Release,
} from "@/lib/api";
import { platformOf } from "@/lib/platform";
import { CopyButton } from "./copy-button";
import { byNewest } from "./data";

function UrlRow({
  url,
  title,
  hint,
}: {
  url: string;
  title: string;
  hint?: React.ReactNode;
}) {
  return (
    <li className="flex flex-col gap-2 rounded-xl bg-muted p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <p className="font-medium">{title}</p>
        <code className="block truncate text-sm text-primary">{url}</code>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <div className="flex shrink-0 gap-2">
        <CopyButton value={url} label={`Copy ${title}`}>
          Copy
        </CopyButton>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: "ghost", size: "sm" })}
        >
          <ExternalLink /> Open
        </a>
      </div>
    </li>
  );
}

export function SharePage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<{
    project: Project;
    releases: Release[];
  } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getProject(slug), listReleases(slug)])
      .then(([project, releases]) =>
        setData({ project, releases: releases.sort(byNewest) }),
      )
      .catch((e) => setError(e.message ?? "Couldn't load this project."));
  }, [slug]);

  if (error)
    return (
      <Card className="mx-auto max-w-md items-center gap-3 p-8 text-center">
        <p className="font-semibold">Couldn’t load this project</p>
        <p className="text-muted-foreground">{error}</p>
      </Card>
    );
  if (!data)
    return (
      <div className="flex justify-center py-24">
        <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
      </div>
    );

  const { project: p, releases } = data;
  // Only rendered client-side (behind RequireUser), so window is available.
  const origin = window.location.origin;
  const page = `${origin}/projects/${p.slug}`;
  const latest = releases[0];
  const platforms = [
    ...new Set(
      latest?.files.map((f) => platformOf(f.filename)).filter(Boolean),
    ),
  ];
  const badges = [
    { kind: "download", alt: "Download on Dropzone" },
    { kind: "downloads", alt: "Downloads" },
    { kind: "version", alt: "Latest release" },
  ].map((b) => {
    const src = `${page}/badge/${b.kind}`;
    return {
      ...b,
      src,
      markdown: `[![${b.alt}](${src})](${page})`,
      html: `<a href="${page}"><img src="${src}" alt="${b.alt}"></a>`,
    };
  });

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-sm text-muted-foreground"
      >
        <Link
          href="/dashboard/projects"
          className="flex items-center gap-1.5 hover:text-foreground"
        >
          <FolderGit2 className="size-4" /> Hosted Projects
        </Link>
        <ChevronRight className="size-4" />
        <Link
          href={`/dashboard/projects/${p.slug}`}
          className="hover:text-foreground"
        >
          {p.name}
        </Link>
        <ChevronRight className="size-4" />
        <span className="font-medium text-foreground">Share</span>
      </nav>

      <div className="space-y-1">
        <h2 className="text-2xl font-semibold tracking-tight">
          Share &amp; embed
        </h2>
        <p className="text-muted-foreground">
          Links and badges for your README, website or release announcements.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-lg">Public page</CardTitle>
            <CardDescription>
              Anyone can open it, no account needed.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul>
              <UrlRow url={page} title="Project page" />
            </ul>
          </CardContent>
        </Card>
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-lg">Directory card</CardTitle>
            <CardDescription>
              How it appears in Browse and search.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectCard project={p} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Link2 className="size-5" /> Always-latest download links
          </CardTitle>
          <CardDescription>
            These never change: each one redirects to the newest release, so you
            don’t need to upload a separate “latest” file. They count as normal
            downloads.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {latest?.files.length ? (
            <ul className="space-y-3">
              <UrlRow
                url={`${page}/latest`}
                title="Latest release"
                hint={
                  <>
                    Right now: <code>{latest.files[0].filename}</code> (
                    {latest.version})
                  </>
                }
              />
              {platforms.map((pl) => {
                const file = latest.files.find(
                  (f) => platformOf(f.filename) === pl,
                );
                return (
                  <UrlRow
                    key={pl}
                    url={`${page}/latest?platform=${pl.toLowerCase()}`}
                    title={`Latest for ${pl}`}
                    hint={
                      <>
                        Right now: <code>{file?.filename}</code>
                      </>
                    }
                  />
                );
              })}
            </ul>
          ) : (
            <p className="rounded-xl bg-muted p-6 text-center text-muted-foreground">
              Publish a release with files to get download links.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">README badges</CardTitle>
          <CardDescription>
            Live images that update with your releases (refreshed every few
            minutes).
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {badges.map((b) => (
            <div
              key={b.kind}
              className="flex flex-col items-start gap-3 rounded-xl bg-muted p-4"
            >
              <Badge variant="outline">{b.alt}</Badge>
              {/* biome-ignore lint/performance/noImgElement: dynamic SVG from our own route */}
              <img src={b.src} alt={b.alt} height={20} />
              <div className="flex flex-wrap gap-2">
                <CopyButton value={b.markdown} label={`Copy ${b.alt} Markdown`}>
                  Markdown
                </CopyButton>
                <CopyButton value={b.html} label={`Copy ${b.alt} HTML`}>
                  HTML
                </CopyButton>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
