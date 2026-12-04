"use client";

import {
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  CircleSlash,
  Eye,
  EyeOff,
  FolderGit2,
  GitBranch,
  Layers,
  LoaderCircle,
  RefreshCw,
  Save,
  Tag,
  Webhook,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import ShinyText from "@/components/ShinyText";
import SplitText from "@/components/SplitText";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  ApiError,
  getPipeline,
  getProject,
  type PipelineEvent,
  type PipelineState,
  type Project,
  rotateWebhookSecret,
  syncFromGitHub,
  updatePipeline,
  updateProject,
} from "@/lib/api";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { ago } from "./data";

const statusStyle: Record<
  PipelineEvent["status"],
  { label: string; icon: typeof CircleCheck; className: string }
> = {
  running: {
    label: "Running",
    icon: LoaderCircle,
    className:
      "text-blue-700 dark:text-blue-400 bg-blue-600/10 [&_svg]:animate-spin",
  },
  success: {
    label: "Success",
    icon: CircleCheck,
    className: "text-emerald-700 dark:text-emerald-400 bg-emerald-600/10",
  },
  skipped: {
    label: "Skipped",
    icon: CircleSlash,
    className: "text-muted-foreground bg-muted",
  },
  failed: {
    label: "Failed",
    icon: CircleAlert,
    className: "text-destructive bg-destructive/10",
  },
};

const eventLabel = (e: PipelineEvent) =>
  e.event === "ping"
    ? "Webhook ping"
    : e.source === "manual"
      ? "Manual import"
      : "Release published";

