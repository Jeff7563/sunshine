import { FaTrash, FaPlus } from 'react-icons/fa6';
import { TbReportMoney } from 'react-icons/tb';
import { INST_TABLE_INPUT, INST_TAB_ROOT, INST_SECTION_TITLE } from '../installmentFormStyles';

export const FinanceTab = ({ formData, set, paymentItems, updatePaymentItem }: any) => (
  <div className={INST_TAB_ROOT}>
    <div className="flex items-center justify-between gap-3">
      <h3 className={`${INST_SECTION_TITLE} border-0 mb-0 pb-0 flex-1`}>
        <TbReportMoney className="text-slate-500" size={18} />
        สรุปรายการเก็บเงิน
      </h3>
      <button
        type="button"
        onClick={() =>
          set({
            paymentItems: [
              ...(formData.paymentItems || paymentItems || []),
              { id: Date.now(), paidBy: '', label: '', hasTax: false, amount: 0, discount: 0 },
            ],
          })
        }
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 text-white text-xs font-semibold rounded-lg hover:bg-gray-700 transition-colors shrink-0"
      >
        <FaPlus className="w-3 h-3" /> เพิ่มรายการ
      </button>
    </div>

    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            {['ชำระค่า', 'รายการชำระ', 'มีภาษี', 'จำนวนเงิน', 'ส่วนลด', ''].map((h) => (
              <th key={h} className="px-2 py-2 text-left text-xs font-semibold text-slate-600 tracking-wide whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {(formData.paymentItems ?? []).map((row: any, idx: number) => (
            <tr key={row.id} className="hover:bg-slate-50/60 group transition-colors bg-white">
              <td className="px-2 py-1.5">
                <input
                  type="text"
                  className={INST_TABLE_INPUT}
                  placeholder="ชำระค่า..."
                  value={row.paidBy}
                  onChange={(e) => updatePaymentItem(idx, 'paidBy', e.target.value)}
                />
              </td>
              <td className="px-2 py-1.5">
                <input
                  type="text"
                  className={INST_TABLE_INPUT}
                  placeholder="รายการ..."
                  value={row.label}
                  onChange={(e) => updatePaymentItem(idx, 'label', e.target.value)}
                />
              </td>
              <td className="px-2 py-1.5 text-center">
                <input
                  type="checkbox"
                  checked={row.hasTax}
                  className="w-3.5 h-3.5 accent-gray-800 cursor-pointer"
                  onChange={(e) => updatePaymentItem(idx, 'hasTax', e.target.checked)}
                />
              </td>
              <td className="px-2 py-1.5">
                <input
                  type="text"
                  className={`${INST_TABLE_INPUT} text-right`}
                  value={row.amount === 0 ? '' : row.amount}
                  placeholder="0.00"
                  onChange={(e) =>
                    updatePaymentItem(idx, 'amount', Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0)
                  }
                />
              </td>
              <td className="px-2 py-1.5">
                <input
                  type="text"
                  className={`${INST_TABLE_INPUT} text-right`}
                  value={row.discount === 0 ? '' : row.discount}
                  placeholder="0.00"
                  onChange={(e) =>
                    updatePaymentItem(idx, 'discount', Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0)
                  }
                />
              </td>
              <td className="px-2 py-1.5">
                <button
                  type="button"
                  onClick={() =>
                    set({
                      paymentItems: (formData.paymentItems ?? []).filter((_: any, i: number) => i !== idx),
                    })
                  }
                  className="opacity-0 group-hover:opacity-100 p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                  aria-label="ลบรายการ"
                >
                  <FaTrash className="w-3.5 h-3.5" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <p className="text-xs text-slate-400">
      โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าก่อนบันทึก หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้
    </p>
  </div>
);
