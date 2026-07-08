import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { AxiosInstance } from 'axios'

const { redirectToStatusPage, redirectToOffline, clearAuthSession } = vi.hoisted(() => ({
  redirectToStatusPage: vi.fn(),
  redirectToOffline: vi.fn(),
  clearAuthSession: vi.fn(),
}))

vi.mock('@/regionAPI/shared/statusRedirect', () => ({ redirectToStatusPage, redirectToOffline }))
vi.mock('@/regionAPI/shared/authSession', () => ({ clearAuthSession }))
vi.mock('@/regionAPI/shared/config', () => ({ getHeaders: () => ({}), getResolvedRoleCodes: () => [] }))
vi.mock('@/features/auth/authBypass', () => ({ isAuthBypassEnabled: () => false }))
vi.mock('@/regionAPI/auth/roleCodes', () => ({ hasDevRole: () => false }))
vi.mock('@/utils/audit/logger', () => ({ logger: { log: vi.fn() } }))

import { attachHttpInterceptors } from '@/middleware/http/interceptors'

// จับ handler ที่ interceptor ลงทะเบียนไว้ เพื่อจำลอง error response
function captureResponseErrorHandler() {
  let onError: ((e: unknown) => unknown) | undefined
  const fakeHttp = {
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn((_ok, err) => { onError = err }) },
    },
  } as unknown as AxiosInstance
  attachHttpInterceptors(fakeHttp)
  return onError!
}

beforeEach(() => {
  redirectToStatusPage.mockReset()
  redirectToOffline.mockReset()
  clearAuthSession.mockReset()
})

describe('http response interceptor', () => {
  it('redirect ไปหน้า status ตาม code เมื่อ backend ตอบ 500 (เคส /api/og_main_company)', async () => {
    const onError = captureResponseErrorHandler()
    const err = {
      response: { status: 500, data: { message: 'Internal Server Error' } },
      config: { url: '/api/og_main_company' },
    }

    await expect(onError(err)).rejects.toMatchObject({ status: 500 })
    expect(redirectToStatusPage).toHaveBeenCalledWith(500, '/api/og_main_company')
    expect(redirectToOffline).not.toHaveBeenCalled()
  })

  it('redirect offline เมื่อไม่มี response (network error)', async () => {
    const onError = captureResponseErrorHandler()
    const err = { config: { url: '/api/x' } }

    await expect(onError(err)).rejects.toBeInstanceOf(Error)
    expect(redirectToOffline).toHaveBeenCalledWith('/api/x')
  })

  it('เคลียร์ session เมื่อ 401 บน auth endpoint', async () => {
    const onError = captureResponseErrorHandler()
    const err = { response: { status: 401 }, config: { url: '/api/auth/login' } }

    await expect(onError(err)).rejects.toMatchObject({ status: 401 })
    expect(clearAuthSession).toHaveBeenCalled()
  })
})
