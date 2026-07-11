import { FaTrash, FaPlus } from 'react-icons/fa6';
import { TbAlertTriangle, TbInfoCircle } from 'react-icons/tb';
import type {
  ContractFormSet,
  ContractPaymentItem,
  SalesInstallmentContractFormData,
} from '../contractFormTypes';

type FinanceTabProps = {
  formData: SalesInstallmentContractFormData;
  set: ContractFormSet;
  paymentItems: ContractPaymentItem[];
  updatePaymentItem: (idx: number, key: string, val: string | number | boolean) => void;
};

export const FinanceTab = ({ formData, set, paymentItems, updatePaymentItem }: FinanceTabProps) => (
  <div className="space-y-4 pt-6 border-t border-gray-200 pb-6 mb-6 border-b">
    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
      <TbInfoCircle className="text-blue-500 mt-0.5 flex-shrink-0" size={20} />
      <div>
        <h4 className="text-sm font-bold text-blue-900">แจ้งให้ Cashier ทราบ</h4>
        <p className="text-sm text-blue-700 mt-1">
          โปรดบันทึกรายการที่ต้องเก็บเงินจากลูกค้า เพื่อให้เจ้าหน้าที่การเงิน (Cashier) รับทราบและดำเนินการต่อ
        </p>
      </div>
    </div>

    <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            {['ชำระค่า', 'รายการชำระ', 'มีภาษี', 'จำนวนเงิน', 'ส่วนลด', ''].map((h) => (
              <th key={h} className="px-4 py-3 text-left font-bold text-gray-600 whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {(formData.paymentItems ?? paymentItems ?? []).length === 0 ? (
            <tr>
              <td colSpan={6} className="py-12 text-center text-gray-400">
                <p className="text-sm font-medium">ยังไม่มีรายการเก็บเงิน</p>
              </td>
            </tr>
          ) : (
            (formData.paymentItems ?? paymentItems ?? []).map((row, idx) => (
              <tr key={row.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-3 py-2 w-48">
                  <input
                    type="text"
                    className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 font-normal"
                    placeholder="ชำระค่า..."
                    value={row.paidBy}
                    onChange={(e) => updatePaymentItem(idx, 'paidBy', e.target.value)}
                  />
                </td>
                <td className="px-3 py-2 min-w-[200px]">
                  <input
                    type="text"
                    className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 font-normal"
                    placeholder="รายการ..."
                    value={row.label}
                    onChange={(e) => updatePaymentItem(idx, 'label', e.target.value)}
                  />
                </td>
                <td className="px-3 py-2 text-center w-24">
                  <input
                    type="checkbox"
                    checked={row.hasTax}
                    className="w-4 h-4 accent-cyan-600 cursor-pointer"
                    onChange={(e) => updatePaymentItem(idx, 'hasTax', e.target.checked)}
                  />
                </td>
                <td className="px-3 py-2 w-36">
                  <input
                    type="text"
                    placeholder="0.00"
                    className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 text-right font-normal placeholder:text-gray-300"
                    value={row.amount === 0 ? '' : row.amount}
                    onChange={(e) =>
                      updatePaymentItem(idx, 'amount', Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0)
                    }
                  />
                </td>
                <td className="px-3 py-2 w-36">
                  <input
                    type="text"
                    placeholder="0.00"
                    className="w-full bg-transparent border border-gray-200 rounded-md px-2 py-1.5 text-sm outline-none focus:border-cyan-500 text-right font-normal placeholder:text-gray-300"
                    value={row.discount === 0 ? '' : row.discount}
                    onChange={(e) =>
                      updatePaymentItem(idx, 'discount', Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0)
                    }
                  />
                </td>
                <td className="px-3 py-2 text-center w-12">
                  <button
                    type="button"
                    onClick={() =>
                      set({
                        paymentItems: (formData.paymentItems ?? []).filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                  >
                    <FaTrash className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
        {(formData.paymentItems ?? []).length > 0 && (
          <tfoot className="bg-gray-50 border-t border-gray-200">
            <tr>
              <td colSpan={3} className="px-4 py-3 text-sm font-bold text-gray-500 text-right uppercase tracking-wide">ยอดรวมชำระ</td>
              <td className="px-4 py-3 text-sm font-black text-gray-800 tabular-nums text-right">
                ฿{((formData.paymentItems ?? []).reduce((s, r) => s + (r.amount - r.discount), 0)).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
              </td>
              <td colSpan={2} />
            </tr>
          </tfoot>
        )}
      </table>
    </div>

    <div className="flex items-center gap-2 mt-2">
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
        className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-300 text-gray-700 text-sm font-bold rounded hover:bg-gray-50 transition-colors shadow-sm"
      >
        <FaPlus className="w-3.5 h-3.5" /> เพิ่มรายการ
      </button>
    </div>

    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 mt-8">
      <TbAlertTriangle className="text-amber-500 mt-0.5 flex-shrink-0" size={20} />
      <div>
        <h4 className="text-sm font-bold text-amber-900">ข้อควรระวังก่อนบันทึก</h4>
        <p className="text-sm text-amber-700 mt-1">
          โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าให้ครบถ้วนและถูกต้องก่อนยืนยัน{' '}
          <span className="font-bold underline text-amber-900">หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้</span>
        </p>
      </div>
    </div>
  </div>
);
