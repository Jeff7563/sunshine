import { TbFileInvoice } from 'react-icons/tb'
import DashboardMainTable from '@/components/data-display/DashboardMainTable'
import { formatMoney } from '../../constants'
import type { PaymentFormState } from '../../hooks/usePaymentForm'
import type { PaymentLine } from '../../type'

/** ตารางแสดงผลรายการชำระค่างวด (read-only) — โครง UI ตาม premiums/receive */
export const PaymentLinesSection = ({ formState }: { formState: PaymentFormState }) => {
  const { formData, grandNet } = formState
  const lines = formData.payment_lines

  const totalPaid = lines.reduce((sum, line) => sum + line.amount_paid, 0)
  const totalDiscount = lines.reduce((sum, line) => sum + line.discount, 0)
  const totalFine = lines.reduce((sum, line) => sum + line.fine_amount, 0)
  const totalFineDiscount = lines.reduce((sum, line) => sum + line.fine_discount, 0)
  const totalWht = lines.reduce((sum, line) => sum + line.withholding_tax, 0)

  return (
    <div className="px-6 pb-6 space-y-4">
      {lines.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5">
          <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-8">
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                จำนวนรายการ
              </span>
              <span className="text-xl font-black text-slate-800">{lines.length} รายการ</span>
            </div>
            <div className="w-px h-10 bg-slate-200 hidden lg:block" />
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                จำนวนชำระรวม
              </span>
              <span className="text-lg font-bold text-slate-700">฿{formatMoney(totalPaid)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                ส่วนลดรวม
              </span>
              <span className="text-lg font-bold text-rose-500">-฿{formatMoney(totalDiscount)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                ค่าเบี้ยปรับ
              </span>
              <span className="text-lg font-bold text-slate-700">฿{formatMoney(totalFine)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                ส่วนลดเบี้ยปรับ
              </span>
              <span className="text-lg font-bold text-rose-500">-฿{formatMoney(totalFineDiscount)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                ภาษีหัก ณ ที่จ่าย
              </span>
              <span className="text-lg font-bold text-slate-700">฿{formatMoney(totalWht)}</span>
            </div>
            <div className="w-px h-10 bg-slate-200 hidden xl:block" />
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                ยอดรับสุทธิรวม
              </span>
              <span className="text-2xl font-black text-primary-600">฿{formatMoney(grandNet)}</span>
            </div>
          </div>
          {formData.invoice_no ? (
            <p className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-500">
              เลขที่ใบกำกับ:{' '}
              <span className="font-mono font-semibold text-slate-700">{formData.invoice_no}</span>
            </p>
          ) : null}
        </div>
      )}

      <DashboardMainTable<PaymentLine>
        title="ชำระค่า รับชำระค่างวด"
        subtitle="INSTALLMENT PAYMENT LINES"
        icon={TbFileInvoice}
        data={lines}
        isWhiteHeader
        emptyMessage="เลือกลูกค้าและรายการค้างชำระจากแถบเครื่องมือ AD"
        columns={[
          {
            header: 'ลำดับ',
            render: (_line, index) => <span className="text-slate-400">{index + 1}</span>,
            width: '50px',
            align: 'center',
          },
          {
            header: 'ชำระค่า',
            render: (line) => (
              <div className="flex flex-col">
                <span className="font-mono text-[10px] text-slate-400">{line.pay_item_code}</span>
                <span className="text-slate-700 font-medium">{line.description || '—'}</span>
              </div>
            ),
            width: 'minmax(140px, 1fr)',
          },
          {
            header: 'เลขที่สัญญา',
            key: 'contract_no',
            className: 'text-primary-600 font-bold font-mono text-xs group-hover:underline',
            width: '140px',
          },
          {
            header: 'จำนวนชำระ',
            render: (line) => (
              <span className="font-black text-slate-900 text-right tabular-nums">
                ฿{formatMoney(line.amount_paid)}
              </span>
            ),
            align: 'right',
            width: '110px',
          },
          {
            header: 'ส่วนลด',
            render: (line) => (
              <span className="text-slate-500 text-right tabular-nums">฿{formatMoney(line.discount)}</span>
            ),
            align: 'right',
            width: '100px',
          },
          {
            header: 'ค่าเบี้ยปรับ',
            render: (line) => (
              <span className="text-slate-500 text-right tabular-nums">฿{formatMoney(line.fine_amount)}</span>
            ),
            align: 'right',
            width: '110px',
          },
          {
            header: 'ส่วนลดเบี้ยปรับ',
            render: (line) => (
              <span className="text-slate-500 text-right tabular-nums">฿{formatMoney(line.fine_discount)}</span>
            ),
            align: 'right',
            width: '120px',
          },
          {
            header: 'ภาษีหัก ณ ที่จ่าย',
            render: (line) => (
              <span className="text-slate-500 text-right tabular-nums">฿{formatMoney(line.withholding_tax)}</span>
            ),
            align: 'right',
            width: '130px',
          },
          {
            header: 'ยอดรับสุทธิ',
            render: (line) => (
              <span className="font-black text-primary-600 text-right tabular-nums">
                ฿{formatMoney(line.net)}
              </span>
            ),
            align: 'right',
            width: '120px',
          },
        ]}
      />
    </div>
  )
}
