// Vitest global setup — shared MSW server for intercepting fetch in all tests
import { afterAll, afterEach, beforeAll } from 'vitest'
import { setupServer } from 'msw/node'
import { fetch, Request, Response, Headers, FormData } from 'undici'

// jsdom installs its own fetch/AbortController onto globalThis, which are a
// different class than the ones undici (the real fetch MSW intercepts) checks
// with instanceof. That mismatch throws
// "Expected signal to be an instance of AbortSignal". Force undici's fetch
// primitives globally so the whole chain uses the same classes.
Object.assign(globalThis, { fetch, Request, Response, Headers, FormData })

export const server = setupServer()

// onUnhandledRequest: 'error' — fail immediately if a test hits an un-mocked request
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())
