import { useMemo } from 'react'
import { TbFolder, TbSearch, TbX } from 'react-icons/tb'
import { LookupField, SectionTitle } from '@/components'
import { BodyText } from '@/components/data-display/Typography'
import { formatMoney } from '../../constants'
import type { PaymentFormState } from '../../hooks/usePaymentForm'
import type { OutstandingDebtItem } from '../../type'

interface OutstandingDebtorModalProps {
  formState: PaymentFormState
  open: boolean
  onClose: () => void
}

/** Popup สอบถามลูกหนี้ค้างชำระ — โครง UI ตาม ReceiveInquiryModal (premiums/receive) */
export const OutstandingDebtorModal = ({ formState, open, onClose }: OutstandingDebtorModalProps) => {
  const {
    formData,
    outstandingDebts,
    selectedOutstandingId,
    setSelectedOutstandingId,
    loadOutstandingForCustomer,
    setModalOpen,
  } = formState

  const filteredDebts = useMemo(() => {
    if (!formData.customer_id) return []
    return outstandingDebts
  }, [formData.customer_id, outstandingDebts])

  const handleSelect = (row: OutstandingDebtItem) => {
    setSelectedOutstandingId(row.id)
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between px-8 py-6 bg-[#1a1a1a]">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 flex items-center justify-center bg-[#2a2a2a] rounded-xl border border-primary-500/40">
              <TbFolder size={22} className="text-primary-500" />
            </div>
            <div>
              <SectionTitle as="h3" className="text-lg font-bold text-white tracking-tight">
                สอบถามลูกหนี้ค้างชำระอื่นๆ
              </SectionTitle>
              <BodyText className="text-[11px] text-slate-400 mt-0.5">
                เลือกลูกค้า ค้นหา แล้วดับเบิลคลิกเพื่อนำรายการไปแสดงในฟอร์ม
              </BodyText>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="text-slate-400 hover:text-white transition-colors p-1"
          >
            <TbX size={22} />
          </button>
        </div>

        <div className="h-[3px] bg-primary-500" />

        <div className="p-0 bg-white">
          <div className="flex flex-wrap items-center gap-4 px-8 py-6 border-b border-slate-100">
            <span className="text-sm font-bold text-slate-500 shrink-0">รหัสลูกค้า</span>
            <div className="w-48 shrink-0">
              <LookupField
                label=""
                value={formData.customer_id}
                placeholder="รหัสลูกค้า"
                onClick={() => setModalOpen('customer', true)}
              />
            </div>
            <div className="flex-1 min-w-[160px] flex items-center px-4 h-11 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 truncate">
              {formData.customer_name || '—'}
            </div>
            <button
              type="button"
              onClick={() => loadOutstandingForCustomer(formData.customer_id)}
              disabled={!formData.customer_id}
              className="h-11 px-4 rounded-xl border border-slate-200 text-slate-500 hover:bg-primary-50 hover:text-primary-600 hover:border-primary-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-2 text-sm font-semibold"
            >
              <TbSearch size={18} />
              ค้นหา
            </button>
          </div>

          <div className="overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-white text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <tr className="divide-x divide-slate-50">
                  <th className="px-6 py-6 w-20 text-center">ลำดับ</th>
                  <th className="px-6 py-6">เลขสัญญา</th>
                  <th className="px-6 py-6">ประเภทการขาย</th>
                  <th className="px-6 py-6">เลขที่อ้างอิง</th>
                  <th className="px-6 py-6">วันที่</th>
                  <th className="px-6 py-6">ชำระค่า</th>
                  <th className="px-6 py-6 text-right">จำนวนเงิน</th>
                </tr>
              </thead>
              <tbody className="text-sm font-bold text-slate-700 divide-y divide-slate-50">
                {!formData.customer_id ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-normal">
                      เลือกลูกค้าเพื่อแสดงยอดค้างชำระ
                    </td>
                  </tr>
                ) : filteredDebts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-normal">
                      ไม่พบรายการค้างชำระ
                    </td>
                  </tr>
                ) : (
                  filteredDebts.map((row, index) => (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedOutstandingId(row.id)}
                      onDoubleClick={() => handleSelect(row)}
                      className={`hover:bg-slate-50 transition-colors cursor-pointer group divide-x divide-slate-50 ${
                        selectedOutstandingId === row.id ? 'bg-primary-50/60' : ''
                      }`}
                    >
                      <td className="px-6 py-5 text-center text-slate-400 font-normal">{index + 1}</td>
                      <td className="px-6 py-5 font-mono text-primary-600">{row.contract_no}</td>
                      <td className="px-6 py-5 font-medium text-slate-500">{row.sales_type}</td>
                      <td className="px-6 py-5 font-medium text-slate-500">{row.reference_no || '—'}</td>
                      <td className="px-6 py-5 font-medium text-slate-500 whitespace-nowrap">{row.date}</td>
                      <td className="px-6 py-5">
                        <span className="font-mono text-[10px] text-slate-400 block">{row.pay_item_code}</span>
                        <span className="text-slate-800">{row.pay_item_name}</span>
                      </td>
                      <td className="px-6 py-5 text-right tabular-nums text-slate-900">
                        ฿{formatMoney(row.amount)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center px-10 py-6 border-t border-slate-100 bg-white">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em]">
              {filteredDebts.length} รายการ —{' '}
              <span className="text-slate-500 italic normal-case">ดับเบิลคลิกเพื่อเลือก</span>
            </span>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={onClose}
                className="px-8 py-3 text-xs font-bold text-slate-400 hover:text-slate-600 transition-all uppercase tracking-widest"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-12 py-4 bg-primary-100 text-primary-600 rounded-[20px] text-xs font-bold uppercase tracking-[0.2em] hover:bg-primary-200 transition-all active:scale-95 shadow-sm"
              >
                ตกลง
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
