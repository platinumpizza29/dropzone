// Client for dropzone-server. The refresh token lives in the server's httpOnly
// `dz_refresh` cookie; the short-lived access token is kept in memory only.

// Same-origin: next.config.ts forwards /api/v1/* to the API server (API_ORIGIN),
// so the login cookie is first-party and works in every browser.
const API = "/api/v1";

export type User = {
  id: string;
  email: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  has_password: boolean;
  created_at: string;
};

export type PublicProfile = {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  created_at: string;
  project_count: number;
};

export type ProjectImage = {
  id: string;
  url: string;
  content_type: string;
  size_bytes: number;
  created_at: string;
};

export type Project = {
  id: string;
  owner_username: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  repo_url: string;
  license: string;
  category: string;
  created_at: string;
  updated_at: string;
  /** Only on single-project reads (getProject). */
  images?: ProjectImage[];
};

export type Pipeline = {
  enabled: boolean;
  tag_pattern: string;
  include_prereleases: boolean;
  webhook_secret: string;
  webhook_url: string;
  updated_at: string;
};

export type PipelineEvent = {
  id: string;
  source: "webhook" | "manual";
  event: string;
  tag: string;
  status: "running" | "success" | "skipped" | "failed";
  message: string;
  created_at: string;
  finished_at: string | null;
};

export type PipelineState = {
  pipeline: Pipeline;
  github_repo: string;
  storage_ready: boolean;
  events: PipelineEvent[];
  max_file_bytes: number;
};

export type Count = { key: string; count: number };

export type Analytics = {
  days: number;
  from: string;
  to: string;
  downloads: number;
  previous_downloads: number;
  unique_ips: number;
  bytes: number;
  daily: { date: string; downloads: number; bytes: number }[];
  platforms: Count[] | null;
  clients: Count[] | null;
  countries: Count[] | null;
  referrers: Count[] | null;
  projects:
    | { slug: string; name: string; downloads: number; bytes: number }[]
    | null;
  releases: { project: string; version: string; created_at: string }[] | null;
};

export type ReleaseFile = {
  id: string;
  filename: string;
  download_url: string;
  content_type: string;
  size_bytes: number;
  download_count: number;
  created_at: string;
};

export type Release = {
  id: string;
  version: string;
  title: string;
  created_at: string;
  notes: string;
  files: ReleaseFile[];
};

type AuthResult = { user: User; tokens: { access_token: string } };

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

let accessToken: string | null = null;

async function request<T>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      credentials: "include",
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "network", "Can't reach the Dropzone server.");
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const e = data?.error;
    throw new ApiError(
      res.status,
      e?.code ?? "unknown",
      e?.message ?? `Request failed (${res.status})`,
      e?.fields,
    );
  }
  return data as T;
}

const post = <T>(path: string, body?: unknown) =>
  request<T>("POST", path, body);

function signedIn(res: AuthResult) {
  accessToken = res.tokens.access_token;
  return res.user;
}

export const login = async (email: string, password: string) =>
  signedIn(await post<AuthResult>("/auth/login", { email, password }));

export const register = async (input: {
  email: string;
  username: string;
  password: string;
  display_name: string;
}) => signedIn(await post<AuthResult>("/auth/register", input));

let refreshing: Promise<User | null> | null = null;

