// Only for Route Handlers: reads the server-side API_ORIGIN.
import type { Release } from "@/lib/api";

// Same default as next.config.ts, which proxies /api/v1/* to this origin.
const apiOrigin = (process.env.API_ORIGIN ?? "http://localhost:8080").replace(
  /\/+$/,
  "",
);

/** A project's releases, newest first; null when the project doesn't exist. */
export async function fetchReleases(slug: string): Promise<Release[] | null> {
  const res = await fetch(
    `${apiOrigin}/api/v1/projects/${encodeURIComponent(slug)}/releases`,
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API returned ${res.status}`);
  const { releases } = (await res.json()) as { releases: Release[] };
  return releases.sort((a, b) => b.created_at.localeCompare(a.created_at));
}
