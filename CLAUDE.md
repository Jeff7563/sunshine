# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repo shape

This is **not a monorepo** — there's no root `package.json` or workspace. All source code lives under `frontend/` (React + Vite + TypeScript). There is no `backend/` directory in this repo — the backend is out-of-tree; the frontend only talks to it over `/api` via `VITE_BACKEND_URL`. Always `cd frontend` before running Bun commands. Package manager is **Bun** (`bun.lock`) everywhere — local, Docker (`oven/bun` build stage in `dockerfrontend/frontend.dockerfile`) and Jenkins (`dockerfrontend/Jenkinsfile`). `package-lock.json`/`yarn.lock`/`pnpm-lock.yaml` are gitignored on purpose: a second lockfile would let `bun install --frozen-lockfile` in Docker install different versions than the ones tested.

## Commands (run from `frontend/`)

- `bun run dev` — dev server on port 3009 (proxies `/api` to `VITE_BACKEND_URL`, default `http://10.10.10.70:8099`)
- `bun run build` — production build (`vite build`)
- `bun run check` — `tsc --noEmit`, the primary correctness gate (blocking in the Docker/CI build)
- `bun run watch` — `tsc --noEmit --watch`
- `bun run lint` — ESLint (run `bun run lint -- --fix` manually for autofix; there's no `lint:fix` script). Report-only in the Docker/CI build (`|| true`) due to a pre-existing backlog — `bun run check` is the actual blocking gate.
- `bun run check:utf8` — runs `../scripts/check-utf8.mjs` to catch BOM / mojibake / invalid UTF-8 in `src` (see Thai encoding note below)
- `bun test` / `bun run test` — Vitest unit tests (`vitest run`)

## Architecture: strict layering

The app enforces a one-directional layer flow, and it's **backed by ESLint, not just convention** (see `eslint.config.js` — `no-restricted-imports` and `no-restricted-syntax` rules):

```
routes/ (+ routes/guards/)  →  features/*/pages, components/  →  regionAPI/{prefix}/{entity}/  →  regionAPI/shared/ + middleware/http/  →  backend /api
```

- **`src/features/<domain>/`** — UI only: `components/`, `pages/`, optional `layout/`, `index.ts` barrel. There is deliberately no `features/*/hooks`, `services`, or `types.ts` — those live in `regionAPI/`.
- ESLint blocks: importing hooks/utils/types/store from within another feature (`**/features/**/hooks/*` etc. — cross-feature reuse must go through `@/regionAPI`), and importing `@/middleware/http` or `@/regionAPI/shared/fetch` directly from `features/**` (features must call `regionAPI` entity hooks, never fetch directly).
- **`src/regionAPI/{prefix}/{entity}/`** — one directory per API entity: `api.ts` (fetch only, no UI state), `queries.ts` (per-entity React Query hooks built on `@tanstack/react-query`'s `useQuery`/`useMutation`; **do not** use `createCrudEntityHook`/`adaptCrudApi` generic factories, this codebase standardized on per-entity hooks written by hand), `types.ts` (plain interfaces), `index.ts` barrel. Extra UI-only helper hooks for a single entity's page logic may live in a local `hooks/` subfolder or a `controller.ts`, but the CRUD data hooks themselves belong in `queries.ts`.
- Domain prefixes: `pd` product, `st` stock, `sl` sales, `ctm` customer, `og` organization, `bk` banking/finance, `doc` documents, `pr` premiums, `rbac` access control, `auth`, `audit`, `vat`, `rpt`, `wbst`, `th` (Thai ID), `health`, `ceo`.
- `src/regionAPI/shared/` is infra-only (fetch wrapper, config, authSession) — no business logic.
- No `NEW_PROJECT_STRUCTURE.md`/`PROJECT_STRUCTURE.md`/`SYSTEM-OVERVIEW.md` exist in this repo (removed) — this file and `.agents/AGENTS.md` are the only structure references now.

### Adding something new
- New page: `features/<domain>/pages/<Page>.tsx`, register in `routes/appRoutes.tsx` (single ~700-line file, uses `React.lazy()` + `Suspense`, guarded by `ProtectedRoute`/`ProtectedModuleRoute`/`AdminRoute` from `routes/guards/`).
- New API entity: create `types.ts` → `api.ts` → `queries.ts` → `index.ts` under `regionAPI/<prefix>/<entity>/`, then call the hook from the feature page — never call `api.ts` or fetch directly from a feature.

### Data fetching: TanStack Query behavior

All `regionAPI/*/queries.ts` hooks run on **TanStack Query** (`@tanstack/react-query`, provider set up once in `src/main.tsx`). Shape: `useQuery` for reads, separate `useMutation`s per write op with `onSuccess: () => queryClient.invalidateQueries(...)`. The returned object keeps legacy field names (`data`/`loading`/`error`/`refetch`/`createX`/`updateX`/`deleteX`) so callers written against the old manual hooks don't need to change.

**Behavioral gotcha to watch for**: a TanStack hook fetches **eagerly on mount** by default, and (with the default `QueryClient` in `main.tsx`, which has no custom `staleTime`/`refetchOnWindowFocus` overrides) will also **auto-refetch on window refocus and remount** — unlike the old manual hooks that only fetched when told to. Two concrete traps seen in practice:
- Hooks that kept a `loadData`/`fetchX` name across the migration (e.g. `useStVehicleStockBalance`'s `loadData`) are now just `query.refetch` — calling it in a mount `useEffect` (a common leftover pattern from the manual era) causes a redundant double-fetch, not a lazy first fetch.
- A `useEffect` that derives local state from a migrated hook's `data` (e.g. auto-selecting a default warehouse) can now re-run more often than before, since TanStack gives `data` a new reference on every background refetch — not just once on mount. This contributed to a real bug in `ReceiveFormContainer.tsx` (stock-receive) where a user's warehouse selection kept getting silently reset; fixed in commits `dbfdc92b`/`d76fd4a3` by guarding with `prev.warehouse_id || defaultWarehouseId` instead of unconditionally overwriting. Apply the same guard pattern anywhere a migrated hook's `data` feeds a "pick a default, but don't clobber the user's later choice" effect.

## Working rules for this codebase (from `.agents/AGENTS.md`)

- **Grep before touching shared code.** Before editing anything under `src/components/`, `src/utils/`, `src/hooks/`, or other cross-feature shared code, grep for all call sites first to gauge blast radius.
- **Never tighten shared props.** Don't change an existing optional prop to required on a shared component. New props must have a default so existing callers don't break.
- **No type evasion.** Don't reach for `as any`, `@ts-ignore`, or `@ts-expect-error` to silence a TypeScript error — fix the actual type mismatch (update the interface, or fix the data being passed). This is a hard rule here, not a style preference.
- **Large file edits are patches, not rewrites.** For files over ~250 lines, edit in place rather than regenerating the whole file, to avoid truncation.
- If a change would ripple across more than ~3 pages via a shared component, prefer duplicating/isolating a new component over editing the shared one, and flag this tradeoff rather than forcing the edit through.
- **Verify before declaring done.** After any code change, run both `bun run check` and `bun run lint` (from `frontend/`) — don't assume or imagine the result. If a terminal genuinely isn't available, explicitly tell the user to run `bun run check` / `bunx tsc --noEmit --watch` and `bun run lint` themselves before trusting the change.
- **Ask before mass-fixing pre-existing errors.** If `check`/`lint` surfaces a large number of errors unrelated to the current task (a pre-existing backlog), stop and ask the user whether to fix everything or stay focused on the current task — don't silently expand scope or silently ignore them.
- **No ghost imports.** Double-check import paths character-for-character; never import something that doesn't exist yet, and watch for circular dependencies (A → B → A).
- **Plan before large/risky edits, then pause for approval.** For nontrivial changes: (1) analyze impact first (search the codebase, identify affected pages/components), (2) post a short plan — files to touch, step order, blast radius — in plain text (no triple-backtick code fences in the plan itself) and stop there for the user to confirm, (3) only after approval, implement the plan, (4) finish with a short summary of what changed and which pages the user should manually test. Trivial/obvious fixes (e.g. a broken import, a typo) don't need this ceremony — use judgment.

### Multi-file consolidation (refactors that merge duplicated code across files)

- **Diff before merging.** Code that "looks similar" across files may differ in a subtle rule (a status label, a filter condition) — read the actual bodies side by side before combining them, don't merge on structural resemblance alone.
- **Check for an existing home before creating a new util/lib file.** Grep `src/utils/` and `regionAPI/shared/` first; don't create a duplicate of something that already exists.
- **Verify a file is actually dead before merging or deleting it.** Grep for real callers — don't infer from naming or folder structure.
- **Cap consolidated hooks at ~3 config params.** If unifying similar state logic needs more flags than that to cover the differences, keep the files separate instead — a few duplicated lines beat an unreadable parameterized hook.
- **Risk = blast radius × impact, not code similarity.** Pages touching financial/report numbers are high-risk even when the diff looks like pure UI scaffolding.
- **No test runner exists, so do manual QA.** Before editing a report/number-bearing page, note what it currently outputs for at least one sample case, to compare after the change.
- **Commit per file or per verifiable chunk**, not one large diff, so a bad piece can be reverted without losing the rest.
- **Treat any AI-estimated duplication % or line-count projection as directional**, not a target to hit.
- The `>3 pages → duplicate instead of editing shared code` rule above has one exception: if the duplicated code is pure UI/scaffolding with no business logic and is a verbatim copy-paste (not just similar), a shared component across more pages is allowed — but say so explicitly in the plan rather than deciding it silently.

## Thai (UTF-8) encoding

Source must stay UTF-8 without BOM; `.editorconfig` and `.gitattributes` enforce `charset=utf-8` / LF repo-wide. Thai string literals that get corrupted by editor re-encoding show up as mojibake (garbled bytes, sometimes rendered as `"��..."` in `tsc` output) — these are silent data corruption, not just display glitches, and must be retyped as correct UTF-8, not cast around. Run `bun run check:utf8` (from `frontend/`) to scan for this.

## Config notes

- Path alias `@/*` → `src/*` (`tsconfig.json`, mirrored in `vite.config.js`).
- `tsconfig.json` runs strict mode plus `noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters` — array/string index access is typed `T | undefined` even when logically safe.
- ESLint has `@typescript-eslint/no-unused-vars` and `no-explicit-any` turned **off** at the lint level, but the AGENTS.md rule above still bans `any`/`ts-ignore` as a way to dodge `tsc` errors — `bun run check` is the actual gate.
