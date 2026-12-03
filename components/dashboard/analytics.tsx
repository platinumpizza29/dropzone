"use client";

import {
  ChartLine,
  CloudDownload,
  Download,
  FileJson,
  Fingerprint,
  Globe,
  HardDrive,
  Laptop,
  LoaderCircle,
  Terminal,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import CountUp from "@/components/CountUp";
import SplitText from "@/components/SplitText";
import SpotlightCard from "@/components/SpotlightCard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  type Analytics,
  type Count,
  getAnalytics,
  listUserProjects,
  type Project,
} from "@/lib/api";
import { formatBytes } from "./data";
import { DownloadsChart } from "./downloads-chart";
import { useUser } from "./shell";

const platformLabels: Record<string, string> = {
  linux: "Linux",
  macos: "macOS",
  windows: "Windows",
  bsd: "FreeBSD / OpenBSD",
  other: "Other / universal",
};
const clientLabels: Record<string, string> = {
  browser: "Web browser",
  curl: "curl",
  wget: "wget",
  homebrew: "Homebrew",
  powershell: "PowerShell",
  ci: "CI runners",
  script: "Scripts & SDKs",
  bot: "Bots & crawlers",
  unknown: "No user agent",
  other: "Other",
};
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const countryLabel = (code: string) => {
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
};

const ranges = [
  { value: "7", label: "7D" },
  { value: "30", label: "30D" },
  { value: "90", label: "90D" },
];

