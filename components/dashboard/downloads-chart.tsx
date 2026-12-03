"use client";

import { useState } from "react";
import type { Analytics } from "@/lib/api";
import { formatBytes } from "./data";

type Day = Analytics["daily"][number];
type Release = NonNullable<Analytics["releases"]>[number];

/** Rounds up to 1, 2 or 5 × 10^n so the axis ticks are readable. */
function niceMax(v: number) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  const m = v / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

const fmtDay = (iso: string, long = false) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", {
    month: "short",
    day: "numeric",
    year: long ? "numeric" : undefined,
    timeZone: "UTC",
  });

/**
 * One-series area chart of downloads per day (UTC), with release markers.
 * Text is HTML over the SVG so it stays crisp when the plot stretches.
 */
export function DownloadsChart({
  daily,
  releases,
}: {
  daily: Day[];
  releases: Release[];
}) {
  const [hover, setHover] = useState<number | null>(null);
  const n = daily.length;
  const max = niceMax(Math.max(0, ...daily.map((d) => d.downloads)));
  const x = (i: number) => (n <= 1 ? 50 : (i / (n - 1)) * 100);
  const y = (v: number) => 100 - (v / max) * 100;

  const line = daily
    .map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.downloads)}`)
    .join(" ");
  const area = `${line} L${x(n - 1)},100 L${x(0)},100 Z`;

  const releasesOn = (date: string) =>
    releases.filter((r) => r.created_at.slice(0, 10) === date);
  const markers = daily
    .map((d, i) => ({ i, rels: releasesOn(d.date) }))
    .filter((m) => m.rels.length);

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t));
  const labelEvery = Math.max(1, Math.ceil(n / 7));
  const h = hover === null ? null : daily[hover];

  function pick(e: React.PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - r.left) / r.width) * (n - 1));
    setHover(Math.min(n - 1, Math.max(0, i)));
  }

  return (
    <div className="flex gap-3">
      {/* y axis */}
      <div className="relative w-10 shrink-0 text-right font-mono text-[11px] text-muted-foreground">
        {ticks.map((t) => (
          <span
            key={t}
            className="absolute right-0 -translate-y-1/2"
            style={{ top: `${y(t)}%` }}
          >
            {t.toLocaleString()}
          </span>
        ))}
      </div>

      <div className="min-w-0 flex-1">
        <div
          role="slider"
          aria-label="Downloads per day. Use the arrow keys to move between days."
          aria-valuemin={0}
          aria-valuemax={Math.max(0, n - 1)}
          aria-valuenow={hover ?? n - 1}
          aria-valuetext={
            daily[hover ?? n - 1]
              ? `${fmtDay(daily[hover ?? n - 1].date, true)}: ${daily[hover ?? n - 1].downloads.toLocaleString()} downloads`
              : "No data"
          }
          tabIndex={0}
          className="relative h-64 cursor-crosshair touch-none rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={() => setHover(null)}
          onFocus={() => setHover((v) => v ?? n - 1)}
          onBlur={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft")
              setHover((v) => Math.max(0, (v ?? n - 1) - 1));
            if (e.key === "ArrowRight")
              setHover((v) => Math.min(n - 1, (v ?? 0) + 1));
          }}
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full overflow-visible"
            aria-hidden="true"
          >
            {ticks.map((t) => (
              <line
                key={t}
                x1="0"
                x2="100"
                y1={y(t)}
                y2={y(t)}
                className="stroke-border"
                strokeDasharray={t ? "3 3" : undefined}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {markers.map((m) => (
              <line
                key={m.i}
                x1={x(m.i)}
                x2={x(m.i)}
                y1="0"
                y2="100"
                className="stroke-primary/50"
                strokeDasharray="4 3"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path d={area} className="fill-primary/10" />
            <path
              d={line}
              fill="none"
              className="stroke-primary"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Release labels: only when few, so they never collide. */}
          {markers.length <= 5 &&
            markers.map((m) => (
              <span
                key={m.i}
                className="pointer-events-none absolute top-0 -translate-x-1/2 -translate-y-full rounded bg-card px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-primary shadow-sm ring-1 ring-foreground/10"
                style={{ left: `${x(m.i)}%` }}
              >
                {m.rels.map((r) => r.version).join(", ")}
              </span>
            ))}

          {h && hover !== null && (
            <>
              <div
                className="pointer-events-none absolute inset-y-0 w-px bg-foreground/40"
                style={{ left: `${x(hover)}%` }}
              />
              <div
                className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-card"
                style={{ left: `${x(hover)}%`, top: `${y(h.downloads)}%` }}
              />
              <div
                className="pointer-events-none absolute top-2 z-10 w-max min-w-40 rounded-lg bg-popover px-3 py-2 text-sm shadow-lg ring-1 ring-foreground/10"
                style={
                  x(hover) > 60
                    ? { right: `${100 - x(hover)}%`, marginRight: 12 }
                    : { left: `${x(hover)}%`, marginLeft: 12 }
                }
              >
                <p className="font-medium">{fmtDay(h.date, true)}</p>
                <p className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-primary" />
                  <span className="font-semibold">
                    {h.downloads.toLocaleString()}
                  </span>{" "}
                  downloads
                </p>
                <p className="text-muted-foreground">
                  {formatBytes(h.bytes)} served
                </p>
                {releasesOn(h.date).map((r) => (
                  <p key={r.project + r.version} className="text-primary">
                    Released {r.project} {r.version}
                  </p>
                ))}
              </div>
            </>
          )}
        </div>

        {/* x axis */}
        <div className="relative mt-2 h-4 font-mono text-[11px] text-muted-foreground">
          {daily.map((d, i) =>
            // Skip a tick that would crowd the "Today" label at the end.
            (i % labelEvery === 0 && n - 1 - i >= labelEvery / 2) ||
            i === n - 1 ? (
              <span
                key={d.date}
                className="absolute -translate-x-1/2 whitespace-nowrap"
                style={{ left: `${x(i)}%` }}
              >
                {i === n - 1 ? "Today" : fmtDay(d.date)}
              </span>
            ) : null,
          )}
        </div>
      </div>
    </div>
  );
}
