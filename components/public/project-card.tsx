import { FolderGit2 } from "lucide-react";
import Link from "next/link";
import { ago } from "@/components/dashboard/data";
import { Badge } from "@/components/ui/badge";
import type { Project } from "@/lib/api";
import { categoryLabel } from "@/lib/categories";

export function ProjectCard({ project: p }: { project: Project }) {
  return (
    <Link
      href={`/projects/${p.slug}`}
      className="flex h-full flex-col gap-3 rounded-xl bg-card p-5 ring-1 ring-foreground/10 transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <FolderGit2 className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold">{p.name}</span>
          <span className="block truncate text-sm text-muted-foreground">
            @{p.owner_username}
          </span>
        </span>
      </div>
      <p className="line-clamp-2 flex-1 text-sm text-muted-foreground">
        {p.summary || "No summary."}
      </p>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {p.category && (
          <Badge variant="secondary">{categoryLabel(p.category)}</Badge>
        )}
        {p.license && <Badge variant="outline">{p.license}</Badge>}
        <span className="ml-auto">Updated {ago(p.updated_at)}</span>
      </div>
    </Link>
  );
}
