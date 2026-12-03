# dropzone

Web frontend for Dropzone: a landing page, auth, and a maintainer dashboard for
hosting projects, releases, GitHub release imports and download analytics.

Talks to the [dropzone-server](https://github.com/platinumpizza29/dropzone-server) API.

## Development

```bash
bun install
bun dev          # http://localhost:3000
```

Set `NEXT_PUBLIC_API_URL` if the API isn't at `http://localhost:8080`.

- `bun run build` / `bun start`: production build / serve
- `bun run lint`: Biome checks
