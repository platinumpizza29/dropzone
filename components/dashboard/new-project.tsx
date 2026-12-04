"use client";

import {
  ChevronRight,
  CircleCheck,
  FolderGit2,
  GitBranch,
  Link2,
  LoaderCircle,
  Package,
  Rocket,
  ShieldCheck,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ShinyText from "@/components/ShinyText";
import SplitText from "@/components/SplitText";
import SpotlightCard from "@/components/SpotlightCard";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, createProject } from "@/lib/api";
import { categories, categoryLabel } from "@/lib/categories";
import { cn } from "@/lib/utils";
import { slugify } from "./data";

type Source = "github" | "manual";

const sources: {
  id: Source | "gitlab";
  title: string;
  text: string;
  icon: typeof GitBranch;
  badge: string;
  placeholder?: string;
  comingSoon?: boolean;
}[] = [
  {
    id: "github",
    title: "Import from GitHub",
    text: "Pre-fill the project from a public GitHub repository.",
    icon: GitBranch,
    badge: "GitHub source",
    placeholder: "https://github.com/owner/repo",
  },
  {
    id: "gitlab",
    title: "Import from GitLab",
    text: "Connect gitlab.com or self-hosted GitLab release pipelines.",
    icon: FolderGit2,
    badge: "GitLab source",
    comingSoon: true,
  },
  {
    id: "manual",
    title: "Manual Package Setup",
    text: "Enter the details yourself and upload builds as releases.",
    icon: Package,
    badge: "Manual setup",
  },
];

type RepoInfo = {
  name: string;
  fullName: string;
  description: string;
  stars: number;
  license?: string;
};

/** Reads public repo metadata straight from GitHub's API. */
async function fetchRepo(raw: string): Promise<RepoInfo> {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new Error("Enter a full repository URL, starting with https://");
  }
  const [owner, repo] = url.pathname.replace(/^\/|\/$|\.git$/g, "").split("/");
  if (url.hostname !== "github.com" || !owner || !repo)
    throw new Error("Expected a URL like https://github.com/owner/repo");
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (res.status === 404)
    throw new Error("Repository not found (it must be public).");
  if (!res.ok) throw new Error(`GitHub answered ${res.status}. Try again.`);
  const r = await res.json();
  return {
    name: r.name,
    fullName: r.full_name,
    description: r.description ?? "",
    stars: r.stargazers_count ?? 0,
    license: r.license?.spdx_id,
  };
}

