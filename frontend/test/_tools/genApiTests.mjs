// Generator: emit MSW smoke tests for every regionAPI entity api.ts.
//
// For each src/regionAPI/**/api.ts it parses the exported `xxxAPI = { ... }`
// object, finds each method's requestJson endpoint literal + HTTP verb, and
// writes a mirrored test/**/api.gen.test.ts that:
//   - mocks @/regionAPI/shared/config to give API_URL an absolute origin
//   - stubs each endpoint via MSW returning a benign success body
//   - calls each zero-required-arg method and asserts it resolves (no throw)
//
// These are SMOKE tests (endpoint wired + doesn't crash), not mapping
// assertions — hand-written tests (api.test.ts) stay authoritative and are
// never overwritten. Run: node test/_tools/genApiTests.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const FRONTEND = resolve(__dirname, '..', '..')
const SRC = join(FRONTEND, 'src', 'regionAPI')
const TEST = join(FRONTEND, 'test')

/** Recursively collect every api.ts under regionAPI. */
function findApiFiles(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) out.push(...findApiFiles(p))
    else if (name === 'api.ts') out.push(p)
  }
  return out
}

/** Extract exported API object name, e.g. `export const fooAPI = {`. */
function extractApiObjectName(src) {
  const m = src.match(/export\s+const\s+([A-Za-z0-9_]+)\s*=\s*\{/)
  return m ? m[1] : null
}

/**
 * Extract per-method { name, verb, endpoint, hasRequiredArg }.
 * Matches `methodName: async (args) => {` blocks and the first requestJson(...)
 * call inside, pulling the endpoint string literal and { method: 'X' }.
 */
// Resolve top-level `const NAME = '/api/...'` endpoint constants so methods that
// pass a constant (not a literal) to requestJson still get a usable endpoint.
function collectEndpointConsts(src) {
  const map = {}
  const re = /(?:const|let)\s+([A-Z][A-Z0-9_]*)\s*=\s*(['"`])([^'"`]+)\2/g
  let m
  while ((m = re.exec(src))) map[m[1]] = m[3]
  return map
}

function extractMethods(src) {
  const methods = []
  const epConsts = collectEndpointConsts(src)
  // method entries at the object's top level: `  name: async (args) => {`
  // name: async (args)[: ReturnType] => ...  (return-type annotation optional)
  const methodRe = /^\s{2}([A-Za-z0-9_]+)\s*:\s*async\s*\(([^)]*)\)\s*(?::[^=]+)?=>/gm
  let m
  while ((m = methodRe.exec(src))) {
    const name = m[1]
    const args = m[2].trim()
    // find the method body slice to search its first requestJson call
    const bodyStart = m.index
    const slice = src.slice(bodyStart, bodyStart + 1200)
    // first argument of requestJson<...>( — either a quoted literal or an IDENT
    const argMatch = slice.match(/requestJson\s*(?:<[\s\S]*?>)?\s*\(\s*(`[^`]+`|'[^']+'|"[^"]+"|[A-Za-z_][A-Za-z0-9_]*)/)
    const verbMatch = slice.match(/method:\s*(['"`])([A-Za-z]+)\1/)
    if (!argMatch) continue
    let endpoint = null
    const raw = argMatch[1]
    if (/^['"`]/.test(raw)) {
      endpoint = raw.slice(1, -1) // strip quotes/backticks
    } else if (epConsts[raw]) {
      endpoint = epConsts[raw] // resolved constant
    }
    // endpoint unknown (dynamic/computed) → still record, but not callable
    methods.push({
      name,
      args,
      endpoint,
      verb: (verbMatch ? verbMatch[2] : 'GET').toUpperCase(),
      // methods with required args can't be smoke-called blindly; skip calling
      // (still emit a todo) so the generator never fabricates payloads.
      hasArg: args.length > 0,
    })
  }
  return methods
}

// Convert a literal endpoint like /api/foo/:id to an MSW glob (interpolations -> *).
function endpointToGlob(ep) {
  const cleaned = ep.replace(/\$\{[^}]*\}/g, '*').replace(/\/+$/, '')
  return `*${cleaned.startsWith('/') ? '' : '/'}${cleaned}`
}

let written = 0
let skipped = 0
for (const apiFile of findApiFiles(SRC)) {
  const src = readFileSync(apiFile, 'utf8')
  const apiName = extractApiObjectName(src)
  if (!apiName) { skipped++; continue }
  const methods = extractMethods(src)
  if (methods.length === 0) { skipped++; continue }

  const relFromSrc = relative(join(FRONTEND, 'src'), apiFile) // regionAPI/.../api.ts
  const importPath = '@/' + relFromSrc.replace(/\\/g, '/').replace(/\.ts$/, '')
  const outFile = join(TEST, relFromSrc.replace(/api\.ts$/, 'api.gen.test.ts'))

  // never clobber a hand-written api.test.ts sibling's coverage; the .gen file
  // is separate and safe to regenerate.
  mkdirSync(dirname(outFile), { recursive: true })

  // callable smoke test = no required args AND a resolvable endpoint literal.
  const callable = methods.filter((mm) => !mm.hasArg && mm.endpoint)
  const todos = methods.filter((mm) => mm.hasArg || !mm.endpoint)
  const hasCallable = callable.length > 0
  const lines = []
  lines.push('// @vitest-environment node')
  lines.push('// AUTO-GENERATED by test/_tools/genApiTests.mjs — do not edit by hand.')
  lines.push('// Smoke tests: each endpoint is wired and the method resolves. For')
  lines.push('// payload/mapping assertions, add a hand-written api.test.ts sibling.')
  // Only import what an all-todo file would otherwise leave unused (tsc noUnusedLocals).
  if (hasCallable) {
    lines.push("import { describe, it, expect, vi } from 'vitest'")
    lines.push("import { http, HttpResponse } from 'msw'")
    lines.push("import { server } from '@test/setup'")
    lines.push('')
    lines.push("vi.mock('@/regionAPI/shared/config', async (importActual) => ({")
    lines.push("  ...(await importActual<typeof import('@/regionAPI/shared/config')>()),")
    lines.push("  API_URL: 'http://backend.test',")
    lines.push('}))')
    lines.push('')
    lines.push(`import { ${apiName} } from '${importPath}'`)
  } else {
    lines.push("import { describe, it } from 'vitest'")
  }
  lines.push('')
  lines.push(`describe('${apiName} (smoke)', () => {`)
  for (const mm of callable) {
    const glob = endpointToGlob(mm.endpoint)
    const verb = mm.verb.toLowerCase()
    lines.push(`  it('${mm.name} → resolves against ${mm.endpoint}', async () => {`)
    lines.push(`    server.use(http.${verb}('${glob}', () => HttpResponse.json({ success: true, data: [] })))`)
    // cast via unknown: the API object has methods with required args that a
    // plain Record<string, () => …> cast would reject. a rejection propagates
    // and fails the test; resolution passes.
    lines.push(`    const api = ${apiName} as unknown as Record<string, () => Promise<unknown>>`)
    lines.push(`    await expect(api.${mm.name}!()).resolves.toBeDefined()`)
    lines.push('  })')
  }
  for (const mm of todos) {
    const why = mm.hasArg ? 'needs args' : 'dynamic endpoint'
    lines.push(`  it.todo('${mm.name} (${why}) → add hand-written test')`)
  }
  lines.push('})')
  lines.push('')

  writeFileSync(outFile, lines.join('\n'), 'utf8')
  written++
}

console.log(`generated ${written} .gen.test.ts files, skipped ${skipped} api.ts (no parseable methods)`)
