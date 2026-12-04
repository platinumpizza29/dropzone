"use client";

import {
  CloudDownload,
  Download,
  FileArchive,
  FolderGit2,
  LoaderCircle,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import CountUp from "@/components/CountUp";
import { ago, byNewest, formatBytes, sum } from "@/components/dashboard/data";
import SplitText from "@/components/SplitText";
import SpotlightCard from "@/components/SpotlightCard";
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
  ApiError,
  getProject,
  listReleases,
  type Project,
  type Release,
  type ReleaseFile,
} from "@/lib/api";
import { categoryLabel } from "@/lib/categories";
import { PublicHeader } from "./header";

function DownloadLink({ file }: { file: ReleaseFile }) {
  return (
    <a
      href={file.download_url}
      className={buttonVariants({ size: "sm" })}
      aria-label={`Download ${file.filename}`}
    >
      <Download /> Download
    </a>
  );
}

export function PublicProjectPage() {
  const { slug } = useParams<{ slug: string }>();
  const [data, setData] = useState<{
    project: Project;
    releases: Release[];
  } | null>(null);
  const [error, setError] = useState<{ notFound: boolean; message: string }>();

  useEffect(() => {
    Promise.all([getProject(slug), listReleases(slug)])
      .then(([project, releases]) =>
        setData({ project, releases: releases.sort(byNewest) }),
      )
      .catch((e) =>
        setError({
          notFound: e instanceof ApiError && e.status === 404,
          message: e.message ?? "Couldn't load this project.",
        }),
      );
  }, [slug]);

  return (
    <>
      <PublicHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-10 sm:px-8">
        {error ? (
          <Card className="mx-auto max-w-md items-center gap-3 p-8 text-center">
            <FolderGit2 className="size-8 text-muted-foreground" />
            <p className="font-semibold">
              {error.notFound ? "Project not found" : "Couldn’t load project"}
            </p>
            <p className="text-muted-foreground">
              {error.notFound
                ? `There’s no project called “${slug}”.`
                : error.message}
            </p>
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Back to Dropzone
            </Link>
          </Card>
        ) : !data ? (
          <div className="flex justify-center py-24">
            <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <Listing {...data} />
        )}
      </main>
    </>
  );
}

function Listing({
  project: p,
  releases,
}: {
  project: Project;
  releases: Release[];
}) {
  const latest = releases[0];
  const downloads = sum(
    releases.flatMap((r) => r.files.map((f) => f.download_count)),
  );

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-linear-to-b from-muted to-background p-6 sm:p-10">
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 space-y-3">
            <div className="flex size-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FolderGit2 className="size-7" />
            </div>
            <div>
              <SplitText
                tag="h1"
                text={p.name}
                splitType="chars"
                delay={25}
                duration={0.6}
                trigger="load"
                textAlign="left"
                className="text-4xl font-extrabold tracking-tight sm:text-5xl"
              />
            </div>
            {p.summary && (
              <p className="max-w-2xl text-lg text-muted-foreground">
                {p.summary}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span>
                by{" "}
                <Link
                  href={`/users/${p.owner_username}`}
                  className="font-medium text-foreground hover:underline"
                >
                  @{p.owner_username}
                </Link>
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <CloudDownload className="size-4" />
                <CountUp to={downloads} separator="," duration={1.5} />{" "}
                downloads
              </span>
              <span>·</span>
              <span>Updated {ago(p.updated_at)}</span>
              {p.license && <Badge variant="outline">{p.license}</Badge>}
              {p.category && (
                <Badge variant="secondary">{categoryLabel(p.category)}</Badge>
              )}
              {p.repo_url && (
                <a
                  href={p.repo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary hover:underline"
                >
                  Source code ↗
                </a>
              )}
            </div>
          </div>

          {/* Latest release download card */}
          <SpotlightCard
            spotlightColor="rgba(167, 51, 0, 0.12)"
            className="w-full shrink-0 rounded-2xl! p-6! ring-1 ring-foreground/10 lg:w-96"
          >
            {latest ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Latest release
                  </span>
                  <Badge variant="outline" className="font-mono">
                    {latest.version}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {latest.title || "Released"} · {ago(latest.created_at)}
                </p>
                {latest.files.length ? (
                  <ul className="space-y-2">
                    {latest.files.map((f) => (
                      <li
                        key={f.id}
                        className="flex items-center justify-between gap-3 rounded-lg bg-muted px-3 py-2"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-mono text-sm">
                            {f.filename}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatBytes(f.size_bytes)}
                          </span>
                        </span>
                        <DownloadLink file={f} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No files in this release yet.
                  </p>
                )}
              </div>
            ) : (
              <p className="text-center text-sm text-muted-foreground">
                No releases published yet.
              </p>
            )}
          </SpotlightCard>
        </div>
      </section>

      {!!p.images?.length && (
        <section
          aria-label="Screenshots"
          className="flex snap-x gap-4 overflow-x-auto pb-2"
        >
          {p.images.map((img, i) => (
            <a
              key={img.id}
              href={img.url}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 snap-start overflow-hidden rounded-xl ring-1 ring-foreground/10"
            >
              {/* biome-ignore lint/performance/noImgElement: R2-hosted user uploads, no next/image loader configured */}
              <img
                src={img.url}
                alt={`${p.name} screenshot ${i + 1}`}
                className="h-56 w-auto max-w-[80vw] object-cover sm:h-72"
              />
            </a>
          ))}
        </section>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* About */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-lg">About</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="leading-relaxed whitespace-pre-wrap text-muted-foreground">
              {p.description || "No description provided."}
            </p>
          </CardContent>
        </Card>

        {/* All releases */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              Releases <Badge variant="secondary">{releases.length}</Badge>
            </CardTitle>
            <CardDescription>Every version, newest first</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {releases.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Nothing released yet.
              </p>
            )}
            {releases.map((r) => (
              <details
                key={r.id}
                open={r === latest}
                className="group rounded-xl bg-muted p-3"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                  <span className="font-mono font-semibold">{r.version}</span>
                  <span className="text-sm text-muted-foreground">
                    {r.files.length} file{r.files.length === 1 ? "" : "s"} ·{" "}
                    {ago(r.created_at)}
                  </span>
                </summary>
                <div className="mt-3 space-y-2">
                  {r.notes && (
                    <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                      {r.notes}
                    </p>
                  )}
                  {r.files.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between gap-3 rounded-lg bg-background px-3 py-2"
                    >
                      <span className="flex min-w-0 items-center gap-2 text-sm">
                        <FileArchive className="size-4 shrink-0 text-muted-foreground" />
                        <span className="truncate font-mono">{f.filename}</span>
                      </span>
                      <DownloadLink file={f} />
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
