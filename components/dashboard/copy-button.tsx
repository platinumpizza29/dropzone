"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Icon-only by default; pass `children` for a labelled button ("Copy Markdown"). */
export function CopyButton({
  value,
  label,
  children,
}: {
  value: string;
  label: string;
  children?: React.ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant={children ? "outline" : "ghost"}
      size={children ? "sm" : "icon-xs"}
      aria-label={copied ? "Copied" : label}
      title={label}
      onClick={() =>
        navigator.clipboard.writeText(value).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        })
      }
    >
      {copied ? (
        <Check className="text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Copy />
      )}
      {children && (copied ? "Copied" : children)}
    </Button>
  );
}
