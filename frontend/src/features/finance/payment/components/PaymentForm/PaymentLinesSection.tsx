import { TbFileInvoice, TbPlus, TbTrash } from 'react-icons/tb'
import { SectionTitle } from '@/components'
import { BodyText } from '@/components/data-display/Typography'
import { formatMoney } from '../../constants'
import type { PaymentFormState } from '../../hooks/usePaymentForm'
import type { PaymentLine } from '../../type'

const inputCls =
  'w-full h-8 px-2 text-xs border border-gray-200 rounded-lg outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-500/10 bg-white'

const TH =
  'px-3 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wide bg-gray-50 border-b border-r border-gray-200 last:border-r-0 whitespace-nowrap'
const TD = 'px-3 py-2 text-xs border-r border-gray-100 last:border-r-0 align-middle'

/** ตารางชำระค่างวด + แถว key-in ด้านบนหัวตาราง */
export const PaymentLinesSection = ({ formState }: { formState: PaymentFormState }) => {
  const {
    formData,
    grandNet,
    newLine,
    setNewLineField,
    addPaymentLine,
    removePaymentLine,
  } = formState

  const lines = formData.payment_lines

  const totalPaid = lines.reduce((sum, line) => sum + line.amount_paid, 0)
  const totalDiscount = lines.reduce((sum, line) => sum + line.discount, 0)
  const totalFine = lines.reduce((sum, line) => sum + line.fine_amount, 0)
  const totalFineDiscount = lines.reduce((sum, line) => sum + line.fine_discount, 0)
  const totalWht = lines.reduce((sum, line) => sum + line.withholding_tax, 0)

  const handleAddKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      void addPaymentLine()
    }
  }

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

      <section className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg shrink-0 bg-primary-50 text-primary-500">
            <TbFileInvoice size={22} />
          </div>
          <div>
            <SectionTitle as="h3" className="text-base font-semibold leading-tight text-gray-900">
              ชำระค่า รับชำระค่างวด
            </SectionTitle>
            <BodyText className="text-xs font-normal text-gray-400 mt-0.5 tracking-wide">
              INSTALLMENT PAYMENT LINES
            </BodyText>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse">
            <thead>
              {/* แถว key-in — อยู่เหนือหัวคอลัมน์ */}
              <tr className="bg-white border-b border-gray-100" onKeyDown={handleAddKeyDown}>
                <td className={`${TD} w-[50px] text-center`}>
                  <button
                    type="button"
                    onClick={() => void addPaymentLine()}
                    title="เพิ่มรายการ"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary-500 text-white hover:bg-primary-600 active:scale-95 transition-all"
                  >
                    <TbPlus size={16} />
                  </button>
                </td>
                <td className={`${TD} w-[72px]`}>
                  <input
                    type="text"
                    value={newLine.pay_item_code}
                    onChange={(e) => setNewLineField('pay_item_code', e.target.value)}
                    placeholder="รหัส"
                    className={`${inputCls} font-mono text-center`}
                    aria-label="รหัส"
                  />
                </td>
                <td className={`${TD} min-w-[160px]`}>
                  <input
                    type="text"
                    value={newLine.description}
                    onChange={(e) => setNewLineField('description', e.target.value)}
                    placeholder="ชำระค่า"
                    className={inputCls}
                    aria-label="ชำระค่า"
                  />
                </td>
                <td colSpan={5} className={TD} />
              </tr>

              <tr>
                <th className={`${TH} text-center w-[50px]`}>ลำดับ</th>
                <th className={`${TH} text-center w-[72px]`}>รหัส</th>
                <th className={`${TH} text-left min-w-[160px]`}>ชำระค่า</th>
                <th className={`${TH} text-right w-[110px]`}>จำนวนชำระ</th>
                <th className={`${TH} text-right w-[100px]`}>ส่วนลด</th>
                <th className={`${TH} text-right w-[110px]`}>ค่าเบี้ยปรับ</th>
                <th className={`${TH} text-right w-[120px]`}>ส่วนลดเบี้ยปรับ</th>
                <th className={`${TH} text-right w-[130px]`}>ภาษีหัก ณ ที่จ่าย</th>
                <th className={`${TH} text-right w-[120px]`}>ยอดรับสุทธิ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {lines.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-10 text-center text-sm text-gray-400 bg-gray-50/50">
                    ยังไม่มีรายการ — เลือกจาก AD หรือกรอกรหัส/ชำระค่าแล้วกด +
                  </td>
                </tr>
              ) : (
                lines.map((line, index) => (
                  <PaymentLineRow
                    key={line.id}
                    line={line}
                    index={index}
                    onRemove={() => removePaymentLine(line.id)}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

const PaymentLineRow = ({
  line,
  index,
  onRemove,
}: {
  line: PaymentLine
  index: number
  onRemove: () => void
}) => (
  <tr className="even:bg-slate-50/50 hover:bg-primary-50/30 transition-colors group">
    <td className={`${TD} text-center text-slate-400`}>
      <div className="flex items-center justify-center gap-1">
        <span>{index + 1}</span>
        <button
          type="button"
          onClick={onRemove}
          title="ลบรายการ"
          className="opacity-0 group-hover:opacity-100 p-1 rounded text-rose-500 hover:bg-rose-50 transition-all"
        >
          <TbTrash size={14} />
        </button>
      </div>
    </td>
    <td className={`${TD} text-center font-mono font-semibold text-slate-700`}>
      {line.pay_item_code || '—'}
    </td>
    <td className={`${TD} text-slate-700`}>{line.description || '—'}</td>
    <td className={`${TD} text-right font-black text-slate-900 tabular-nums`}>
      ฿{formatMoney(line.amount_paid)}
    </td>
    <td className={`${TD} text-right text-slate-500 tabular-nums`}>฿{formatMoney(line.discount)}</td>
    <td className={`${TD} text-right text-slate-500 tabular-nums`}>฿{formatMoney(line.fine_amount)}</td>
    <td className={`${TD} text-right text-slate-500 tabular-nums`}>฿{formatMoney(line.fine_discount)}</td>
    <td className={`${TD} text-right text-slate-500 tabular-nums`}>฿{formatMoney(line.withholding_tax)}</td>
    <td className={`${TD} text-right font-black text-primary-600 tabular-nums`}>
      ฿{formatMoney(line.net)}
    </td>
  </tr>
)
