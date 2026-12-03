"use client";

import { LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { refresh } from "@/lib/api";

/** Header call to action: "Dashboard" when signed in, "Submit Project" otherwise. */
export function HeaderCta() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    // Runs alongside UserMenu's check; refresh() shares one in-flight request.
    refresh()
      .then((u) => setSignedIn(!!u))
      .catch(() => {});
  }, []);

  return signedIn ? (
    <Link href="/dashboard" className={buttonVariants()}>
      <LayoutDashboard /> Dashboard
    </Link>
  ) : (
    <a href="#maintainers" className={buttonVariants()}>
      Submit Project
    </a>
  );
}
