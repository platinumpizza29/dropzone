"use client";

import { LoaderCircle, UserRound } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  ApiError,
  getUserProfile,
  listUserProjects,
  type Project,
  type PublicProfile,
} from "@/lib/api";
import { PublicHeader } from "./header";
import { ProjectCard } from "./project-card";

const joined = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
});

export function UserProfilePage() {
  const { username } = useParams<{ username: string }>();
  const [data, setData] = useState<{
    user: PublicProfile;
    projects: Project[];
  } | null>(null);
  const [error, setError] = useState<{ notFound: boolean; message: string }>();

  useEffect(() => {
    Promise.all([getUserProfile(username), listUserProjects(username)])
      .then(([user, projects]) => setData({ user, projects }))
      .catch((e) =>
        setError({
          notFound: e instanceof ApiError && e.status === 404,
          message: e.message ?? "Couldn't load this profile.",
        }),
      );
  }, [username]);

  return (
    <>
      <PublicHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-4 py-10 sm:px-8">
        {error ? (
          <Card className="mx-auto max-w-md items-center gap-3 p-8 text-center">
            <UserRound className="size-8 text-muted-foreground" />
            <p className="font-semibold">
              {error.notFound ? "User not found" : "Couldn’t load profile"}
            </p>
            <p className="text-muted-foreground">
              {error.notFound
                ? `There’s no user called “${username}”.`
                : error.message}
            </p>
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Back to Dropzone
            </Link>
          </Card>
        ) : !data ? (
          <div className="flex justify-center py-24">
            <LoaderCircle className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <section className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar className="size-20">
                {data.user.avatar_url && (
                  <AvatarImage src={data.user.avatar_url} alt="" />
                )}
                <AvatarFallback className="text-2xl">
                  {(data.user.display_name ||
                    data.user.username)[0].toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 space-y-1">
                <h1 className="text-3xl font-bold tracking-tight">
                  {data.user.display_name || data.user.username}
                </h1>
                <p className="text-muted-foreground">
                  @{data.user.username} · Joined{" "}
                  {joined.format(new Date(data.user.created_at))}
                </p>
                {data.user.bio && (
                  <p className="max-w-2xl whitespace-pre-wrap">
                    {data.user.bio}
                  </p>
                )}
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-semibold">
                Projects{" "}
                <span className="text-muted-foreground">
                  {data.user.project_count}
                </span>
              </h2>
              {data.projects.length === 0 ? (
                <p className="rounded-xl bg-muted p-6 text-center text-muted-foreground">
                  No projects yet.
                </p>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {data.projects.map((p) => (
                    <li key={p.id}>
                      <ProjectCard project={p} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </main>
    </>
  );
}
