"use client";

import type { DialogController } from "@ui-sdk/react/dialog";
import { Check, FileArchive, LoaderCircle, Upload, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ApiError,
  createRelease,
  type Release,
  uploadReleaseFile,
} from "@/lib/api";
import { formatBytes } from "./data";

type FileUpload = {
  file: File;
  status: "pending" | "uploading" | "done" | "error";
  progress: number;
  error?: string;
};

export function DeployReleaseDialog({
  slug,
  controller,
  onDeployed,
}: {
  slug: string;
  controller: DialogController;
  onDeployed: () => void;
}) {
  return (
    <Dialog controller={controller}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Deploy Release</DialogTitle>
          <DialogDescription>
            Publish a new version and upload its files.
          </DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so every open starts with an empty form. */}
        <DeployForm
          slug={slug}
          onDone={() => {
            onDeployed();
            controller.close();
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

function DeployForm({ slug, onDone }: { slug: string; onDone: () => void }) {
  // Set once the release exists, so a retry only re-uploads failed files.
  const [release, setRelease] = useState<Release | null>(null);
  const [uploads, setUploads] = useState<FileUpload[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});

  const update = (file: File, patch: Partial<FileUpload>) =>
    setUploads((us) =>
      us.map((u) => (u.file === file ? { ...u, ...patch } : u)),
    );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setPending(true);
    setError("");
    setFields({});

    let rel = release;
    if (!rel) {
      try {
        rel = await createRelease(slug, {
          version: String(f.get("version")).trim(),
          title: String(f.get("title") ?? ""),
          notes: String(f.get("notes") ?? ""),
        });
        setRelease(rel);
      } catch (err) {
        if (err instanceof ApiError) {
          setError(err.message);
          setFields(err.fields);
        } else setError("Something went wrong. Please try again.");
        setPending(false);
        return;
      }
    }

    let failed = 0;
    for (const u of uploads) {
      if (u.status === "done") continue;
      update(u.file, { status: "uploading", progress: 0, error: undefined });
      try {
        await uploadReleaseFile(slug, rel.version, u.file, (progress) =>
          update(u.file, { progress }),
        );
        update(u.file, { status: "done", progress: 1 });
      } catch (err) {
        failed++;
        update(u.file, {
          status: "error",
          error: err instanceof Error ? err.message : "Upload failed",
        });
      }
    }
    setPending(false);
    if (failed)
      setError(
        `Release ${rel.version} was created, but ${failed} file${failed > 1 ? "s" : ""} failed to upload.`,
      );
    else onDone();
  }

  function addFiles(list: FileList | null) {
    const names = new Set(uploads.map((u) => u.file.name));
    const added = [...(list ?? [])].filter((f) => !names.has(f.name));
    setUploads((us) => [
      ...us,
      ...added.map((file) => ({
        file,
        status: "pending" as const,
        progress: 0,
      })),
    ]);
  }

  const fieldError = (name: string, label: string) =>
    fields[name] && (
      <p className="text-sm text-destructive">
        {label} {fields[name]}
      </p>
    );

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <fieldset disabled={!!release || pending} className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="version">Version</Label>
          <Input
            id="version"
            name="version"
            required
            maxLength={64}
            pattern="[A-Za-z0-9][A-Za-z0-9._+\-]{0,63}"
            title="Letters, numbers, . _ + or -, starting with a letter or number"
            placeholder="v1.0.0"
            className="font-mono"
            aria-invalid={!!fields.version || undefined}
          />
          {fieldError("version", "Version")}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            name="title"
            maxLength={200}
            placeholder="Optional, e.g. “Faster startup”"
          />
          {fieldError("title", "Title")}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="notes">Release notes</Label>
          <Textarea
            id="notes"
            name="notes"
            rows={3}
            placeholder="Optional. What changed?"
          />
          {fieldError("notes", "Notes")}
        </div>
      </fieldset>

      <div className="grid gap-2">
        <Label htmlFor="files">Files</Label>
        <label
          htmlFor="files"
          className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground transition-colors hover:border-ring hover:bg-muted has-disabled:pointer-events-none has-disabled:opacity-50"
        >
          <Upload className="size-5" />
          Choose binaries, archives or installers
          <input
            id="files"
            type="file"
            multiple
            disabled={pending}
            className="sr-only"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        {uploads.length > 0 && (
          <ul className="divide-y rounded-lg border text-sm">
            {uploads.map((u) => (
              <li key={u.file.name} className="space-y-1.5 px-3 py-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <FileArchive className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate font-mono">{u.file.name}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
                    {formatBytes(u.file.size)}
                    {u.status === "done" && (
                      <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {u.status === "uploading" && (
                      <span className="w-9 text-right">
                        {Math.round(u.progress * 100)}%
                      </span>
                    )}
                    {u.status !== "done" && u.status !== "uploading" && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Remove ${u.file.name}`}
                        disabled={pending}
                        onClick={() =>
                          setUploads((us) => us.filter((x) => x !== u))
                        }
                      >
                        <X />
                      </Button>
                    )}
                  </span>
                </div>
                {u.status === "uploading" && (
                  <div className="h-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-primary transition-[width]"
                      style={{ width: `${u.progress * 100}%` }}
                    />
                  </div>
                )}
                {u.error && <p className="text-destructive">{u.error}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <DialogFooter>
        {release ? (
          // The release exists now; closing keeps it, so refresh the page data.
          <Button type="button" variant="outline" onClick={onDone}>
            Close
          </Button>
        ) : (
          <DialogClose render={<Button type="button" variant="outline" />}>
            Cancel
          </DialogClose>
        )}
        <Button type="submit" disabled={pending}>
          {pending && <LoaderCircle className="animate-spin" />}
          {release ? "Retry failed uploads" : "Deploy release"}
        </Button>
      </DialogFooter>
    </form>
  );
}
