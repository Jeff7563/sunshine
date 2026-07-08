import { describe, it, expect } from 'vitest'
import { unwrapRows, unwrapRow, type ApiResponse } from '@/regionAPI/shared/apiResponse'

describe('unwrapRows', () => {
  it('คืน data array เมื่อ response เป็น envelope { data: [...] }', () => {
    const res: ApiResponse<number[]> = { success: true, data: [1, 2, 3] }
    expect(unwrapRows(res)).toEqual([1, 2, 3])
  })

  it('คืน array ตรงๆ เมื่อ backend ส่ง array มาโดยไม่มี envelope', () => {
    expect(unwrapRows([1, 2])).toEqual([1, 2])
  })

  it('คืน [] เมื่อ data เป็น null/undefined (กัน crash หน้า list)', () => {
    expect(unwrapRows({ success: true, data: undefined })).toEqual([])
    expect(unwrapRows({ success: true } as ApiResponse<number[]>)).toEqual([])
  })
})

describe('unwrapRow', () => {
  it('คืน data เมื่อเป็น envelope { data: {...} }', () => {
    const res: ApiResponse<{ id: number }> = { data: { id: 5 } }
    expect(unwrapRow(res)).toEqual({ id: 5 })
  })

  it('คืน object ตรงๆ เมื่อไม่มี envelope', () => {
    expect(unwrapRow({ id: 9 })).toEqual({ id: 9 })
  })
})
