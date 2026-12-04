"use client";

import {
  ImagePlus,
  LoaderCircle,
  LogOut,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ApiError,
  changeEmail,
  changePassword,
  deleteAccount,
  deleteAvatar,
  logoutAll,
  updateProfile,
  uploadAvatar,
} from "@/lib/api";
import { cn } from "@/lib/utils";
import { ConfirmButton } from "./confirm-button";
import { useSetUser, useUser } from "./shell";

/** Pending/error/field-error/saved state for one settings form. */
function useAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [fields, setFields] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState("");

  async function run(fn: () => Promise<string | undefined>) {
    setPending(true);
    setError("");
    setFields({});
    setSaved("");
    try {
      setSaved((await fn()) ?? "");
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.fields).length)
        setFields(e.fields);
      else setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }
  return { pending, error, fields, saved, run };
}

type Action = ReturnType<typeof useAction>;

function Field({
  id,
  name,
  label,
  action,
  hint,
  rows,
  ...props
}: {
  name: string;
  label: string;
  action: Action;
  hint?: string;
  /** Renders a textarea with this many rows instead of an input. */
  rows?: number;
} & Omit<React.ComponentProps<"input">, "value" | "defaultValue"> & {
    defaultValue?: string;
  }) {
  const err = action.fields[name];
  id ??= name;
  const common = {
    id,
    name,
    "aria-invalid": !!err || undefined,
    "aria-describedby": err || hint ? `${id}-note` : undefined,
  };
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {rows ? (
        <Textarea
          rows={rows}
          {...common}
          {...(props as React.ComponentProps<"textarea">)}
        />
      ) : (
        <Input {...common} {...props} />
      )}
      {(err || hint) && (
        <p
          id={`${id}-note`}
          className={cn(
            "text-sm",
            err ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {err ? `${label} ${err}` : hint}
        </p>
      )}
    </div>
  );
}

function Status({ action }: { action: Action }) {
  if (action.error)
    return (
      <p role="alert" className="text-sm text-destructive">
        {action.error}
      </p>
    );
  if (action.saved)
    return (
      <output className="block text-sm text-muted-foreground">
        {action.saved}
      </output>
    );
  return null;
}

function Submit({ action, children }: { action: Action; children: string }) {
  return (
    <Button type="submit" disabled={action.pending} className="ml-auto">
      {action.pending && <LoaderCircle className="animate-spin" />}
      {children}
    </Button>
  );
}

const value = (form: HTMLFormElement, name: string) =>
  String(new FormData(form).get(name) ?? "");

export function Settings() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <ProfileCard />
      <EmailCard />
      <PasswordCard />
      <SessionsCard />
      <DangerCard />
    </div>
  );
}

function ProfileCard() {
  const user = useUser();
  const setUser = useSetUser();
  const save = useAction();
  const avatar = useAction();
  const name = user.display_name || user.username;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Profile</CardTitle>
        <CardDescription>
          Shown on your public page and your projects.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar className="size-16">
            {user.avatar_url && <AvatarImage src={user.avatar_url} alt="" />}
            <AvatarFallback className="text-xl">
              {name[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <label
            className={buttonVariants({
              variant: "outline",
              className:
                "cursor-pointer has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-disabled:pointer-events-none has-disabled:opacity-50",
            })}
          >
            {avatar.pending ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <ImagePlus />
            )}
            Upload avatar
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              disabled={avatar.pending}
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file)
                  avatar.run(async () => {
                    setUser(await uploadAvatar(file));
                    return "Avatar updated.";
                  });
              }}
            />
          </label>
          {user.avatar_url && (
            <Button
              variant="ghost"
              disabled={avatar.pending}
              onClick={() =>
                avatar.run(async () => {
                  setUser(await deleteAvatar());
                  return "Avatar removed.";
                })
              }
            >
              Remove
            </Button>
          )}
          <div className="basis-full">
            {avatar.fields.content_type || avatar.fields.size_bytes ? (
              <p role="alert" className="text-sm text-destructive">
                Image{" "}
                {avatar.fields.content_type ??
                  `size ${avatar.fields.size_bytes}`}
              </p>
            ) : (
              <Status action={avatar} />
            )}
          </div>
        </div>

        <form
          id="profile-form"
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            save.run(async () => {
              const username = value(f, "username").trim();
              setUser(
                await updateProfile({
                  display_name: value(f, "display_name"),
                  bio: value(f, "bio"),
                  ...(username !== user.username && { username }),
                }),
              );
              return "Profile saved.";
            });
          }}
        >
          <Field
            name="display_name"
            label="Display name"
            action={save}
            defaultValue={user.display_name ?? ""}
            maxLength={64}
          />
          <Field
            name="username"
            label="Username"
            action={save}
            defaultValue={user.username}
            required
            minLength={3}
            maxLength={32}
            autoComplete="username"
            spellCheck={false}
            hint="Changing it changes your profile URL."
          />
          <Field
            name="bio"
            label="Bio"
            action={save}
            rows={4}
            defaultValue={user.bio ?? ""}
            maxLength={1000}
          />
        </form>
      </CardContent>
      <CardFooter className="gap-3">
        <Status action={save} />
        <Button
          type="submit"
          form="profile-form"
          disabled={save.pending}
          className="ml-auto"
        >
          {save.pending && <LoaderCircle className="animate-spin" />}
          Save profile
        </Button>
      </CardFooter>
    </Card>
  );
}

