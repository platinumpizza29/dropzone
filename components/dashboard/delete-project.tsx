"use client";

import { LoaderCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteProject } from "@/lib/api";

export function DeleteProjectButton({
  slug,
  name,
  releases,
  files,
}: {
  slug: string;
  name: string;
  releases: number;
  files: number;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <Trash2 /> Delete
      </AlertDialogTrigger>
      <AlertDialogContent className="sm:max-w-md!">
        {/* Mounted only while open, so the confirmation starts empty each time. */}
        <ConfirmDelete
          slug={slug}
          name={name}
          releases={releases}
          files={files}
        />
      </AlertDialogContent>
    </AlertDialog>
  );
}

function ConfirmDelete({
  slug,
  name,
  releases,
  files,
}: {
  slug: string;
  name: string;
  releases: number;
  files: number;
}) {
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const confirmed = typed.trim() === slug;

  async function onDelete() {
    setPending(true);
    setError("");
    try {
      await deleteProject(slug);
      router.replace("/dashboard/projects");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't delete the project.");
      setPending(false);
    }
  }

  return (
    <>
      <AlertDialogHeader>
        <AlertDialogMedia className="bg-destructive/10 text-destructive">
          <Trash2 />
        </AlertDialogMedia>
        <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
        <AlertDialogDescription>
          This permanently deletes the project
          {releases > 0 &&
            `, its ${releases} release${releases === 1 ? "" : "s"}`}
          {files > 0 && ` and ${files} uploaded file${files === 1 ? "" : "s"}`}.
          Download links stop working. This can’t be undone.
        </AlertDialogDescription>
      </AlertDialogHeader>

      <form
        className="grid gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (confirmed && !pending) onDelete();
        }}
      >
        <Label htmlFor="confirm-slug" className="block leading-normal">
          Type <code className="font-semibold">{slug}</code> to confirm
        </Label>
        <Input
          id="confirm-slug"
          autoComplete="off"
          spellCheck={false}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          className="font-mono"
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </form>

      <AlertDialogFooter>
        <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
        <AlertDialogAction
          variant="destructive"
          disabled={!confirmed || pending}
          onClick={onDelete}
        >
          {pending && <LoaderCircle className="animate-spin" />}
          Delete project
        </AlertDialogAction>
      </AlertDialogFooter>
    </>
  );
}
