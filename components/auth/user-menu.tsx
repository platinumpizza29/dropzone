"use client";

import { ChevronDown, LayoutDashboard, LogOut, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout, refresh, type User } from "@/lib/api";

/** Pass `user` when the page already tracks the session (the dashboard) so edits show up here. */
export function UserMenu({ user: known }: { user?: User | null }) {
  const router = useRouter();
  // undefined = still checking, null = signed out
  const [fetched, setUser] = useState<User | null | undefined>(undefined);
  const user = known ?? fetched;

  useEffect(() => {
    if (known !== undefined) return;
    refresh()
      .then(setUser)
      .catch(() => setUser(null));
  }, [known]);

  if (user === undefined) return <div className="size-8" aria-hidden />;

  if (!user)
    return (
      <a
        href="/login"
        className={buttonVariants({
          variant: "ghost",
          className: "hidden sm:inline-flex",
        })}
      >
        Sign In
      </a>
    );

  const name = user.display_name || user.username;
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="flex items-center gap-1 rounded-full p-0.5 pr-1.5 outline-none transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Avatar>
          {user.avatar_url && <AvatarImage src={user.avatar_url} alt="" />}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <ChevronDown className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="px-1.5 py-1.5">
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => router.push("/dashboard")}>
          <LayoutDashboard />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => router.push("/dashboard/settings")}>
          <Settings />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onSelect={() =>
            logout().finally(() => {
              setUser(null);
              router.push("/");
            })
          }
        >
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
