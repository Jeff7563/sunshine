// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@test/setup'

// mock จุดเด้งหน้า status เพื่อ assert ว่า requestJson เรียกตอน backend error
const { redirectToStatusPage, redirectToOffline } = vi.hoisted(() => ({
  redirectToStatusPage: vi.fn(),
  redirectToOffline: vi.fn(),
}))
vi.mock('@/regionAPI/shared/statusRedirect', () => ({ redirectToStatusPage, redirectToOffline }))

// config.ts derives API_URL='' under vitest (import.meta.env.DEV is forced true =
// dev same-origin proxy). node's fetch can't resolve the resulting relative URLs,
// so override API_URL to an absolute origin; MSW matches on the '*/api/...' path.
vi.mock('@/regionAPI/shared/config', async (importActual) => ({
  ...(await importActual<typeof import('@/regionAPI/shared/config')>()),
  API_URL: 'http://backend.test',
}))

import { requestJson } from '@/regionAPI/shared/fetch'

beforeEach(() => {
  redirectToStatusPage.mockReset()
  redirectToOffline.mockReset()
})

describe('requestJson — 2xx สำเร็จ', () => {
  it('200 → คืน JSON body', async () => {
    server.use(http.get('*/api/ok', () => HttpResponse.json({ hello: 'world' })))
    const res = await requestJson<{ hello: string }>('/api/ok', { method: 'GET' }, 'fail')
    expect(res).toEqual({ hello: 'world' })
    expect(redirectToStatusPage).not.toHaveBeenCalled()
  })

  it('201 (POST created) → คืน JSON body', async () => {
    server.use(http.post('*/api/create', () => HttpResponse.json({ id: 7 }, { status: 201 })))
    const res = await requestJson<{ id: number }>('/api/create', { method: 'POST' }, 'fail')
    expect(res).toEqual({ id: 7 })
    expect(redirectToStatusPage).not.toHaveBeenCalled()
  })

  it('204 No Content → คืน undefined ไม่ throw', async () => {
    server.use(http.delete('*/api/item/1', () => new HttpResponse(null, { status: 204 })))
    const res = await requestJson('/api/item/1', { method: 'DELETE' }, 'fail')
    expect(res).toBeUndefined()
    expect(redirectToStatusPage).not.toHaveBeenCalled()
  })

  it('200 แต่ body ว่าง (content-length: 0) → คืน undefined ไม่ throw', async () => {
    server.use(
      http.get('*/api/empty', () => new HttpResponse('', { headers: { 'content-length': '0' } })),
    )
    const res = await requestJson('/api/empty', { method: 'GET' }, 'fail')
    expect(res).toBeUndefined()
  })
})

describe('requestJson — 3xx redirect (fetch ตามให้อัตโนมัติ)', () => {
  it('302 → 200 → คืน body ปลายทาง ไม่เด้ง status', async () => {
    server.use(
      http.get('*/api/old', () => HttpResponse.redirect('http://backend.test/api/new', 302)),
      http.get('*/api/new', () => HttpResponse.json({ moved: true })),
    )
    const res = await requestJson<{ moved: boolean }>('/api/old', { method: 'GET' }, 'fail')
    expect(res).toEqual({ moved: true })
    expect(redirectToStatusPage).not.toHaveBeenCalled()
  })
})

// NOTE: fetch.ts เรียก redirectToStatusPage(status, ...) ทุกครั้งที่ !res.ok
// แต่ตัวจริงจะเด้งหน้า /status จริงเฉพาะ 408/429/5xx (ดู shouldShowStatusPage)
// — 4xx ปกติ (400/403/404/409/422) แค่ throw ให้ component จัดการ ไม่เด้งหน้า
// เทสชุดนี้ mock redirectToStatusPage จึงยืนยันได้แค่ "requestJson ส่ง status
// ที่ถูกต้องเข้าไป" ส่วน "code ไหนเด้งจริง" เทสแยกที่ describe('shouldShowStatusPage')
describe('requestJson — 4xx client error → throw (ส่ง status ให้ตัวตัดสินใจ)', () => {
  it.each([
    [400, 'Bad Request'],
    [401, 'Unauthorized'],
    [403, 'Forbidden'],
    [404, 'Not Found'],
    [409, 'Conflict'],
    [422, 'Unprocessable'],
  ])('%i → throw + ส่ง status เข้า redirectToStatusPage', async (status, message) => {
    server.use(
      http.get('*/api/err', () => HttpResponse.json({ message }, { status })),
    )
    await expect(requestJson('/api/err', { method: 'GET' }, 'fallback')).rejects.toThrow()
    expect(redirectToStatusPage).toHaveBeenCalledWith(status, '/api/err', expect.anything())
  })

  it('401 บน non-auth endpoint → throw แต่ไม่เคลียร์ session (จัดการ per-page)', async () => {
    server.use(http.get('*/api/profile', () => HttpResponse.json({}, { status: 401 })))
    await expect(requestJson('/api/profile', { method: 'GET' }, 'fail')).rejects.toThrow()
    expect(redirectToStatusPage).toHaveBeenCalledWith(401, '/api/profile', expect.anything())
  })
})

describe('requestJson — 408/429/5xx server error → throw + ส่ง status', () => {
  it.each([408, 429, 500, 502, 503, 504])('%i → throw + ส่ง status เข้า redirectToStatusPage', async (status) => {
    server.use(http.get('*/api/boom', () => HttpResponse.json({ message: 'x' }, { status })))
    await expect(requestJson('/api/boom', { method: 'GET' }, 'fail')).rejects.toThrow()
    expect(redirectToStatusPage).toHaveBeenCalledWith(status, '/api/boom', expect.anything())
  })

  it('เด้งหน้า /status ตาม code เมื่อ backend ตอบ 500 (เคส /api/og_main_company)', async () => {
    server.use(
      http.get('*/api/og_main_company', () =>
        HttpResponse.json({ message: 'Internal Server Error' }, { status: 500 }),
      ),
    )

    await expect(
      requestJson('/api/og_main_company', { method: 'GET' }, 'Failed to fetch companies'),
    ).rejects.toThrow()

    expect(redirectToStatusPage).toHaveBeenCalledWith(500, '/api/og_main_company', expect.anything())
  })

  it('ไม่เด้งหน้า status เมื่อส่ง redirectOnError: false (ให้ component จัดการเอง)', async () => {
    server.use(
      http.get('*/api/silent', () => HttpResponse.json({ message: 'boom' }, { status: 500 })),
    )

    await expect(
      requestJson('/api/silent', { method: 'GET' }, 'fail', { redirectOnError: false }),
    ).rejects.toThrow()

    expect(redirectToStatusPage).not.toHaveBeenCalled()
  })
})
