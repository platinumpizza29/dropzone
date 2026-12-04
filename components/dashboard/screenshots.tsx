"use client";

import { ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  deleteProjectImage,
  type ProjectImage,
  uploadProjectImage,
} from "@/lib/api";
import { ConfirmButton } from "./confirm-button";

/** Owner-only screenshot manager. The server enforces type, size and count limits. */
export function Screenshots({
  slug,
  images,
  onChange,
}: {
  slug: string;
  images: ProjectImage[];
  onChange: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    try {
      for (const f of files) await uploadProjectImage(slug, f);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setUploading(false);
      onChange();
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2.5 text-lg">
          Screenshots <Badge variant="secondary">{images.length}</Badge>
        </CardTitle>
        <CardDescription>
          Shown on the public listing. PNG, JPEG, WebP or GIF.
        </CardDescription>
        <CardAction>
          <label
            className={buttonVariants({
              variant: "outline",
              className:
                "cursor-pointer has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-disabled:pointer-events-none has-disabled:opacity-50",
            })}
          >
            {uploading ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <ImagePlus />
            )}
            Add
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              multiple
              disabled={uploading}
              className="sr-only"
              onChange={(e) => {
                onFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {images.length === 0 ? (
          <p className="rounded-xl bg-muted p-6 text-center text-muted-foreground">
            No screenshots yet.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((img, i) => (
              <li
                key={img.id}
                className="group relative overflow-hidden rounded-lg bg-muted ring-1 ring-foreground/10"
              >
                {/* biome-ignore lint/performance/noImgElement: R2-hosted user uploads, no next/image loader configured */}
                <img
                  src={img.url}
                  alt={`Screenshot ${i + 1}`}
                  className="aspect-video w-full object-cover"
                />
                <ConfirmButton
                  render={
                    <Button
                      variant="secondary"
                      size="icon-sm"
                      aria-label={`Delete screenshot ${i + 1}`}
                      className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                    />
                  }
                  title="Delete this screenshot?"
                  description="It’s removed from the public listing and storage."
                  action="Delete"
                  onConfirm={() =>
                    deleteProjectImage(slug, img.id).then(onChange)
                  }
                >
                  <Trash2 />
                </ConfirmButton>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
