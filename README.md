# dropzone

Web frontend for Dropzone: a landing page, auth, and a maintainer dashboard for
hosting projects, releases, GitHub release imports and download analytics.

Talks to the [dropzone-server](https://github.com/platinumpizza29/dropzone-server) API.

## Development

```bash
bun install
bun dev          # http://localhost:3000
```

The app calls `/api/v1/*` on its own origin and Next.js forwards those requests
to the API. Set `API_ORIGIN` (server-side, e.g. in `.env.local` or on Vercel) if
the API isn't at `http://localhost:8080`.

- `bun run build` / `bun start`: production build / serve
- `bun run lint`: Biome checks
