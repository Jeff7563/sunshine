import { TbCalendar, TbCalculator, TbHierarchy2 } from 'react-icons/tb'
import DatePicker from '@/components/forms/DatePicker'
import Button from '@/components/forms/Button'
import { formatMoney } from '../../constants'
import type { UseOutstandingContractReturn } from '../../hooks/useOutstandingContract'
import { ReadOnlyField, ReadOnlyFieldRedLabel, SectionBlock } from '../shared'

interface ContractDetailsTabProps {
  state: UseOutstandingContractReturn
}

const ContractDetailsTab = ({ state }: ContractDetailsTabProps) => {
  const { contractDetails, hasSearched, updateContractDetails } = state

  if (!hasSearched || !contractDetails) {
    return (
      <div className="px-6 py-16 text-center text-gray-400 text-sm">
        กรุณาสอบถามข้อมูลจากแท็บ &quot;ยอดค้างชำระ&quot; ก่อน
      </div>
    )
  }

  const d = contractDetails

  return (
    <>
      <fieldset className="p-6 pb-4 flex flex-col gap-4 shrink-0 border-b border-zinc-100">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-zinc-600 shrink-0">ณ. วันที่</span>
          <div className="w-44">
            <DatePicker
              value={d.as_of_date}
              onChange={(val) => updateContractDetails({ as_of_date: val })}
            />
          </div>
        </div>
      </fieldset>

      <SectionBlock title="รายละเอียดสัญญา">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <ReadOnlyField label="เลขที่สัญญา" value={d.contract_no} />
          <ReadOnlyField label="สาขา" value={d.branch} />
          <ReadOnlyField label="วันทำสัญญา" value={d.contract_date} />
          <ReadOnlyField label="ราคาขาย" value={formatMoney(d.selling_price)} />
          <ReadOnlyField label="ชำระแล้ว" value={formatMoney(d.paid_amount)} />
          <ReadOnlyField label="ล/น คงเหลือ" value={formatMoney(d.remaining_balance)} highlight />
          <ReadOnlyField label="ราคาจัดเช่าซื้อ" value={formatMoney(d.hire_purchase_price)} />
          <ReadOnlyField label="ราคาเช่าซื้อ" value={formatMoney(d.hire_purchase_price_alt)} />
          <ReadOnlyField label="อัตราดอกเบี้ย" value={d.interest_rate} />
          <ReadOnlyField label="เช็คเรียกเก็บ" value={formatMoney(d.cheque_collection)} />
          <ReadOnlyField label="วันชำระล่าสุด" value={d.last_payment_date} />
          <ReadOnlyField label="จ.น เงินชำระล่าสุด" value={formatMoney(d.last_payment_amount)} />
          <ReadOnlyField label="เงินดาวน์" value={formatMoney(d.down_payment)} />
          <ReadOnlyField label="ชำระดาวน์แล้ว" value={formatMoney(d.down_payment_paid)} />
          <ReadOnlyField label="ค้างชำระดาวน์" value={formatMoney(d.outstanding_down_payment)} />
          <ReadOnlyField label="ค้างค่างวด" value={formatMoney(d.outstanding_installment_amount)} highlight />
          <div className="flex flex-col gap-1 min-w-0">
            <label className="text-xs font-medium text-gray-600">ค้างงวดที่</label>
            <div className="flex items-center gap-2">
              <div className="flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm min-h-[42px] w-16 justify-center">
                {d.outstanding_from_installment}
              </div>
              <span className="text-xs text-zinc-500">ถึง</span>
              <div className="flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm min-h-[42px] w-16 justify-center">
                {d.outstanding_to_installment}
              </div>
            </div>
          </div>
          <ReadOnlyField label="ค้างงวด" value={d.outstanding_installments} highlight />
          <ReadOnlyFieldRedLabel label="ถึงงวดที่" value={d.outstanding_to_installment} />
          <ReadOnlyFieldRedLabel label="จ.น. เงินค่างวด" value={formatMoney(d.installment_amount)} />
          <ReadOnlyField label="รายงาน ณ. วันที่" value={d.report_as_of_date} />
          <ReadOnlyField label="วันครบกำหนด" value={d.due_date} />
          <ReadOnlyField label="ค้างค่าอื่นๆ" value={formatMoney(d.other_outstanding)} />
          <ReadOnlyField label="วันหมดอายุทะเบียน" value={d.registration_expiry_date} />
          <ReadOnlyField label="สถานะสัญญา" value={d.contract_status} />
          <ReadOnlyField label="จ.น งวดทั้งหมด" value={d.total_installments} />
          <ReadOnlyField label="วิธีคำนวณเบี้ยปรับ" value={d.penalty_calc_method} />
          <ReadOnlyField label="วิธีชำระค่างวด" value={d.payment_method} />
          <ReadOnlyField label="วิธีคำนวณส่วนลดตัดสด" value={d.cash_discount_calc_method} />
          <div className="flex flex-col gap-1 min-w-0">
            <label className="text-xs font-medium text-gray-600">อัตราเบี้ยปรับล่าช้า</label>
            <div className="flex items-center gap-2">
              <div className="flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm min-h-[42px] w-16 justify-end">
                {d.late_penalty_rate}
              </div>
              <span className="text-xs text-zinc-500">%</span>
            </div>
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <label className="text-xs font-medium text-gray-600">ล่าช้าได้ไม่เกิน</label>
            <div className="flex items-center gap-2">
              <div className="flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm min-h-[42px] w-16 justify-end">
                {d.allowed_delay_days}
              </div>
              <span className="text-xs text-zinc-500">วัน</span>
            </div>
          </div>
          <ReadOnlyField label="ที่อยู่ที่ใช้พิมพ์สัญญา" value={d.contract_print_address} />
          <ReadOnlyField label="พนักงานสินเชื่อ" value={d.credit_officer} />
          <ReadOnlyField label="Billcoll" value={d.bill_collector} />
          <ReadOnlyField label="Checker" value={d.checker} />
          <ReadOnlyField label="เกรดสัญญา" value={d.contract_grade} />
          <ReadOnlyField label="Userid" value={d.user_id} />
          <ReadOnlyField label="พนักงานขาย" value={d.salesperson} />
          <ReadOnlyField label="วันที่ยึดสินค้า" value={d.seizure_date} />
        </div>

        <div className="mt-6 pt-4 border-t border-zinc-100">
          <label className="block text-sm font-semibold text-zinc-600 mb-2">หมายเหตุ</label>
          <textarea
            readOnly
            value={d.remarks}
            rows={3}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-gray-50 resize-none"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-3 mt-6 pt-4 border-t border-zinc-100">
          <Button variant="outline" icon={TbCalendar}>ตารางค่างวด</Button>
          <Button variant="outline" icon={TbCalculator}>ส่วนลดตัดสด</Button>
          <Button variant="outline" icon={TbHierarchy2}>ตารางดาวน์</Button>
        </div>
      </SectionBlock>
    </>
  )
}

export default ContractDetailsTab
