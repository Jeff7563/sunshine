// @vitest-environment node
import { describe, it, expect, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '@test/setup'

// config.ts derives API_URL='' under vitest (import.meta.env.DEV forced true =
// dev same-origin proxy). node's fetch can't resolve the resulting relative URLs,
// so override API_URL to an absolute origin; MSW matches on the '*/api/...' path.
vi.mock('@/regionAPI/shared/config', async (importActual) => ({
  ...(await importActual<typeof import('@/regionAPI/shared/config')>()),
  API_URL: 'http://backend.test',
}))

import { companySetupAPI } from '@/regionAPI/og/og_main_company/api'

// เทสผ่าน MSW: intercept fetch จริง เหมือน backend ตอบกลับ ไม่ mock ฟังก์ชันภายใน

describe('companySetupAPI.listSetupCompany (ผ่าน MSW)', () => {
  it('ดึง list จาก /api/og_main_company/all และ map เป็น record', async () => {
    server.use(
      http.get('*/api/og_main_company/all', () =>
        HttpResponse.json({
          success: true,
          data: [{ company_os_id: 1, company_os_name: 'UKH', email: 'a@b.c' }],
        }),
      ),
    )

    const rows = await companySetupAPI.listSetupCompany()
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ id: 1, company_name: 'UKH', email: 'a@b.c' })
  })

  it('map null/undefined จาก backend เป็น "" ไม่ crash (regression: og_main_company คอลัมน์ NULL)', async () => {
    server.use(
      http.get('*/api/og_main_company/all', () =>
        HttpResponse.json({
          data: [
            {
              company_os_id: 2,
              company_os_name: 'NoData Co',
              address_line: null,
              phone_number: null,
              tax_id: null,
              email: null,
              license_key: null,
            },
          ],
        }),
      ),
    )

    const rows = await companySetupAPI.listSetupCompany()
    expect(rows[0]).toMatchObject({
      id: 2,
      company_name: 'NoData Co',
      address_line: '',
      phone_number: '',
      tax_id: '',
      email: '',
      License_Key: '',
    })
  })
})

describe('companySetupAPI.createSetupCompany (ผ่าน MSW)', () => {
  it('POST /api/og_main_company พร้อม map payload → snake_case', async () => {
    let receivedBody: Record<string, unknown> | undefined

    server.use(
      http.post('*/api/og_main_company', async ({ request }) => {
        receivedBody = (await request.json()) as Record<string, unknown>
        return HttpResponse.json({ data: { company_os_id: 7, company_os_name: 'New Co' } })
      }),
    )

    const row = await companySetupAPI.createSetupCompany({
      company_name: 'New Co',
      address_line: '',
      phone_number: '02-000',
      tax_id: '',
      email: 'a@b.c',
    })

    expect(receivedBody).toMatchObject({
      company_os_name: 'New Co',
      phone_number: '02-000',
      email: 'a@b.c',
    })
    expect(row.og_main_company_id).toBe(7)
  })
})
