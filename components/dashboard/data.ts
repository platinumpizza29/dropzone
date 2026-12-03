import {
  listReleases,
  listUserProjects,
  type Project,
  type Release,
} from "@/lib/api";

export type ProjectStats = Project & {
  releases: Release[];
  downloads: number;
  latest?: Release;
};

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
export function ago(iso: string) {
  const s = (new Date(iso).getTime() - Date.now()) / 1000;
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, secs] of units)
    if (Math.abs(s) >= secs) return rtf.format(Math.round(s / secs), unit);
  return "just now";
}

export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const byNewest = (
  a: { created_at: string },
  b: { created_at: string },
) => b.created_at.localeCompare(a.created_at);

export async function loadProjects(username: string): Promise<ProjectStats[]> {
  const projects = await listUserProjects(username);
  // shortcut: one releases request per project (max 100); add a server-side stats endpoint if this gets slow.
  return Promise.all(
    projects.map(async (p) => {
      const releases = (await listReleases(p.slug)).sort(byNewest);
      return {
        ...p,
        releases,
        latest: releases[0],
        downloads: sum(
          releases.flatMap((r) => r.files.map((f) => f.download_count)),
        ),
      };
    }),
  );
}

export function formatBytes(n: number) {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(i && n < 10 ? 1 : 0)} ${units[i]}`;
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
