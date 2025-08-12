## Nuxt 3 full‑stack debugging (Cursor/VS Code)

Learn to pause and inspect variables anywhere in a Nuxt app, both on the server and in the browser, using the IDE debugger and `debugger` statements.

### What this repo gives you
- Minimal Nuxt 3 app wired for full‑stack debugging
- Server debugger: Node inspector on port 9229
- Client debugger: Chrome (pwa‑chrome) with source maps for `.vue`
- One‑click compound config: starts server and browser together

### High‑level flow (how everything connects)
```mermaid
flowchart LR
  A[Start Compound Debug] --> B[Node Debug: launch yarn dev:inspect]
  B --> C[Nuxt dev server\nNode inspector :9229]
  A --> D[Chrome Debug: open http://localhost:3000]
  D --> E[Vite client with source maps]
  E -->|breakpoints| D
  C -->|API / SSR code| B
  click C href "https://nuxt.com/docs/guide/concepts/server-engine" _blank
```

### Request flow when you click the server button
```mermaid
sequenceDiagram
  participant U as UI (pages/index.vue)
  participant CH as Chrome Debugger
  participant S as Server (server/api/debug.get.ts)
  participant ND as Node Debugger

  U->>S: useFetch('/api/debug')
  activate S
  S->>ND: hits `debugger` and pauses
  Note over ND: Inspect event/request/locals/stack
  ND-->>S: resume
  S-->>U: JSON response
  CH-->>U: render result, client breakpoints also bind via sourcemaps
```

---

## Quick start

1) Install deps
```bash
yarn install
```

2) Start in inspect mode from terminal (optional if you use the compound config)
```bash
yarn dev:inspect
```

3) In Cursor/VS Code, run the compound debug config
- Open Run and Debug panel → select "Nuxt full-stack debug" → Start
- This launches the server under Node inspector and Chrome at `http://localhost:3000`

---

## IDE debug configurations

`.vscode/launch.json` (key parts):

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Nuxt dev (server inspect)",
      "runtimeExecutable": "yarn",
      "runtimeArgs": ["dev:inspect"],
      "cwd": "${workspaceFolder}",
      "skipFiles": ["<node_internals>/**", "**/node_modules/**"],
      "console": "integratedTerminal",
      "restart": true,
      "autoAttachChildProcesses": true,
      "env": { "NODE_OPTIONS": "--inspect=9229" }
    },
    {
      "type": "pwa-chrome",
      "request": "launch",
      "name": "Chrome: http://localhost:3000",
      "url": "http://localhost:3000",
      "webRoot": "${workspaceFolder}",
      "sourceMaps": true
    },
    {
      "type": "node",
      "request": "attach",
      "name": "Attach to Node 9229",
      "port": 9229,
      "restart": true,
      "skipFiles": ["<node_internals>/**", "**/node_modules/**"]
    }
  ],
  "compounds": [
    {
      "name": "Nuxt full-stack debug",
      "configurations": [
        "Nuxt dev (server inspect)",
        "Chrome: http://localhost:3000"
      ]
    }
  ]
}
```

`package.json` script that enables Node inspector:

```json
{
  "scripts": {
    "dev:inspect": "node --inspect=9229 node_modules/.bin/nuxt dev"
  }
}
```

Port 9229 is the standard Node inspector port. Change it if needed and keep the attach config in sync.

---

### How the debuggers attach to your IDE

- **Server-side (Node / Nitro)**
  - We start Nuxt with Node's inspector enabled via the `dev:inspect` script (`node --inspect=9229 ...`). This exposes the inspector on port 9229.
  - The IDE's Node debug config of type `node` with `request: "launch"` runs that script and attaches automatically. With `autoAttachChildProcesses: true`, the IDE follows Vite/Nitro child processes so your breakpoints bind reliably in `server/*` and `server/api/*`.
  - Alternative: start the server in a terminal (`yarn dev:inspect`) and use the `Attach to Node 9229` config to connect without re-launching.

- **Client-side (Browser / Vite)**
  - The Chrome config of type `pwa-chrome` launches Chrome pointed at `http://localhost:3000` and uses source maps to map runtime JS back to your `.vue` files.
  - Set breakpoints directly in `.vue` files; they bind once the route/component is loaded. A `debugger` statement also pauses the IDE debugger immediately.
  - Optional (attach to an already-open Chrome): start Chrome with `--remote-debugging-port=9222` and use this config:

```json
{
  "type": "pwa-chrome",
  "request": "attach",
  "name": "Attach to Chrome 9222",
  "port": 9222,
  "webRoot": "${workspaceFolder}",
  "sourceMaps": true
}
```

Tips:
- Use `--inspect-brk` instead of `--inspect` if you need to pause on the first line of server startup code.
- If your breakpoints show as grey/unbound in the client, confirm `webRoot` is the workspace root and that you're in dev (Vite source maps on by default).
- If port 9229 or 9222 are occupied, pick another port and update the matching config.

---

## Where to put breakpoints and `debugger`

- Client example (`pages/index.vue`):

```vue
<script setup lang="ts">
import { onMounted, ref } from 'vue'

const count = ref(0)

onMounted(() => {
  debugger // Pauses on page mount
})

function incrementWithBreakpoint() {
  debugger // Pauses on click
}
</script>
```

- Server example (`server/api/debug.get.ts`):

```ts
import { getMethod, getQuery, getRequestURL } from 'h3'

export default defineEventHandler((event) => {
  const requestInfo = {
    method: getMethod(event),
    path: getRequestURL(event).pathname,
    query: getQuery(event),
  }

  debugger // Pauses on request

  return { ok: true, requestInfo }
})
```

When paused, inspect locals, call stack, and watch expressions directly in the IDE.

---

## Adapting to any Nuxt/Node project

- Start your dev server with an inspector: `node --inspect[=-port] ...` or `NODE_OPTIONS=--inspect ...`
- Add a Node debug config to launch or attach to that port
- Add a Chrome/Edge debug config with `url` and `webRoot: ${workspaceFolder}`
- Use a compound config to start both in one click
- Keep source maps enabled in dev (default with Vite/Nuxt)

---

## Troubleshooting

- Unbound (grey) client breakpoints
  - Ensure the app is running at the URL in the config
  - Verify `webRoot` points to the repo root and source maps are on (default)
  - Open the same file path in the IDE as on disk (no symlink path mismatches)

- Cannot attach to server
  - Check the terminal shows "Debugger listening on ws://127.0.0.1:9229"
  - If port is in use, pick another (e.g. 9230) in both script and attach config
  - Use `--inspect-brk` to pause on the first line if you need to catch early code

- Requests don’t hit the server breakpoint
  - Confirm the route path matches your request (e.g. `/api/debug`)
  - Make a fresh request (SSR caches can hide changes in some setups)

---

## File map (what to read)

- App shell: `app.vue`
- Client demo: `pages/index.vue`
- Server route: `server/api/debug.get.ts`
- Debug configs: `.vscode/launch.json`
- Scripts: `package.json`

# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
