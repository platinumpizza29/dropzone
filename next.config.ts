import type { NextConfig } from "next";

// The browser calls /api/v1/* on this site and Next forwards it to the API
// server. Keeping the API same-origin makes the login cookie first-party, so
// browsers that block cross-site cookies (Safari, Brave, Incognito) still work.
const apiOrigin = (process.env.API_ORIGIN ?? "http://localhost:8080").replace(
  /\/+$/,
  "",
);

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/api/v1/:path*", destination: `${apiOrigin}/api/v1/:path*` },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
