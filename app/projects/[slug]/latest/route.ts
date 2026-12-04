import type { NextRequest } from "next/server";
import { platformOf } from "@/lib/platform";
import { fetchReleases } from "@/lib/server-api";

/**
 * Stable "latest" link: /projects/<slug>/latest[?platform=windows|macos|linux|android]
 * redirects to that file in the newest release. Goes through the API's download
 * URL, so it's counted like any other download.
 */
export async function GET(
  req: NextRequest,
  ctx: RouteContext<"/projects/[slug]/latest">,
) {
  const { slug } = await ctx.params;
  const platform = req.nextUrl.searchParams.get("platform")?.toLowerCase();

  let releases: Awaited<ReturnType<typeof fetchReleases>>;
  try {
    releases = await fetchReleases(slug);
  } catch {
    return new Response("Couldn't reach Dropzone. Try again shortly.", {
      status: 502,
    });
  }
  if (!releases) return new Response("Project not found.", { status: 404 });

  const file = releases[0]?.files.find(
    (f) => !platform || platformOf(f.filename).toLowerCase() === platform,
  );
  if (!file)
    return new Response(
      platform
        ? `The latest release has no ${platform} download.`
        : "This project has no downloads yet.",
      { status: 404 },
    );

  return new Response(null, {
    status: 302,
    headers: { Location: file.download_url, "Cache-Control": "no-store" },
  });
}
