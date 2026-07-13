# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repo shape

This is **not a monorepo** — there's no root `package.json` or workspace. All source code lives under `frontend/` (React + Vite + TypeScript). `backend/` contains only a prebuilt Go binary (`sunshine.exe`); there is no Go source in this repo. Always `cd frontend` before running Bun commands. Package manager is **Bun** (`bun.lock`) everywhere — local, Docker (`oven/bun` build stage) and Jenkins. `package-lock.json`/`yarn.lock`/`pnpm-lock.yaml` are gitignored on purpose: a second lockfile would let `bun install --frozen-lockfile` in Docker install different versions than the ones tested.

## Commands (run from `frontend/`)

- `bun run dev` — dev server on port 3009 (proxies `/api` to `VITE_BACKEND_URL`, default `http://10.10.10.70:8099`)
- `bun run build` — production build (`vite build`)
- `bun run check` (alias `type-check`) — `tsc --noEmit`, the primary correctness gate
- `bun run watch` (alias `type-watch`) — `tsc --noEmit --watch`
- `bun run lint` — ESLint (run `bun run lint -- --fix` manually for autofix; there's no `lint:fix` script)
- `bun run check:utf8` — runs `../scripts/check-utf8.mjs` to catch BOM / mojibake / invalid UTF-8 in `src` (see Thai encoding note below)
- `bun test` / `bun run test` — Vitest unit tests (`vitest run`)

## Architecture: strict layering

The app enforces a one-directional layer flow, and it's **backed by ESLint, not just convention** (see `eslint.config.js` — `no-restricted-imports` and `no-restricted-syntax` rules):

```
routes/ (+ routes/guards/)  →  features/*/pages, components/  →  regionAPI/{prefix}/{entity}/  →  regionAPI/shared/ + middleware/http/  →  backend /api
```

- **`src/features/<domain>/`** — UI only: `components/`, `pages/`, optional `layout/`, `index.ts` barrel. There is deliberately no `features/*/hooks`, `services`, or `types.ts` — those live in `regionAPI/`.
- ESLint blocks: importing hooks/utils/types/store from within another feature (`**/features/**/hooks/*` etc. — cross-feature reuse must go through `@/regionAPI`), and importing `@/middleware/http` or `@/regionAPI/shared/fetch` directly from `features/**` (features must call `regionAPI` entity hooks, never fetch directly).
- **`src/regionAPI/{prefix}/{entity}/`** — one directory per API entity: `api.ts` (fetch only, no UI state), `hook.ts` (loading/error/cache — see "Data fetching: two patterns in flight" below), `types.ts` (plain interfaces), `index.ts` barrel.
- Domain prefixes: `pd` product, `st` stock, `sl` sales, `ctm` customer, `og` organization, `bk` banking/finance, `doc` documents, `pr` premiums, `rbac` access control, `auth`, `audit`, `vat`, `rpt`, `wbst`, `th` (Thai ID), `health`, `ceo`.
- `src/regionAPI/shared/` is infra-only (fetch wrapper, config, authSession) — no business logic.
- Full reference docs: `NEW_PROJECT_STRUCTURE.md` (current, most detailed — read this first) and `PROJECT_STRUCTURE.md` (older, still mostly accurate); both are in Thai. `SYSTEM-OVERVIEW.md` covers backend + frontend together.

### Adding something new
- New page: `features/<domain>/pages/<Page>.tsx`, register in `routes/appRoutes.tsx` (single ~700-line file, uses `React.lazy()` + `Suspense`, guarded by `ProtectedRoute`/`ProtectedModuleRoute`/`AdminRoute` from `routes/guards/`).
- New API entity: create `types.ts` → `api.ts` → `hook.ts` → `index.ts` under `regionAPI/<prefix>/<entity>/`, then call the hook from the feature page — never call `api.ts` or fetch directly from a feature.

### Data fetching: two patterns in flight

A July 2026 merge from the `frontend` branch converted a large batch of `regionAPI/*/hook.ts` files to **TanStack Query** (`@tanstack/react-query`, provider set up once in `src/main.tsx`). The migration is **partial, not repo-wide** — check which pattern a given entity uses before copying it as a template:

- **Migrated to TanStack Query**: mostly small lookup/setup (master-data/dropdown) entities — e.g. `ctm_*` (customer lookups), most `og_*`, `doc_*`, `bk_*`, `ins_*`, and a handful of `st_*`/`sl_*` lookups (`st_warehouses`, `st_warehouse_types`, `st_tf_status_types`, `st_vehicle_stock_balance`/`movement`, `st_accessory_stock_*`, `st_spare_part_stock_*`, `sl_activity`, `sl_campaign`, `sl_commission`, `sl_types_sell`, and similar small `sl_*` entities). Shape: `useQuery` for reads, separate `useMutation`s per write op with `onSuccess: () => queryClient.invalidateQueries(...)` instead of manually re-calling a fetch function. The returned object keeps the old field names (`data`/`loading`/`error`/`refetch`/`createX`/`updateX`/`deleteX`) so existing callers don't need to change.
- **Still manual** (`useState` + `useEffect`, fetch-on-mount, explicit refetch calls): all core transactional entities — `st_stock_transfer`, `st_stock_receive`, `st_stock_recall`, `st_stock_repair`, `st_stock_cost`, `st_stock_dashboard`, `st_stock_vehicle`, and essentially all `sl_sales_*` (`sl_sales_transaction`, `sl_sales_installment`, `sl_sales_dashboard`, `sl_sales_booking`, `sl_sales_order`, `sl_sales_customer`, etc.).
- The old `createCrudEntityHook`/`adaptCrudApi` generic factories referenced in earlier versions of this doc do not exist in the codebase — ignore any prior guidance mentioning them.

**Behavioral gotcha to watch for**: a manual hook only fetches when explicitly told to (mount-effect or an exposed `loadData`/`fetchX` call), so `data` reliably starts empty and stays put until the caller decides to fetch. A TanStack-migrated hook fetches **eagerly on mount** by default, and (with the default `QueryClient` in `main.tsx`, which has no custom `staleTime`/`refetchOnWindowFocus` overrides) will also **auto-refetch on window refocus and remount**. Two concrete traps seen in practice:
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
