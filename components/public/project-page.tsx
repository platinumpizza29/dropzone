"use client";

import {
  ArrowUpRight,
  CloudDownload,
  Download,
  FileArchive,
  FolderGit2,
  LoaderCircle,
  MonitorDown,
  Rocket,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import CountUp from "@/components/CountUp";
import { ago, byNewest, formatBytes, sum } from "@/components/dashboard/data";
import SplitText from "@/components/SplitText";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ApiError,
  getProject,
  listReleases,
  type Project,
  type Release,
  type ReleaseFile,
} from "@/lib/api";
import { categoryLabel } from "@/lib/categories";
import { platformOf } from "@/lib/platform";
import { PublicHeader } from "./header";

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

/** Release notes with **bold** and `code` rendered; long tokens (hashes) wrap. */
function Notes({ text }: { text: string }) {
  return (
    <p className="text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap text-muted-foreground">
      {text.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`)/).map((part, i) => {
        const node =
          part.length > 4 && part.startsWith("**") && part.endsWith("**") ? (
            <strong className="font-semibold text-foreground">
              {part.slice(2, -2)}
            </strong>
          ) : part.length > 2 && part.startsWith("`") && part.endsWith("`") ? (
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
              {part.slice(1, -1)}
            </code>
          ) : (
            part
          );
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed split of one string; parts never reorder
        return <Fragment key={i}>{node}</Fragment>;
      })}
    </p>
  );
}

function FileRow({ file }: { file: ReleaseFile }) {
  const platform = platformOf(file.filename);
  return (
    <li className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <FileArchive className="size-5 shrink-0 text-muted-foreground" />
        <div className="min-w-0">
          <p className="truncate font-mono text-sm font-medium">
            {file.filename}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            {platform && <Badge variant="secondary">{platform}</Badge>}
            <Badge variant="outline">{formatBytes(file.size_bytes)}</Badge>
            <span>{file.download_count.toLocaleString()} downloads</span>
          </div>
        </div>
      </div>
      <a
        href={file.download_url}
        aria-label={`Download ${file.filename}`}
        className={buttonVariants({
          variant: "outline",
          className: "shrink-0",
        })}
      >
        <Download /> Download
      </a>
    </li>
  );
}

function Listing({
  project: p,
  releases,
}: {
  project: Project;
  releases: Release[];
}) {
  const [latest, ...older] = releases;
  const downloads = sum(
    releases.flatMap((r) => r.files.map((f) => f.download_count)),
  );
  const primary = latest?.files[0];
  const platforms = [
    ...new Set(
      latest?.files.map((f) => platformOf(f.filename)).filter(Boolean),
    ),
  ];

  const stats = [
    {
      icon: CloudDownload,
      value: <CountUp to={downloads} separator="," duration={1.5} />,
      label: "Total downloads",
    },
    {
      icon: Rocket,
      value: latest?.version ?? "—",
      label: latest ? `Released ${ago(latest.created_at)}` : "No releases yet",
    },
    {
      icon: MonitorDown,
      value: platforms.join(" / ") || "—",
      label: latest
        ? `${latest.files.length} file${latest.files.length === 1 ? "" : "s"} in the latest release`
        : "Nothing to download yet",
    },
  ];

  return (
    <>
      {/* Hero */}
      <section className="space-y-6 rounded-2xl bg-linear-to-b from-muted to-background p-6 ring-1 ring-foreground/5 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-start">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <FolderGit2 className="size-8" />
            </div>
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <SplitText
                  tag="h1"
                  text={p.name}
                  splitType="chars"
                  delay={25}
                  duration={0.6}
                  trigger="load"
                  textAlign="left"
                  className="text-3xl font-bold tracking-tight sm:text-4xl"
                />
                {latest && (
                  <Badge variant="outline" className="font-mono">
                    {latest.version}
                  </Badge>
                )}
                {p.license && <Badge variant="outline">{p.license}</Badge>}
                {p.category && (
                  <Badge variant="secondary">{categoryLabel(p.category)}</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                by{" "}
                <Link
                  href={`/users/${p.owner_username}`}
                  className="font-medium text-primary hover:underline"
                >
                  @{p.owner_username}
                </Link>{" "}
                · Updated {ago(p.updated_at)}
              </p>
              {p.summary && (
                <p className="max-w-2xl text-muted-foreground">{p.summary}</p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:items-end">
            {primary ? (
              <a
                href={primary.download_url}
                className={buttonVariants({
                  size: "lg",
                  className: "h-auto flex-col gap-0.5 px-6 py-2.5",
                })}
              >
                <span className="flex items-center gap-2 font-semibold">
                  <Download /> Download {latest.version}
                </span>
                <span className="text-xs font-normal opacity-90">
                  {[
                    platformOf(primary.filename),
                    formatBytes(primary.size_bytes),
                  ]
                    .filter(Boolean)
                    .join(" • ")}
                </span>
              </a>
            ) : (
              <span className="text-sm text-muted-foreground">
                No downloads yet
              </span>
            )}
            <div className="flex gap-3 text-sm">
              {latest && latest.files.length > 1 && (
                <a href="#downloads" className="text-primary hover:underline">
                  All downloads
                </a>
              )}
              {p.repo_url && (
                <a
                  href={p.repo_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 text-primary hover:underline"
                >
                  Source code <ArrowUpRight className="size-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-3 border-t pt-6 sm:grid-cols-3">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-3 rounded-lg bg-card px-4 py-3 ring-1 ring-foreground/10"
            >
              <s.icon className="size-5 shrink-0 text-primary" />
              <div className="min-w-0">
                <div className="truncate font-semibold">{s.value}</div>
                <div className="truncate text-xs text-muted-foreground">
                  {s.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-8 lg:col-span-8">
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

          {/* Latest release: files once, then its notes */}
          <section id="downloads" className="scroll-mt-20 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-xl font-semibold">
                Downloads{latest && ` (${latest.version})`}
              </h2>
              {latest && (
                <span className="text-sm text-muted-foreground">
                  Released {ago(latest.created_at)}
                </span>
              )}
            </div>
            {latest?.files.length ? (
              <ul className="divide-y overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
                {latest.files.map((f) => (
                  <FileRow key={f.id} file={f} />
                ))}
              </ul>
            ) : (
              <p className="rounded-xl bg-muted p-6 text-center text-muted-foreground">
                {latest
                  ? "No files in this release yet."
                  : "Nothing released yet."}
              </p>
            )}
            {latest && (latest.title || latest.notes) && (
              <div className="space-y-2 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
                <h3 className="font-semibold">
                  {latest.title || "Release notes"}
                </h3>
                {latest.notes && <Notes text={latest.notes} />}
              </div>
            )}
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold">About</h2>
            <p className="leading-relaxed whitespace-pre-wrap text-muted-foreground">
              {p.description || "No description provided."}
            </p>
          </section>

          {older.length > 0 && (
            <section className="space-y-4">
              <h2 className="flex items-center gap-2 text-xl font-semibold">
                Previous releases{" "}
                <Badge variant="secondary">{older.length}</Badge>
              </h2>
              <div className="divide-y overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
                {older.map((r) => (
                  <details key={r.id} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 hover:bg-muted/50">
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="font-mono font-semibold">
                          {r.version}
                        </span>
                        {r.title && (
                          <span className="truncate text-sm text-muted-foreground">
                            {r.title}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 text-sm text-muted-foreground">
                        {r.files.length} file{r.files.length === 1 ? "" : "s"} ·{" "}
                        {ago(r.created_at)}
                      </span>
                    </summary>
                    <div className="space-y-3 border-t bg-muted/30 p-4">
                      {r.notes && <Notes text={r.notes} />}
                      {r.files.length > 0 && (
                        <ul className="divide-y overflow-hidden rounded-lg bg-card ring-1 ring-foreground/10">
                          {r.files.map((f) => (
                            <FileRow key={f.id} file={f} />
                          ))}
                        </ul>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <Card className="lg:sticky lg:top-24 lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-base">Project details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="divide-y text-sm">
              {(
                [
                  [
                    "Maintainer",
                    <Link
                      key="owner"
                      href={`/users/${p.owner_username}`}
                      className="text-primary hover:underline"
                    >
                      @{p.owner_username}
                    </Link>,
                  ],
                  ["License", p.license || "—"],
                  ["Category", categoryLabel(p.category) || "—"],
                  ["Latest release", latest ? ago(latest.created_at) : "—"],
                  ["Releases", releases.length],
                  ["Total downloads", downloads.toLocaleString()],
                  ["Listed", ago(p.created_at)],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            {p.repo_url && (
              <a
                href={p.repo_url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex items-center justify-between border-t pt-3 text-sm text-primary hover:underline"
              >
                Source repository <ArrowUpRight className="size-4" />
              </a>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
