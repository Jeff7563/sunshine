// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { shouldShowStatusPage } from '@/regionAPI/shared/statusRedirect'

// ตัวตัดสินใจจริงว่า HTTP status ไหน "ควรเด้งหน้า /status/:code เต็มหน้า"
// กฎ: เด้งเฉพาะ 408 (timeout), 429 (rate limit), และ 5xx (server error)
// 4xx ปกติ (400/401/403/404/409/422) ไม่เด้ง — ให้ component/route guard จัดการเอง
describe('shouldShowStatusPage — code ไหนเด้งหน้า status เต็มหน้า', () => {
  it.each([408, 429, 500, 501, 502, 503, 504, 599])(
    '%i → เด้ง (true)',
    (code) => {
      expect(shouldShowStatusPage(code)).toBe(true)
    },
  )

  it.each([200, 201, 204, 301, 302, 400, 401, 402, 403, 404, 405, 409, 410, 418, 422])(
    '%i → ไม่เด้ง (false)',
    (code) => {
      expect(shouldShowStatusPage(code)).toBe(false)
    },
  )

  it('undefined → ไม่เด้ง (false)', () => {
    expect(shouldShowStatusPage(undefined)).toBe(false)
  })

  it('เขตแดน 4xx/5xx: 499 ไม่เด้ง, 500 เด้ง', () => {
    expect(shouldShowStatusPage(499)).toBe(false)
    expect(shouldShowStatusPage(500)).toBe(true)
  })
})