function Section({
  icon: Icon,
  title,
  text,
  aside,
  className,
  children,
}: {
  icon: typeof Tag;
  title: string;
  text: string;
  aside?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Card className={cn("gap-6 p-6", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
            <Icon className="size-5" />
          </span>
          <div>
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="text-sm text-muted-foreground">{text}</p>
          </div>
        </div>
        {aside}
      </div>
      {children}
    </Card>
  );
}

export function PipelinePage() {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [state, setState] = useState<PipelineState | null>(null);
  const [loadError, setLoadError] = useState("");

  // Editable trigger settings, saved together with the Save button.
  const [enabled, setEnabled] = useState(false);
  const [pattern, setPattern] = useState("v*");
  const [prereleases, setPrereleases] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [repoUrl, setRepoUrl] = useState("");
  const [repoSaving, setRepoSaving] = useState(false);
  const [repoError, setRepoError] = useState("");

  const [revealed, setRevealed] = useState(false);
  const [rotating, setRotating] = useState(false);

  const [syncTag, setSyncTag] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState("");

  function apply(next: PipelineState) {
    setState(next);
    setEnabled(next.pipeline.enabled);
    setPattern(next.pipeline.tag_pattern);
    setPrereleases(next.pipeline.include_prereleases);
  }

  useEffect(() => {
    Promise.all([getProject(slug), getPipeline(slug)])
      .then(([p, pl]) => {
        setProject(p);
        setRepoUrl(p.repo_url);
        setState(pl);
        setEnabled(pl.pipeline.enabled);
        setPattern(pl.pipeline.tag_pattern);
        setPrereleases(pl.pipeline.include_prereleases);
      })
      .catch((e) =>
        setLoadError(
          e instanceof ApiError && e.status === 403
            ? "Only the project's owner can configure its pipeline."
            : (e.message ?? "Couldn't load the pipeline."),
        ),
      );
  }, [slug]);

  // While an import runs, refresh the audit log so its result shows up.
  const running = state?.events.some((e) => e.status === "running");
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      getPipeline(slug)
        .then((next) => setState(next))
        .catch(() => {});
    }, 3000);
    return () => clearInterval(t);
  }, [running, slug]);

  if (loadError)
    return (
      <Card className="mx-auto max-w-md items-center gap-3 p-8 text-center">
        <CircleAlert className="size-8 text-muted-foreground" />
        <p className="font-semibold">Couldn’t open the pipeline</p>
        <p className="text-muted-foreground">{loadError}</p>
      </Card>
    );
  if (!project || !state)
    return (
      <div className="flex justify-center py-24">
        <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
      </div>
    );

  const pl = state.pipeline;
  const dirty =
    enabled !== pl.enabled ||
    pattern !== pl.tag_pattern ||
    prereleases !== pl.include_prereleases;
  const localWebhook = /\/\/(localhost|127\.|0\.0\.0\.0)/.test(pl.webhook_url);
  const lastDelivery = state.events.find((e) => e.source === "webhook");
  const repoDirty = repoUrl.trim() !== project.repo_url;

  async function save() {
    setSaving(true);
    setSaveError("");
    try {
      apply(
        await updatePipeline(slug, {
          enabled,
          tag_pattern: pattern.trim(),
          include_prereleases: prereleases,
        }),
      );
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      setSaveError(
        e instanceof ApiError
          ? e.fields.tag_pattern
            ? `Tag pattern ${e.fields.tag_pattern}`
            : e.message
          : "Couldn't save.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveRepo() {
    setRepoSaving(true);
    setRepoError("");
    try {
      const p = await updateProject(slug, { repo_url: repoUrl.trim() });
      setProject(p);
      setRepoUrl(p.repo_url);
      apply(await getPipeline(slug));
    } catch (e) {
      setRepoError(
        e instanceof ApiError && e.fields.repo_url
          ? `Repository URL ${e.fields.repo_url}`
          : e instanceof Error
            ? e.message
            : "Couldn't save.",
      );
    } finally {
      setRepoSaving(false);
    }
  }

  async function rotate() {
    if (
      !confirm(
        "Rotate the secret? GitHub deliveries will fail until you paste the new secret into the webhook settings.",
      )
    )
      return;
    setRotating(true);
    try {
      apply(await rotateWebhookSecret(slug));
      setRevealed(true);
    } finally {
      setRotating(false);
    }
  }

  async function sync() {
    setSyncing(true);
    setSyncError("");
    try {
      await syncFromGitHub(slug, syncTag.trim());
      setSyncTag("");
      setState(await getPipeline(slug));
    } catch (e) {
      setSyncError(
        e instanceof ApiError && e.fields.repo_url
          ? "Link a GitHub repository first (above)."
          : e instanceof Error
            ? e.message
            : "Couldn't start the import.",
      );
    } finally {
      setSyncing(false);
    }
  }

  return (
    <>
      <div className="space-y-4">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <Link
            href="/dashboard/projects"
            className="flex items-center gap-1.5 hover:text-foreground"
          >
            <FolderGit2 className="size-4" /> Hosted Projects
          </Link>
          <ChevronRight className="size-4" />
          <Link
            href={`/dashboard/projects/${slug}`}
            className="hover:text-foreground"
          >
            {project.name}
          </Link>
          <ChevronRight className="size-4" />
          <span className="font-medium text-foreground">Pipeline</span>
        </nav>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-2">
            <SplitText
              tag="h2"
              text="Pipeline & Release Automation"
              splitType="words"
              delay={60}
              duration={0.7}
              trigger="load"
              textAlign="left"
              className="text-3xl font-semibold tracking-tight"
            />
            <p className="text-muted-foreground">
              Publish a release on GitHub and Dropzone creates the matching
              release and copies its files to your CDN automatically.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            {saved && (
              <span className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400">
                <CircleCheck className="size-4" /> Changes saved
              </span>
            )}
            <Button
              className="h-10 px-5"
              disabled={!dirty || saving}
              onClick={save}
            >
              {saving ? <LoaderCircle className="animate-spin" /> : <Save />}
              Save configuration
            </Button>
          </div>
        </div>
        {saveError && (
          <p role="alert" className="text-sm text-destructive">
            {saveError}
          </p>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <Section
          className="lg:col-span-7"
          icon={GitBranch}
          title="GitHub release trigger"
          text="Import releases when they’re published on GitHub."
          aside={
            pl.enabled && state.github_repo ? (
              <Badge className="gap-1.5 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-600" />
                Active
              </Badge>
            ) : (
              <Badge variant="secondary">Off</Badge>
            )
          }
        >
          <div className="grid gap-2">
            <Label htmlFor="repo">GitHub repository</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="repo"
                type="url"
                placeholder="https://github.com/owner/repo"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                className="h-10 font-mono"
              />
              <Button
                variant="secondary"
                className="h-10"
                disabled={!repoDirty || repoSaving}
                onClick={saveRepo}
              >
                {repoSaving && <LoaderCircle className="animate-spin" />}
                Link repository
              </Button>
            </div>
            {repoError ? (
              <p className="text-sm text-destructive">{repoError}</p>
            ) : state.github_repo ? (
              <p className="text-sm text-muted-foreground">
                Only releases from{" "}
                <code className="text-foreground">{state.github_repo}</code> are
                accepted.
              </p>
            ) : (
              <p className="text-sm text-amber-700 dark:text-amber-400">
                Link a github.com repository to accept releases.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg bg-muted p-4">
            <Label
              htmlFor="auto-import"
              className="block cursor-pointer leading-normal font-normal"
            >
              <span className="block font-semibold">
                Automatic release import
              </span>
              <span className="text-sm text-muted-foreground">
                Create a Dropzone release and copy its files when a matching
                GitHub release is published.
              </span>
            </Label>
            <Switch
              id="auto-import"
              checked={enabled}
              onCheckedChange={setEnabled}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="pattern">Tag pattern</Label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Tag className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="pattern"
                  value={pattern}
                  maxLength={100}
                  onChange={(e) => setPattern(e.target.value)}
                  className="h-10 pl-9 font-mono"
                />
              </div>
              <Badge variant="outline" className="h-10 rounded-lg px-3">
                Glob
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              <code className="text-foreground">*</code> matches anything.{" "}
              <code className="text-foreground">v*</code> takes every tag
              starting with v; <code className="text-foreground">v*.*.*</code>{" "}
              needs three parts like{" "}
              <code className="text-foreground">v1.2.3</code>.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg bg-muted p-4">
            <Label
              htmlFor="prereleases"
              className="block cursor-pointer leading-normal font-normal"
            >
              <span className="block font-semibold">Include pre-releases</span>
              <span className="text-sm text-muted-foreground">
                Also import releases marked “Pre-release” on GitHub.
              </span>
            </Label>
            <Switch
              id="prereleases"
              checked={prereleases}
              onCheckedChange={setPrereleases}
            />
          </div>
        </Section>

        <Section
          className="lg:col-span-5"
          icon={Webhook}
          title="Webhook & security"
          text="Paste these into your GitHub repository’s webhook settings."
        >
          <div className="grid gap-2">
            <p className="text-sm font-medium">Payload URL</p>
            <div className="flex items-center gap-1 rounded-lg bg-muted p-1.5 pl-3">
              <code className="min-w-0 flex-1 truncate text-sm">
                {pl.webhook_url}
              </code>
              <CopyButton value={pl.webhook_url} label="Copy payload URL" />
            </div>
            {localWebhook && (
              <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-400">
                GitHub can’t reach localhost. Run a tunnel and set{" "}
                <code>WEBHOOK_BASE_URL</code> on the server; see the setup
                steps.
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <p className="text-sm font-medium">Secret</p>
            <div className="flex items-center gap-1 rounded-lg bg-muted p-1.5 pl-3">
              <code className="min-w-0 flex-1 truncate text-sm">
                {revealed ? pl.webhook_secret : `whsec_${"•".repeat(24)}`}
              </code>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={revealed ? "Hide secret" : "Reveal secret"}
                onClick={() => setRevealed((r) => !r)}
              >
                {revealed ? <EyeOff /> : <Eye />}
              </Button>
              <CopyButton value={pl.webhook_secret} label="Copy secret" />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={rotating}
                onClick={rotate}
              >
                <RefreshCw className={cn(rotating && "animate-spin")} />
                Rotate
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Requests without a valid HMAC-SHA256 signature are rejected.
            </p>
          </div>

          <div className="space-y-1 rounded-lg bg-muted p-4">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Last delivery
            </p>
            {lastDelivery ? (
              <p className="text-sm">
                <span className="font-medium">
                  {statusStyle[lastDelivery.status].label}
                </span>{" "}
                · {eventLabel(lastDelivery)}
                {lastDelivery.tag && ` ${lastDelivery.tag}`} ·{" "}
                {ago(lastDelivery.created_at)}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Nothing received yet. GitHub sends a ping as soon as you save
                the webhook.
              </p>
            )}
          </div>

          {!state.storage_ready && (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              File storage (R2) isn’t configured on the server, so imports will
              fail.
            </p>
          )}
        </Section>
      </div>

      <Section
        icon={RefreshCw}
        title="Import from GitHub now"
        text="Pull a published release immediately. This ignores the switch and tag pattern."
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            aria-label="Tag to import"
            placeholder="Tag, e.g. v1.2.3 (leave empty for the latest release)"
            value={syncTag}
            onChange={(e) => setSyncTag(e.target.value)}
            className="h-10 font-mono"
          />
          <Button
            className="h-10"
            disabled={syncing || !state.github_repo}
            onClick={sync}
          >
            {syncing ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <RefreshCw />
            )}
            {syncTag.trim()
              ? `Import ${syncTag.trim()}`
              : "Import latest release"}
          </Button>
        </div>
        {syncError && <p className="text-sm text-destructive">{syncError}</p>}

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Audit log
            </h4>
            {running ? (
              <ShinyText
                text="Import running…"
                color="#1d4ed8"
                shineColor="#93c5fd"
                dark={{ color: "#60a5fa", shineColor: "#dbeafe" }}
                speed={2}
                className="text-sm"
              />
            ) : (
              <span className="text-sm text-muted-foreground">
                Last 25 events
              </span>
            )}
          </div>
          {state.events.length === 0 ? (
            <p className="rounded-lg bg-muted p-6 text-center text-sm text-muted-foreground">
              No deliveries or imports yet.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg bg-muted">
              <table className="w-full text-left text-sm">
                <thead className="text-xs tracking-wider text-muted-foreground uppercase">
                  <tr>
                    <th className="px-4 py-3 font-semibold">When</th>
                    <th className="px-4 py-3 font-semibold">Event</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-background">
                  {state.events.map((e) => {
                    const st = statusStyle[e.status];
                    return (
                      <tr key={e.id} className="align-top">
                        <td
                          className="px-4 py-3 whitespace-nowrap text-muted-foreground"
                          title={new Date(e.created_at).toLocaleString()}
                        >
                          {ago(e.created_at)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="font-medium">{eventLabel(e)}</span>
                          {e.tag && (
                            <code className="ml-1.5 text-primary">{e.tag}</code>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={cn("gap-1", st.className)}>
                            <st.icon /> {st.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {e.message}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Section>

      <Section
        className="opacity-70"
        icon={Layers}
        title="Docker OCI mirror & signing"
        text="Mirror container images to a Dropzone registry and sign them with Cosign."
        aside={
          <Badge variant="outline" className="gap-1">
            <CircleDashed /> Coming soon
          </Badge>
        }
      />
    </>
  );
}
