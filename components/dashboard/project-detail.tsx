"use client";

import { createDialogController } from "@ui-sdk/react/dialog";
import {
  ChevronRight,
  CloudDownload,
  ExternalLink,
  FileArchive,
  FolderGit2,
  LoaderCircle,
  Rocket,
  Share2,
  Tag,
  Trash2,
  Workflow,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import CountUp from "@/components/CountUp";
import ShinyText from "@/components/ShinyText";
import SplitText from "@/components/SplitText";
import SpotlightCard from "@/components/SpotlightCard";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DialogTrigger } from "@/components/ui/dialog";
import {
  ApiError,
  deleteRelease,
  deleteReleaseFile,
  getProject,
  listReleases,
  type Project,
  type Release,
} from "@/lib/api";
import { categoryLabel } from "@/lib/categories";
import { ConfirmButton } from "./confirm-button";
import { CopyButton } from "./copy-button";
import { ago, byNewest, formatBytes, sum } from "./data";
import { DeleteProjectButton } from "./delete-project";
import { DeployReleaseDialog } from "./deploy-release";
import { Screenshots } from "./screenshots";
import { useUser } from "./shell";

export function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const user = useUser();
  const [deploy] = useState(() => createDialogController());
  const [version, setVersion] = useState(0); // bump to reload after a change
  const reload = () => setVersion((v) => v + 1);
  const [data, setData] = useState<{
    project: Project;
    releases: Release[];
  } | null>(null);
  const [error, setError] = useState<{ notFound: boolean; message: string }>();

  // biome-ignore lint/correctness/useExhaustiveDependencies: `version` is a reload trigger bumped after a change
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
  }, [slug, version]);

  if (error)
    return (
      <Card className="mx-auto max-w-md items-center gap-3 p-8 text-center">
        <FolderGit2 className="size-8 text-muted-foreground" />
        <p className="font-semibold">
          {error.notFound ? "Project not found" : "Couldn’t load this project"}
        </p>
        <p className="text-muted-foreground">
          {error.notFound
            ? `There’s no project with the slug “${slug}”.`
            : error.message}
        </p>
        <Link
          href="/dashboard/projects"
          className={buttonVariants({ variant: "outline" })}
        >
          Back to Hosted Projects
        </Link>
      </Card>
    );

  if (!data)
    return (
      <div className="flex justify-center py-24">
        <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
      </div>
    );

  const { project: p, releases } = data;
  const isOwner = p.owner_username === user.username;
  const latest = releases[0];
  const files = releases.flatMap((r) => r.files);
  const downloads = sum(files.map((f) => f.download_count));

  const kpis = [
    {
      label: "Total downloads",
      value: downloads,
      icon: CloudDownload,
      foot: "All release files",
    },
    {
      label: "Releases",
      value: releases.length,
      icon: Rocket,
      foot: latest ? `Latest ${latest.version}` : "None published yet",
    },
    {
      label: "Release files",
      value: files.length,
      icon: FileArchive,
      foot: formatBytes(sum(files.map((f) => f.size_bytes))),
    },
  ];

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
        <span className="font-medium text-foreground">{p.name}</span>
      </nav>

      {/* Header */}
      <Card className="flex-col gap-6 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FolderGit2 className="size-7" />
          </div>
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <SplitText
                tag="h2"
                text={p.name}
                splitType="chars"
                delay={25}
                duration={0.6}
                trigger="load"
                textAlign="left"
                className="text-3xl font-semibold tracking-tight"
              />
              {latest && (
                <Badge variant="outline" className="font-mono">
                  {latest.version}
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <code>pkg:dropzone/{p.slug}</code>
                <CopyButton value={p.slug} label="Copy slug" />
              </span>
              <span>·</span>
              <span>
                Maintained by{" "}
                <strong className="font-medium text-foreground">
                  @{p.owner_username}
                </strong>
              </span>
              {p.license && <Badge variant="outline">{p.license}</Badge>}
              {p.category && (
                <Badge variant="secondary">{categoryLabel(p.category)}</Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Link
            href={`/projects/${p.slug}`}
            className={buttonVariants({ variant: "outline" })}
          >
            <ExternalLink /> View Public Listing
          </Link>
          <Link
            href={`/dashboard/projects/${p.slug}/share`}
            className={buttonVariants({ variant: "outline" })}
          >
            <Share2 /> Share
          </Link>
          {isOwner && (
            <>
              <Link
                href={`/dashboard/projects/${p.slug}/pipeline`}
                className={buttonVariants({ variant: "outline" })}
              >
                <Workflow /> Pipeline
              </Link>
              <DeleteProjectButton
                slug={p.slug}
                name={p.name}
                releases={releases.length}
                files={files.length}
              />
              <DialogTrigger controller={deploy} render={<Button />}>
                <Rocket /> Deploy Release
              </DialogTrigger>
            </>
          )}
        </div>
      </Card>
      {isOwner && (
        <DeployReleaseDialog
          slug={p.slug}
          controller={deploy}
          onDeployed={reload}
        />
      )}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <SpotlightCard
            key={k.label}
            spotlightColor="rgba(167, 51, 0, 0.1)"
            className="rounded-xl! p-5! ring-1 ring-foreground/10"
          >
            <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              {k.label}
              <k.icon className="size-5 text-primary" />
            </div>
            <div className="mt-3 text-3xl font-bold tracking-tight">
              <CountUp to={k.value} separator="," duration={1.5} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">{k.foot}</p>
          </SpotlightCard>
        ))}
        <SpotlightCard
          spotlightColor="rgba(167, 51, 0, 0.1)"
          className="rounded-xl! p-5! ring-1 ring-foreground/10"
        >
          <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Latest release
            <Tag className="size-5 text-primary" />
          </div>
          <div className="mt-3 truncate text-2xl font-bold tracking-tight">
            {latest ? ago(latest.created_at) : "—"}
          </div>
          <p className="mt-1 truncate font-mono text-sm text-primary">
            {latest?.version ?? "No releases yet"}
          </p>
        </SpotlightCard>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {/* Releases */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2.5 text-lg">
                Release history & artifacts
                <Badge variant="secondary">{releases.length}</Badge>
              </CardTitle>
              <CardDescription>Newest first, with every file.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {releases.length === 0 && (
                <p className="rounded-xl bg-muted p-6 text-center text-muted-foreground">
                  No releases published yet.
                </p>
              )}
              {releases.map((r, i) => (
                <div key={r.id} className="space-y-3 rounded-xl bg-muted p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold">
                          {r.version}
                        </span>
                        {i === 0 && (
                          <Badge className="bg-primary/10">
                            <ShinyText
                              text="Latest"
                              color="#a73300"
                              shineColor="#ffb59d"
                              dark={{ color: "#f0875a", shineColor: "#ffd2c2" }}
                              speed={2.5}
                            />
                          </Badge>
                        )}
                        <span className="text-sm text-muted-foreground">
                          {ago(r.created_at)}
                        </span>
                      </div>
                      {r.title && <p className="font-medium">{r.title}</p>}
                      {r.notes && (
                        <p className="line-clamp-3 text-sm whitespace-pre-wrap text-muted-foreground">
                          {r.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="text-right">
                        <div className="font-semibold">
                          {sum(
                            r.files.map((f) => f.download_count),
                          ).toLocaleString()}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          downloads
                        </div>
                      </div>
                      {isOwner && (
                        <ConfirmButton
                          render={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Delete release ${r.version}`}
                            />
                          }
                          title={`Delete release ${r.version}?`}
                          description={`This permanently deletes the release${r.files.length ? ` and its ${r.files.length} file${r.files.length === 1 ? "" : "s"}` : ""}. Download links stop working.`}
                          action="Delete release"
                          onConfirm={() =>
                            deleteRelease(p.slug, r.version).then(reload)
                          }
                        >
                          <Trash2 />
                        </ConfirmButton>
                      )}
                    </div>
                  </div>
                  {r.files.length > 0 ? (
                    <ul className="divide-y rounded-lg bg-background">
                      {r.files.map((f) => (
                        <li
                          key={f.id}
                          className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <FileArchive className="size-4 shrink-0 text-muted-foreground" />
                            <span className="truncate font-mono">
                              {f.filename}
                            </span>
                          </span>
                          <span className="flex shrink-0 items-center gap-3 text-muted-foreground">
                            <span>{formatBytes(f.size_bytes)}</span>
                            <span>{f.download_count.toLocaleString()} dl</span>
                            <CopyButton
                              value={f.download_url}
                              label="Copy download link"
                            />
                            {isOwner && (
                              <ConfirmButton
                                render={
                                  <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    aria-label={`Delete ${f.filename}`}
                                  />
                                }
                                title={`Delete ${f.filename}?`}
                                description="The file is removed from storage and its download link stops working."
                                action="Delete file"
                                onConfirm={() =>
                                  deleteReleaseFile(
                                    p.slug,
                                    r.version,
                                    f.id,
                                  ).then(reload)
                                }
                              >
                                <Trash2 />
                              </ConfirmButton>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No files uploaded to this release.
                    </p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {isOwner && (
            <Screenshots
              slug={p.slug}
              images={p.images ?? []}
              onChange={reload}
            />
          )}

          {/* About */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">About</CardTitle>
              {p.summary && <CardDescription>{p.summary}</CardDescription>}
            </CardHeader>
            <CardContent>
              <p className="leading-relaxed whitespace-pre-wrap text-muted-foreground">
                {p.description || "No description yet."}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Details */}
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="text-lg">Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="divide-y text-sm">
              {[
                ["Slug", <code key="slug">{p.slug}</code>],
                ["Owner", `@${p.owner_username}`],
                [
                  "Repository",
                  p.repo_url ? (
                    <a
                      key="repo"
                      href={p.repo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:underline"
                    >
                      {p.repo_url.replace(/^https:\/\/(www\.)?/, "")}
                    </a>
                  ) : (
                    "—"
                  ),
                ],
                ["Created", ago(p.created_at)],
                ["Last updated", ago(p.updated_at)],
                [
                  "Storage used",
                  formatBytes(sum(files.map((f) => f.size_bytes))),
                ],
              ].map(([k, v]) => (
                <div
                  key={k as string}
                  className="flex justify-between gap-4 py-2.5"
                >
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
