import { fetchReleases } from "@/lib/server-api";

const escapeXml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c] as string,
  );

// shortcut: width is estimated from character count (≈7px each), not measured; fine for short ASCII labels.
const textWidth = (s: string) => s.length * 7 + 12;

/** A flat two-part badge in the shields.io style. */
function badge(label: string, value: string, color: string) {
  const [l, v] = [escapeXml(label), escapeXml(value)];
  const lw = textWidth(label);
  const vw = textWidth(value);
  const w = lw + vw;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="20" role="img" aria-label="${l}: ${v}"><title>${l}: ${v}</title><clipPath id="r"><rect width="${w}" height="20" rx="4"/></clipPath><g clip-path="url(#r)"><rect width="${lw}" height="20" fill="#2b3137"/><rect x="${lw}" width="${vw}" height="20" fill="${color}"/></g><g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11"><text x="${lw / 2}" y="14">${l}</text><text x="${lw + vw / 2}" y="14">${v}</text></g></svg>`;
}

const compact = new Intl.NumberFormat("en", { notation: "compact" });

/** README badges: /projects/<slug>/badge/download | downloads | version */
export async function GET(
  _req: Request,
  ctx: RouteContext<"/projects/[slug]/badge/[kind]">,
) {
  const { slug, kind } = await ctx.params;
  let svg: string;
  if (kind === "download") {
    svg = badge("Download on", "Dropzone", "#c2410c");
  } else if (kind === "downloads" || kind === "version") {
    let releases: Awaited<ReturnType<typeof fetchReleases>>;
    try {
      releases = await fetchReleases(slug);
    } catch {
      releases = null;
    }
    if (!releases) svg = badge(kind, "unavailable", "#6e7781");
    else if (kind === "version")
      svg = badge("latest", releases[0]?.version ?? "none", "#c2410c");
    else
      svg = badge(
        "downloads",
        compact.format(
          releases
            .flatMap((r) => r.files)
            .reduce((n, f) => n + f.download_count, 0),
        ),
        "#0969da",
      );
  } else {
    return new Response("Unknown badge.", { status: 404 });
  }
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      // READMEs proxy images (GitHub's camo); a few minutes stale is fine.
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
