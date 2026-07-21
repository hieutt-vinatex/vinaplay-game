# AGENTS.md — VINAPLAY

Shared instruction file for all AI coding agents working in this repository.
Tool-specific files (`CLAUDE.md`, `GEMINI.md`) import this file and must not duplicate it.

## Project overview

VinaPlay is a single-page Vietnamese word-game hub (`metadata.json`: "Nền tảng trò chơi từ vựng
tiếng Việt và mini game giải trí đa người chơi"). One game is playable: **Nối Từ Ghép Việt**
(syllable-chain puzzle). The other games in the catalogue are placeholder cards ("Sắp có").
The UI language is Vietnamese; code, comments and these docs are in English or mixed.

## Technology stack

React 19 + TypeScript, Vite 6, Tailwind CSS v4 (via `@tailwindcss/vite`), `motion` for animation,
`lucide-react` for icons, Express 4 server (`server.ts`) with `@google/genai`, bundled by esbuild.
Read `package.json` for exact versions — do not restate them elsewhere.

## Sources of truth

- `package.json` — scripts and dependencies.
- `src/types.ts` — shared domain types (`Game`, `Room`, `LeaderboardEntry`, `WordMatch`, `DailyQuest`, `CategoryType`).
- `src/App.tsx` — all cross-page state and the seed data constants.
- `server.ts` — HTTP routes and Gemini prompt/schema.
- `.env.example` — the only environment variable names to rely on.

## Repository structure

```
index.html          Vite entry, mounts #root, loads /src/main.tsx
server.ts           Express server: API routes + Vite middleware (dev) / static dist (prod)
src/main.tsx        React root (StrictMode)
src/App.tsx         Root component: navigation, user state, seed data, global modals
src/types.ts        Shared interfaces/types
src/index.css       Only `@import "tailwindcss";`
src/utils/audio.ts  Web Audio sound synthesis helpers
src/components/     Header, Sidebar, Dashboard, LobbyRooms, LeaderboardPage, ProfilePage, WordChainGame
assets/             Currently empty — inspect before assuming a role
```

`node_modules/` is a dependency directory and `dist/` is generated build output; both are gitignored.

## Package manager and commands

npm (`package-lock.json` is present). Exact scripts from `package.json`:

| Command | What it does |
| --- | --- |
| `npm install` | install dependencies |
| `npm run dev` | `tsx server.ts` — Express + Vite middleware on port 3000 |
| `npm run build` | `vite build` then esbuild bundles `server.ts` → `dist/server.cjs` |
| `npm start` | `node dist/server.cjs` (expects `NODE_ENV=production` for static serving) |
| `npm run clean` | `rm -rf dist` (POSIX only; fails in cmd.exe/PowerShell) |
| `npm run lint` | `tsc --noEmit` — this is the typecheck, not an ESLint run |

There is **no test script, no test framework, and no ESLint/Prettier config** in this repository.
Do not claim tests were run, and do not introduce a test or lint framework without approval.

## Generated and restricted paths

- Never edit `node_modules/` or `dist/` by hand.
- Never edit `package-lock.json` except as the result of an intentional, approved dependency change.
- Never commit secrets or real API keys; `.gitignore` already excludes `.env*` (except `.env.example`).

## Before changing code

Read the file you are about to change plus every call site of anything you touch. Props and shared
types flow from `App.tsx` downward — changing a prop or a type in `src/types.ts` means reading and
updating all consumers. Keep changes scoped: no unrelated refactors, renames, or reformatting.

## TypeScript conventions observed

- `tsconfig.json`: ESNext modules, `bundler` resolution, `noEmit`, `jsx: react-jsx`, `isolatedModules`.
  There is no `strict: true` — do not rely on strict-mode-only behaviour without checking.
- Path alias `@/*` maps to the repository root (also configured in `vite.config.ts`).
- Shared cross-component types live in `src/types.ts`. Types used by exactly one component
  (e.g. `ChainWord`, `Player`, `RoomSettings`, `WordChainGameProps`) are declared in that component file.
- Props are typed with a local `interface <Component>Props` and destructured in the signature.

## React conventions observed

- Function components with `export default function Name(props)`; one component per file.
- Hooks only: `useState`, `useEffect`, `useRef`. No state library, no router, no context, no data layer.
- Lazy `useState(() => ...)` initialisers read `localStorage`; each persisted value has its own
  `useEffect` that writes it back. Keys: `userNickname`, `userLevel`, `userXp`, `coins`, `gems`,
  `trophies`, `soundEnabled`.
- Navigation is conditional rendering on `currentTab` / `isPlayingWordChain` in `App.tsx`, not a router.
- Timers/intervals created in effects are cleared in the effect's cleanup — preserve this.

## Component and state-management conventions

- All shared state is owned by `App.tsx` and passed down as props; children are otherwise self-contained
  and hold only local UI state (modals, dropdowns, form fields).
- Callbacks are named `on*` in props and `handle*` in the owner (`onPlayGame`/`handlePlayGame`).
- Seed data (`INITIAL_GAMES`, `INITIAL_ROOMS`, `INITIAL_LEADERBOARD`, `INITIAL_QUESTS`) is static and
  in-memory; multiplayer opponents in `WordChainGame` are simulated with timers, not real networking.
  Do not describe this app as having real multiplayer or a database.

## Audio rules

- All sounds are synthesised in `src/utils/audio.ts` with the Web Audio API (`playSuccessSound`,
  `playErrorSound`, `playClickSound`, `playCountdownSound`). No audio files are loaded.
- Every call site must be guarded by `if (soundEnabled)`; `soundEnabled` is passed down from `App.tsx`.
- Keep the shared lazily-created `AudioContext`, the `state === "suspended"` resume, and the
  try/catch + `console.warn` fallback for blocked autoplay.

## Server and API boundaries

`server.ts` runs Express on port 3000 and exposes:

- `GET /api/health` → `{ status, geminiConfigured }`
- `POST /api/gemini/play` → validates a player word and returns the AI's chained word (JSON schema enforced)
- `GET /api/gemini/suggest` → suggests a starting word, with a hard-coded fallback on error

The Gemini client is only constructed when `GEMINI_API_KEY` is set; `POST /api/gemini/play` returns 500
when it is not, and `/api/gemini/suggest` falls back to a static word. **The current `src/` code calls
none of these endpoints** — the word chains are hard-coded in `src/components/WordChainGame.tsx`.
Do not document or assume a client→server call path that does not exist.
In development Vite runs as middleware; in production (`NODE_ENV=production`) Express serves `dist/`
and SPA-falls back to `dist/index.html`.

## Environment and secrets

Only the names in `.env.example` are authoritative: `GEMINI_API_KEY` and `APP_URL`. Both are read
server-side via `dotenv`; no `import.meta.env` usage exists in `src/`. Never print, copy, or commit a
secret value. Ask before adding, renaming, or removing an environment variable.

## Dependency policy

Do not add, remove, or upgrade dependencies without explicit approval. Prefer what is already installed.

## Validation

Before reporting a change as done, actually run:

```
npm run lint     # tsc --noEmit
npm run build    # only when the change affects the build or server bundle
```

Report the exact commands run and their real output. If a command fails or was not run, say so.
There is no test command to run.

## Definition of done

Change scoped to the request; all call sites of changed props/types updated; conventions above
followed (Tailwind utility classes inline, Vietnamese UI strings); `npm run lint` passes; no secrets
and no edits to `dist/`, `node_modules/`, or `package-lock.json` unless intended.

## Completion report requirements

State: files changed, what changed and why, the exact commands run with their results, anything you
could not verify, and any assumption you had to make. Do not claim success you did not verify.