function download(name: string, type: string, body: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([body], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Sorted single-hue bar list: magnitude, not identity, so one color. */
function BarList({
  rows,
  total,
  label,
  empty,
}: {
  rows: Count[];
  total: number;
  label: (key: string) => string;
  empty: string;
}) {
  if (!rows.length)
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>
    );
  return (
    <ul className="space-y-3.5">
      {rows.map((r) => {
        const pct = total ? (r.count / total) * 100 : 0;
        return (
          <li key={r.key} className="group space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-medium">{label(r.key)}</span>
              <span className="shrink-0 font-mono">
                {Math.round(pct)}%{" "}
                <span className="text-muted-foreground">
                  ({r.count.toLocaleString()})
                </span>
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-opacity group-hover:opacity-80"
                style={{ width: `${Math.max(pct, 1)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function AnalyticsPage() {
  const user = useUser();
  const [projects, setProjects] = useState<Project[]>([]);
  const [project, setProject] = useState<string>("all");
  const [days, setDays] = useState("30");
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    listUserProjects(user.username)
      .then(setProjects)
      .catch(() => {});
  }, [user.username]);

  useEffect(() => {
    setLoading(true);
    setError("");
    getAnalytics(Number(days), project === "all" ? undefined : project)
      .then(setData)
      .catch((e) => setError(e.message ?? "Couldn't load analytics."))
      .finally(() => setLoading(false));
  }, [days, project]);

  const a = data;
  const change =
    a && a.previous_downloads > 0
      ? ((a.downloads - a.previous_downloads) / a.previous_downloads) * 100
      : null;
  const peak = a?.daily.reduce(
    (best, d) => (d.downloads > best.downloads ? d : best),
    a.daily[0],
  );

  function exportCSV() {
    if (!a) return;
    const rows = [
      "date,downloads,bytes",
      ...a.daily.map((d) => `${d.date},${d.downloads},${d.bytes}`),
    ];
    download(`dropzone-downloads-${a.days}d.csv`, "text/csv", rows.join("\n"));
  }

  return (
    <>
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Telemetry · @{user.username}
          </p>
          <SplitText
            tag="h2"
            text="Downloads & Traffic Analytics"
            splitType="words"
            delay={60}
            duration={0.7}
            trigger="load"
            textAlign="left"
            className="text-3xl font-semibold tracking-tight"
          />
        </div>

        {/* Filters: one row, above everything they control. */}
        <div className="flex flex-wrap items-center gap-2">
          <Select value={project} onValueChange={(v) => v && setProject(v)}>
            <SelectTrigger
              aria-label="Project"
              className="h-9 min-w-48 bg-card data-[size=default]:h-9"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All projects</SelectItem>
              {projects.map((p) => (
                <SelectItem key={p.slug} value={p.slug}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Tabs value={days} onValueChange={(v) => v && setDays(v)}>
            <TabsList aria-label="Time range">
              {ranges.map((r) => (
                <TabsTrigger key={r.value} value={r.value} className="px-3">
                  {r.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Button variant="outline" size="sm" disabled={!a} onClick={exportCSV}>
            <Download /> CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!a}
            onClick={() =>
              a &&
              download(
                `dropzone-analytics-${a.days}d.json`,
                "application/json",
                JSON.stringify(a, null, 2),
              )
            }
          >
            <FileJson /> JSON
          </Button>
        </div>
      </div>

      {error ? (
        <Card className="p-6 text-center text-muted-foreground">{error}</Card>
      ) : !a ? (
        <div className="flex justify-center py-24">
          <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div
          className={`space-y-6 transition-opacity ${loading ? "opacity-60" : ""}`}
          aria-busy={loading}
        >
          {/* Stat tiles */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Total downloads",
                icon: CloudDownload,
                value: (
                  <CountUp to={a.downloads} separator="," duration={1.2} />
                ),
                foot:
                  change === null ? (
                    <span>No downloads in the previous {a.days} days</span>
                  ) : (
                    <span
                      className={`flex items-center gap-1 font-medium ${change >= 0 ? "text-emerald-700" : "text-destructive"}`}
                    >
                      {change >= 0 ? (
                        <TrendingUp className="size-4" />
                      ) : (
                        <TrendingDown className="size-4" />
                      )}
                      {change >= 0 ? "+" : ""}
                      {change.toFixed(1)}%
                      <span className="font-normal text-muted-foreground">
                        vs previous {a.days} days
                      </span>
                    </span>
                  ),
              },
              {
                label: "Unique visitors",
                icon: Fingerprint,
                value: (
                  <CountUp to={a.unique_ips} separator="," duration={1.2} />
                ),
                foot: "Counted by hashed IP, never stored raw",
              },
              {
                label: "Peak day",
                icon: Zap,
                value: (
                  <CountUp
                    to={peak?.downloads ?? 0}
                    separator=","
                    duration={1.2}
                  />
                ),
                foot:
                  peak && peak.downloads > 0
                    ? new Date(`${peak.date}T00:00:00Z`).toLocaleDateString(
                        "en",
                        {
                          month: "long",
                          day: "numeric",
                          timeZone: "UTC",
                        },
                      )
                    : "No downloads yet",
              },
              {
                label: "Bandwidth served",
                icon: HardDrive,
                value: formatBytes(a.bytes),
                foot: a.downloads
                  ? `Avg file ${formatBytes(a.bytes / a.downloads)}`
                  : "—",
              },
            ].map((s) => (
              <SpotlightCard
                key={s.label}
                theme="light"
                spotlightColor="rgba(167, 51, 0, 0.1)"
                className="rounded-xl! p-5! ring-1 ring-foreground/10"
              >
                <div className="flex items-center justify-between text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  {s.label}
                  <s.icon className="size-5 text-primary" />
                </div>
                <div className="mt-3 text-3xl font-bold tracking-tight">
                  {s.value}
                </div>
                <div className="mt-2 text-sm text-muted-foreground">
                  {s.foot}
                </div>
              </SpotlightCard>
            ))}
          </div>

          {/* Daily downloads */}
          <Card>
            <CardHeader className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ChartLine className="size-5 text-muted-foreground" />
                  Downloads per day
                </CardTitle>
                <CardDescription>
                  UTC days. Dashed lines mark releases.
                </CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-pressed={showTable}
                onClick={() => setShowTable((v) => !v)}
              >
                {showTable ? "Show chart" : "Show as table"}
              </Button>
            </CardHeader>
            <CardContent className="pt-6">
              {showTable ? (
                <div className="max-h-80 overflow-auto rounded-lg bg-muted">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-muted text-left text-xs tracking-wider text-muted-foreground uppercase">
                      <tr>
                        <th className="px-4 py-2 font-semibold">Date</th>
                        <th className="px-4 py-2 text-right font-semibold">
                          Downloads
                        </th>
                        <th className="px-4 py-2 text-right font-semibold">
                          Served
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-background font-mono">
                      {[...a.daily].reverse().map((d) => (
                        <tr key={d.date}>
                          <td className="px-4 py-1.5">{d.date}</td>
                          <td className="px-4 py-1.5 text-right">
                            {d.downloads.toLocaleString()}
                          </td>
                          <td className="px-4 py-1.5 text-right">
                            {formatBytes(d.bytes)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <DownloadsChart daily={a.daily} releases={a.releases ?? []} />
              )}
              {a.downloads === 0 && (
                <p className="mt-4 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
                  No downloads in this period yet. Detailed tracking started
                  with this update; older downloads only appear in each
                  project’s total.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Breakdowns */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Laptop className="size-5 text-muted-foreground" />
                  Target platform
                </CardTitle>
                <CardDescription>Guessed from file names</CardDescription>
              </CardHeader>
              <CardContent>
                <BarList
                  rows={a.platforms ?? []}
                  total={a.downloads}
                  label={(k) => platformLabels[k] ?? k}
                  empty="No downloads yet."
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Globe className="size-5 text-muted-foreground" />
                  Top countries
                </CardTitle>
                <CardDescription>From Cloudflare’s edge</CardDescription>
              </CardHeader>
              <CardContent>
                <BarList
                  rows={(a.countries ?? []).filter((c) => c.key)}
                  total={a.downloads}
                  label={countryLabel}
                  empty="Countries appear once the API runs behind Cloudflare with TRUST_PROXY_HEADERS=true."
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Terminal className="size-5 text-muted-foreground" />
                  Client & toolchain
                </CardTitle>
                <CardDescription>From the User-Agent</CardDescription>
              </CardHeader>
              <CardContent>
                <BarList
                  rows={a.clients ?? []}
                  total={a.downloads}
                  label={(k) => clientLabels[k] ?? k}
                  empty="No downloads yet."
                />
              </CardContent>
            </Card>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Referral sources</CardTitle>
                <CardDescription>
                  Where download links were clicked
                </CardDescription>
              </CardHeader>
              <CardContent>
                <RankTable
                  head="Source"
                  rows={(a.referrers ?? []).map((r) => ({
                    key: r.key || "direct",
                    label: r.key || "Direct / no referrer",
                    value: r.count,
                  }))}
                  total={a.downloads}
                />
              </CardContent>
            </Card>
            {project === "all" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">By project</CardTitle>
                  <CardDescription>
                    Downloads in the last {a.days} days
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <RankTable
                    head="Project"
                    rows={(a.projects ?? []).map((p) => ({
                      key: p.slug,
                      label: (
                        <Link
                          href={`/dashboard/projects/${p.slug}`}
                          className="hover:text-primary hover:underline"
                        >
                          {p.name}
                        </Link>
                      ),
                      value: p.downloads,
                      extra: formatBytes(p.bytes),
                    }))}
                    total={a.downloads}
                    extraHead="Served"
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function RankTable({
  head,
  rows,
  total,
  extraHead,
}: {
  head: string;
  rows: {
    key: string;
    label: React.ReactNode;
    value: number;
    extra?: string;
  }[];
  total: number;
  extraHead?: string;
}) {
  if (!rows.length)
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Nothing recorded yet.
      </p>
    );
  return (
    <table className="w-full text-sm">
      <thead className="text-left text-xs tracking-wider text-muted-foreground uppercase">
        <tr>
          <th className="pb-2 font-semibold">{head}</th>
          <th className="pb-2 text-right font-semibold">Downloads</th>
          {extraHead && (
            <th className="pb-2 text-right font-semibold">{extraHead}</th>
          )}
          <th className="pb-2 text-right font-semibold">Share</th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {rows.map((r) => (
          <tr key={r.key}>
            <td className="py-2.5 pr-3 font-medium">{r.label}</td>
            <td className="py-2.5 text-right font-mono">
              {r.value.toLocaleString()}
            </td>
            {extraHead && (
              <td className="py-2.5 text-right font-mono text-muted-foreground">
                {r.extra}
              </td>
            )}
            <td className="py-2.5 text-right font-mono text-muted-foreground">
              {total ? `${Math.round((r.value / total) * 100)}%` : "—"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
