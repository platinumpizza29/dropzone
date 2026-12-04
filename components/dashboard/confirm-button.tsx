"use client";

import { createAlertDialogController } from "@ui-sdk/react/alert-dialog";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

/** A trigger that asks before running a destructive `onConfirm`; stays open with the error if it fails. */
export function ConfirmButton({
  render,
  children,
  title,
  description,
  action,
  onConfirm,
}: {
  /** The trigger element, e.g. <Button variant="ghost" size="icon" aria-label="…" />. */
  render: React.ComponentProps<typeof AlertDialogTrigger>["render"];
  children: React.ReactNode;
  title: string;
  description: React.ReactNode;
  action: string;
  onConfirm: () => Promise<unknown>;
}) {
  const [controller] = useState(() => createAlertDialogController());
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    setPending(true);
    setError("");
    try {
      await onConfirm();
      controller.close();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AlertDialog controller={controller}>
      <AlertDialogTrigger render={render}>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={pending}
            onClick={run}
          >
            {pending && <LoaderCircle className="animate-spin" />}
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