export function NewProject() {
  const router = useRouter();
  const [source, setSource] = useState<Source>("github");
  const [repoUrl, setRepoUrl] = useState("");
  const [repo, setRepo] = useState<RepoInfo | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [repoError, setRepoError] = useState("");

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [license, setLicense] = useState("");
  const [category, setCategory] = useState<string | null>(null);

  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  const current = sources.find((s) => s.id === source) ?? sources[0];

  function changeName(value: string) {
    setName(value);
    if (!slugEdited) setSlug(slugify(value));
  }

  async function verify() {
    setVerifying(true);
    setRepoError("");
    setRepo(null);
    try {
      const info = await fetchRepo(repoUrl);
      setRepo(info);
      changeName(info.name);
      setSummary(info.description.slice(0, 280));
      if (info.license && info.license !== "NOASSERTION")
        setLicense(info.license);
    } catch (e) {
      setRepoError(
        e instanceof Error ? e.message : "Couldn't read that repository.",
      );
    } finally {
      setVerifying(false);
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError("");
    setFields({});
    try {
      const p = await createProject({
        name,
        slug,
        summary,
        description,
        license,
        category: category ?? "",
        // The verified canonical URL links the project for release imports.
        repo_url:
          source !== "github"
            ? ""
            : repo
              ? `https://github.com/${repo.fullName}`
              : repoUrl.trim(),
      });
      router.push(`/dashboard/projects/${p.slug}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        setFields(err.fields);
      } else setError("Something went wrong. Please try again.");
      setPending(false);
    }
  }

  const fieldError = (key: string, label: string) =>
    fields[key] && (
      <p className="text-sm text-destructive">
        {label} {fields[key]}
      </p>
    );

  return (
    <>
      <div className="space-y-3">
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
          <span className="font-medium text-foreground">
            Register New Project
          </span>
        </nav>
        <SplitText
          tag="h2"
          text="Register New Project"
          splitType="words"
          delay={60}
          duration={0.7}
          trigger="load"
          textAlign="left"
          className="text-3xl font-semibold tracking-tight"
        />
        <p className="max-w-2xl text-muted-foreground">
          Import details from a Git repository or set up a package by hand.
          You’ll publish builds as releases once it’s created.
        </p>
      </div>

      {/* Source selector: native radios, styled as cards. */}
      <fieldset className="grid gap-4 md:grid-cols-3">
        <legend className="sr-only">Project source</legend>
        {sources.map((s) => {
          const active = s.id === source;
          return (
            <label
              key={s.id}
              className={cn(
                "flex items-start gap-4 rounded-xl p-5 ring-1 transition-all has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                s.comingSoon
                  ? "cursor-not-allowed bg-muted opacity-60 ring-foreground/5"
                  : active
                    ? "cursor-pointer bg-card shadow-md ring-primary/40 hover:-translate-y-0.5"
                    : "cursor-pointer bg-muted ring-foreground/5 hover:-translate-y-0.5 hover:bg-card hover:shadow-sm",
              )}
            >
              <input
                type="radio"
                name="source"
                value={s.id}
                checked={active}
                disabled={s.comingSoon}
                onChange={() => {
                  if (s.id === "gitlab") return;
                  setSource(s.id);
                  setRepo(null);
                  setRepoError("");
                }}
                className="sr-only"
              />
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground",
                )}
              >
                <s.icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1 space-y-1">
                <span className="flex items-center justify-between gap-2 font-semibold">
                  {s.title}
                  {active && <CircleCheck className="size-5 text-primary" />}
                  {s.comingSoon && <Badge variant="outline">Coming soon</Badge>}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {s.text}
                </span>
              </span>
            </label>
          );
        })}
      </fieldset>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <form onSubmit={onSubmit} className="lg:col-span-8">
          <Card className="gap-0 overflow-hidden p-0">
            <div className="space-y-6 p-6 md:p-8">
              <div className="flex items-center justify-between gap-3">
                <h3 className="flex items-center gap-2.5 text-lg font-semibold">
                  <span className="rounded bg-muted px-2 py-0.5 font-mono text-sm text-muted-foreground">
                    01
                  </span>
                  Repository & package identity
                </h3>
                <Badge variant="secondary">{current.badge}</Badge>
              </div>

              {current.placeholder && (
                <div className="grid gap-2">
                  <Label htmlFor="repo-url">Repository URL</Label>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                      <Link2 className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="repo-url"
                        type="url"
                        placeholder={current.placeholder}
                        value={repoUrl}
                        onChange={(e) => setRepoUrl(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            if (repoUrl) verify();
                          }
                        }}
                        className="h-10 pl-9 font-mono"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      className="h-10"
                      disabled={!repoUrl || verifying}
                      onClick={verify}
                    >
                      {verifying ? (
                        <LoaderCircle className="animate-spin" />
                      ) : (
                        <ShieldCheck />
                      )}
                      {verifying ? "Verifying…" : "Verify Repo"}
                    </Button>
                  </div>
                  {repo && (
                    <p className="flex flex-wrap items-center gap-2 rounded-lg bg-emerald-600/10 px-3 py-2 text-sm">
                      <CircleCheck className="size-4 text-emerald-700 dark:text-emerald-400" />
                      Found{" "}
                      <strong className="font-mono">{repo.fullName}</strong>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        · <Star className="size-3.5" />{" "}
                        {repo.stars.toLocaleString()}
                      </span>
                      {repo.license && repo.license !== "NOASSERTION" && (
                        <span className="text-muted-foreground">
                          · {repo.license}
                        </span>
                      )}
                      <span className="text-muted-foreground">
                        · details filled in below
                      </span>
                    </p>
                  )}
                  {repoError && (
                    <p className="text-sm text-destructive">{repoError}</p>
                  )}
                </div>
              )}

              <div className="grid gap-5 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="name">Project name</Label>
                  <Input
                    id="name"
                    required
                    maxLength={100}
                    placeholder="e.g. Acme CLI"
                    value={name}
                    onChange={(e) => changeName(e.target.value)}
                    aria-invalid={!!fields.name || undefined}
                    className="h-10"
                  />
                  {fieldError("name", "Name")}
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="slug">Package slug</Label>
                    {!slugEdited && (
                      <span className="text-xs text-muted-foreground">
                        Auto-generated
                      </span>
                    )}
                  </div>
                  <div className="flex h-10 items-center overflow-hidden rounded-lg border border-input focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
                    <span className="flex h-full items-center bg-muted px-3 font-mono text-sm text-muted-foreground">
                      /projects/
                    </span>
                    <input
                      id="slug"
                      required
                      minLength={3}
                      maxLength={64}
                      pattern="[a-z0-9][a-z0-9\-]{1,62}[a-z0-9]"
                      title="3-64 lowercase letters, numbers or hyphens"
                      value={slug}
                      aria-invalid={!!fields.slug || undefined}
                      onChange={(e) => {
                        setSlugEdited(true);
                        setSlug(e.target.value.toLowerCase());
                      }}
                      className="h-full w-full bg-transparent px-3 font-mono text-sm outline-none"
                    />
                  </div>
                  {fieldError("slug", "Slug")}
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="license">License</Label>
                  <Input
                    id="license"
                    list="licenses"
                    maxLength={64}
                    placeholder="e.g. MIT"
                    value={license}
                    onChange={(e) => setLicense(e.target.value)}
                    aria-invalid={!!fields.license || undefined}
                    className="h-10"
                  />
                  <datalist id="licenses">
                    {[
                      "MIT",
                      "Apache-2.0",
                      "GPL-3.0",
                      "AGPL-3.0",
                      "BSD-3-Clause",
                      "MPL-2.0",
                      "Proprietary",
                    ].map((l) => (
                      <option key={l} value={l} />
                    ))}
                  </datalist>
                  {fieldError("license", "License")}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="category">Primary category</Label>
                  <Select
                    value={category}
                    onValueChange={(v) => setCategory(v)}
                  >
                    <SelectTrigger
                      id="category"
                      className="h-10 w-full data-[size=default]:h-10"
                      aria-invalid={!!fields.category || undefined}
                    >
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldError("category", "Category")}
                </div>
              </div>

              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="summary">Short description</Label>
                  <span className="font-mono text-xs text-muted-foreground">
                    {summary.length} / 280
                  </span>
                </div>
                <Textarea
                  id="summary"
                  rows={2}
                  maxLength={280}
                  placeholder="One or two sentences about what it does"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  aria-invalid={!!fields.summary || undefined}
                  className="resize-none"
                />
                {fieldError("summary", "Summary")}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">Full description</Label>
                <Textarea
                  id="description"
                  rows={5}
                  placeholder="Optional. Features, install steps, links…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  aria-invalid={!!fields.description || undefined}
                />
                {fieldError("description", "Description")}
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
                >
                  {error}
                </p>
              )}
            </div>

            <div className="flex flex-col items-center justify-between gap-4 border-t bg-muted/50 px-6 py-5 sm:flex-row md:px-8">
              <p className="text-sm text-muted-foreground">
                Next, publish builds with{" "}
                <strong className="text-foreground">Deploy Release</strong>.
              </p>
              <div className="flex w-full justify-end gap-3 sm:w-auto">
                <Link
                  href="/dashboard/projects"
                  className={buttonVariants({
                    variant: "outline",
                    className: "h-10",
                  })}
                >
                  Cancel
                </Link>
                <Button type="submit" disabled={pending} className="h-10 px-5">
                  {pending ? (
                    <LoaderCircle className="animate-spin" />
                  ) : (
                    <Rocket />
                  )}
                  Create project
                </Button>
              </div>
            </div>
          </Card>
        </form>

        {/* Live preview */}
        <aside className="space-y-3 lg:sticky lg:top-24 lg:col-span-4">
          <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Directory preview
            <ShinyText
              text="Live"
              color="#a73300"
              shineColor="#ffb59d"
              dark={{ color: "#f0875a", shineColor: "#ffd2c2" }}
              speed={2}
            />
          </div>
          <SpotlightCard
            spotlightColor="rgba(167, 51, 0, 0.12)"
            className="space-y-3 rounded-xl! p-5! ring-1 ring-foreground/10"
          >
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <FolderGit2 className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">
                  {name || "Untitled project"}
                </span>
                <span className="block truncate font-mono text-xs text-muted-foreground">
                  /projects/{slug || "your-slug"}
                </span>
              </span>
            </div>
            <p className="line-clamp-3 text-sm text-muted-foreground">
              {summary || "Your short description will appear here."}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-muted-foreground">
              <Badge variant="secondary">New</Badge>
              {license && <Badge variant="outline">{license}</Badge>}
              {category && (
                <Badge variant="outline">{categoryLabel(category)}</Badge>
              )}
              <span className="ml-auto">No releases yet</span>
            </div>
          </SpotlightCard>
          <p className="text-xs text-muted-foreground">
            This is how the project appears on its public listing page.
          </p>
        </aside>
      </div>
    </>
  );
}