/** Restores the session from the refresh cookie; null when signed out. */
export function refresh(): Promise<User | null> {
  // The server rotates the refresh token on every call, and a losing concurrent
  // call clears the cookie (signing the user out), so share one in-flight request.
  refreshing ??= post<AuthResult>("/auth/refresh")
    .then(signedIn)
    .catch((e) => {
      if (e instanceof ApiError && e.status === 401) return null;
      throw e;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

export async function logout() {
  await post<void>("/auth/logout");
  accessToken = null;
}

/** A request that needs the signed-in user: refreshes the access token once on 401. */
async function authed<T>(
  method: "GET" | "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
) {
  if (!accessToken) await refresh();
  try {
    return await request<T>(method, path, body, accessToken ?? undefined);
  } catch (e) {
    if (!(e instanceof ApiError && e.status === 401)) throw e;
    if (!(await refresh())) throw e;
    return request<T>(method, path, body, accessToken ?? undefined);
  }
}

export const createRelease = async (
  slug: string,
  input: { version: string; title: string; notes: string },
) =>
  (
    await authed<{ release: Release }>(
      "POST",
      `/projects/${encodeURIComponent(slug)}/releases`,
      input,
    )
  ).release;

/**
 * Uploads one file: get a presigned R2 URL from `${base}/upload-url`, PUT the
 * bytes there, then confirm with POST `base` (which checks the object landed).
 */
async function upload<T>(
  base: string,
  file: File,
  onProgress: (fraction: number) => void = () => {},
) {
  const target = await authed<{
    key: string;
    upload_url: string;
    headers: Record<string, string>;
  }>("POST", `${base}/upload-url`, {
    filename: file.name,
    content_type: file.type || "application/octet-stream",
    size_bytes: file.size,
  });

  // XHR rather than fetch: fetch has no upload progress events.
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", target.upload_url);
    for (const [k, v] of Object.entries(target.headers))
      xhr.setRequestHeader(k, v);
    xhr.upload.onprogress = (e) =>
      e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () =>
      xhr.status < 300
        ? resolve()
        : reject(
            new ApiError(
              xhr.status,
              "upload_failed",
              "Storage rejected the upload.",
            ),
          );
    xhr.onerror = () =>
      reject(
        new ApiError(
          0,
          "upload_failed",
          "Couldn't reach file storage. Check the R2 bucket's CORS settings.",
        ),
      );
    xhr.send(file);
  });

  return authed<T>("POST", base, { key: target.key });
}

const releasePath = (slug: string, version: string) =>
  `/projects/${encodeURIComponent(slug)}/releases/${encodeURIComponent(version)}`;

export const uploadReleaseFile = async (
  slug: string,
  version: string,
  file: File,
  onProgress: (fraction: number) => void,
) =>
  (
    await upload<{ file: ReleaseFile }>(
      `${releasePath(slug, version)}/files`,
      file,
      onProgress,
    )
  ).file;

/** Deletes a release and all its files. */
export const deleteRelease = (slug: string, version: string) =>
  authed<void>("DELETE", releasePath(slug, version));

export const deleteReleaseFile = (
  slug: string,
  version: string,
  fileID: string,
) =>
  authed<void>(
    "DELETE",
    `${releasePath(slug, version)}/files/${encodeURIComponent(fileID)}`,
  );

const imagesPath = (slug: string) =>
  `/projects/${encodeURIComponent(slug)}/images`;

export const uploadProjectImage = async (slug: string, file: File) =>
  (await upload<{ image: ProjectImage }>(imagesPath(slug), file)).image;

export const deleteProjectImage = (slug: string, imageID: string) =>
  authed<void>("DELETE", `${imagesPath(slug)}/${encodeURIComponent(imageID)}`);

// --- Account -----------------------------------------------------------------

export const updateProfile = async (
  patch: Partial<{ username: string; display_name: string; bio: string }>,
) => (await authed<{ user: User }>("PATCH", "/account", patch)).user;

/** `current` is ignored for accounts without a password (GitHub-only). Signs out other sessions. */
export const changePassword = (current: string, next: string) =>
  authed<void>("POST", "/account/password", {
    current_password: current,
    new_password: next,
  });

export const changeEmail = async (email: string, password: string) =>
  (await authed<{ user: User }>("POST", "/account/email", { email, password }))
    .user;

export const uploadAvatar = async (file: File) =>
  (await upload<{ user: User }>("/account/avatar", file)).user;

export const deleteAvatar = async () =>
  (await authed<{ user: User }>("DELETE", "/account/avatar")).user;

/** Signs out every session, this one included. */
export async function logoutAll() {
  await authed<void>("POST", "/auth/logout-all");
  accessToken = null;
}

/** Permanently deletes the account, its projects and files. */
export async function deleteAccount(password: string) {
  await authed<void>("DELETE", "/account", { password });
  accessToken = null;
}

/** Permanently deletes the project, its releases and their stored files. */
export const deleteProject = (slug: string) =>
  authed<void>("DELETE", `/projects/${encodeURIComponent(slug)}`);

type ProjectFields = {
  name: string;
  summary: string;
  description: string;
  repo_url: string;
  license: string;
  category: string;
};

export const updateProject = async (
  slug: string,
  patch: Partial<ProjectFields>,
) =>
  (
    await authed<{ project: Project }>(
      "PATCH",
      `/projects/${encodeURIComponent(slug)}`,
      patch,
    )
  ).project;

const pipelinePath = (slug: string) =>
  `/projects/${encodeURIComponent(slug)}/pipeline`;

export const getPipeline = (slug: string) =>
  authed<PipelineState>("GET", pipelinePath(slug));

export const updatePipeline = (
  slug: string,
  patch: Partial<
    Pick<Pipeline, "enabled" | "tag_pattern" | "include_prereleases">
  >,
) => authed<PipelineState>("PATCH", pipelinePath(slug), patch);

export const rotateWebhookSecret = (slug: string) =>
  authed<PipelineState>("POST", `${pipelinePath(slug)}/rotate-secret`);

/** Imports a GitHub release now ("" = latest). Runs in the background. */
export const syncFromGitHub = (slug: string, tag: string) =>
  authed<{ event_id: string; tag: string }>(
    "POST",
    `${pipelinePath(slug)}/sync`,
    { tag },
  );

export const getAnalytics = async (days: number, project?: string) => {
  const q = new URLSearchParams({ days: String(days) });
  if (project) q.set("project", project);
  return (
    await authed<{ analytics: Analytics }>("GET", `/account/analytics?${q}`)
  ).analytics;
};

export const createProject = async (input: ProjectFields & { slug: string }) =>
  (await authed<{ project: Project }>("POST", "/projects", input)).project;

export const listUserProjects = async (username: string) =>
  (
    await request<{ projects: Project[] }>(
      "GET",
      `/users/${encodeURIComponent(username)}/projects?limit=100`,
    )
  ).projects;

export const getProject = async (slug: string) =>
  (
    await request<{ project: Project }>(
      "GET",
      `/projects/${encodeURIComponent(slug)}`,
    )
  ).project;

export const listReleases = async (slug: string) =>
  (
    await request<{ releases: Release[] }>(
      "GET",
      `/projects/${encodeURIComponent(slug)}/releases`,
    )
  ).releases;

export const searchProjects = async (q: string, limit: number, offset = 0) =>
  (
    await request<{ projects: Project[] }>(
      "GET",
      `/projects?${new URLSearchParams({ q, limit: String(limit), offset: String(offset) })}`,
    )
  ).projects;

export const getUserProfile = async (username: string) =>
  (
    await request<{ user: PublicProfile }>(
      "GET",
      `/users/${encodeURIComponent(username)}`,
    )
  ).user;

export const githubLoginUrl = (redirect = "/") =>
  `${API}/auth/github?redirect=${encodeURIComponent(redirect)}`;

/** Same rule as the server: only same-site paths like "/dashboard". */
export const safeRedirect = (p: string | null) =>
  p?.startsWith("/") && !p.startsWith("//") && !p.startsWith("/\\") ? p : "/";