const needsPassword = (
  <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
    You signed up with GitHub. Set a password below first.
  </p>
);

function EmailCard() {
  const user = useUser();
  const setUser = useSetUser();
  const action = useAction();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Email</CardTitle>
        <CardDescription>
          Currently <strong className="text-foreground">{user.email}</strong>
        </CardDescription>
      </CardHeader>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          action.run(async () => {
            setUser(await changeEmail(value(f, "email"), value(f, "password")));
            f.reset();
            return "Email updated.";
          });
        }}
      >
        <CardContent className="grid gap-4">
          {!user.has_password && needsPassword}
          <fieldset disabled={!user.has_password} className="grid gap-4">
            <Field
              name="email"
              label="New email"
              action={action}
              type="email"
              required
              autoComplete="email"
            />
            <Field
              id="email-password"
              name="password"
              label="Current password"
              action={action}
              type="password"
              required
              autoComplete="current-password"
            />
          </fieldset>
        </CardContent>
        <CardFooter className="mt-4 gap-3">
          <Status action={action} />
          <Submit action={action}>Change email</Submit>
        </CardFooter>
      </form>
    </Card>
  );
}

function PasswordCard() {
  const user = useUser();
  const setUser = useSetUser();
  const action = useAction();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          {user.has_password ? "Password" : "Set a password"}
        </CardTitle>
        <CardDescription>
          {user.has_password
            ? "Changing it signs you out on every other device."
            : "Lets you sign in with your email as well as GitHub."}
        </CardDescription>
      </CardHeader>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          action.run(async () => {
            await changePassword(
              value(f, "current_password"),
              value(f, "new_password"),
            );
            setUser({ ...user, has_password: true });
            f.reset();
            return "Password saved.";
          });
        }}
      >
        <CardContent className="grid gap-4">
          {user.has_password && (
            <Field
              name="current_password"
              label="Current password"
              action={action}
              type="password"
              required
              autoComplete="current-password"
            />
          )}
          <Field
            name="new_password"
            label="New password"
            action={action}
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            hint="At least 8 characters."
          />
        </CardContent>
        <CardFooter className="mt-4 gap-3">
          <Status action={action} />
          <Submit action={action}>
            {user.has_password ? "Change password" : "Set password"}
          </Submit>
        </CardFooter>
      </form>
    </Card>
  );
}

function SessionsCard() {
  const router = useRouter();
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Sessions</CardTitle>
        <CardDescription>
          Signed in somewhere you don’t recognise? Sign out everywhere,
          including here.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <ConfirmButton
          render={<Button variant="outline" className="ml-auto" />}
          title="Sign out everywhere?"
          description="Every device signed in to this account, including this one, is signed out."
          action="Sign out everywhere"
          onConfirm={async () => {
            await logoutAll();
            router.replace("/login");
          }}
        >
          <LogOut /> Sign out everywhere
        </ConfirmButton>
      </CardFooter>
    </Card>
  );
}

function DangerCard() {
  const user = useUser();
  const router = useRouter();
  const action = useAction();

  return (
    <Card className="ring-destructive/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg text-destructive">
          <TriangleAlert className="size-5" /> Delete account
        </CardTitle>
        <CardDescription>
          Permanently deletes your account, every project, release and uploaded
          file. Download links stop working. This can’t be undone.
        </CardDescription>
      </CardHeader>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = e.currentTarget;
          if (value(f, "confirm") !== user.username) return;
          action.run(async () => {
            await deleteAccount(value(f, "password"));
            router.replace("/");
            return undefined;
          });
        }}
      >
        <CardContent className="grid gap-4">
          {!user.has_password && needsPassword}
          <fieldset disabled={!user.has_password} className="grid gap-4">
            <Field
              name="confirm"
              label={`Type ${user.username} to confirm`}
              action={action}
              required
              pattern={user.username}
              autoComplete="off"
              spellCheck={false}
              className="font-mono"
            />
            <Field
              id="delete-password"
              name="password"
              label="Password"
              action={action}
              type="password"
              required
              autoComplete="current-password"
            />
          </fieldset>
        </CardContent>
        <CardFooter className="mt-4 gap-3">
          <Status action={action} />
          <Button
            type="submit"
            variant="destructive"
            disabled={action.pending || !user.has_password}
            className="ml-auto"
          >
            {action.pending ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <Trash2 />
            )}
            Delete account
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
