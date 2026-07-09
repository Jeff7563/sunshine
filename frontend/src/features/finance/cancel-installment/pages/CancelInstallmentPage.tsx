import { useState } from 'react'
import { MdOutlineCancel } from 'react-icons/md'
import { StepFormLayout } from '@/components'
import { SalesStickyFormHeader } from '@/features/sales/components'
import { FormField as Field, InputField, LookupModal } from '@/components/forms'
import DatePicker from '@/components/forms/DatePicker'
import { Alert } from '@/utils/alerts/sweetalert'
import { CancelInstallmentToolsButtons } from '../components/CancelInstallmentToolsButtons'

const CancelInstallmentPage = () => {
  const [isInquiryOpen, setIsInquiryOpen] = useState(false)

  const [formData, setFormData] = useState({
    payment_ref_no: '',
    payment_date: new Date().toISOString().split('T')[0] ?? '',
    receipt_no: '',
    receipt_date: new Date().toISOString().split('T')[0] ?? '',
    branch_code: '',
    branch_name: '',
    payment_method_code: '',
    payment_method_name: '',
    contract_no: '',
    customer_name: '',
    contract_branch: '',
    chassis_no: ''
  })

  const setField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const goBack = () => {
    window.history.back()
  }

  const handleCancelPayment = async () => {
    const result = await Alert.confirmDelete(
      'ต้องการยกเลิกการรับชำระนี้หรือไม่?',
      'ยืนยันการยกเลิกการรับชำระ',
    )
    if (result.isConfirmed) {
      await Alert.success('ยกเลิกแล้ว', 'ยกเลิกการรับชำระเรียบร้อยแล้ว')
    }
  }

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <StepFormLayout
        tools={<CancelInstallmentToolsButtons onInquiry={() => setIsInquiryOpen(true)} onCancelPayment={handleCancelPayment} />}
        header={
          <SalesStickyFormHeader
            title="ยกเลิกการรับค่างวด/ตัดสด"
            icon={MdOutlineCancel}
            onBack={goBack}
            onInquiry={() => setIsInquiryOpen(true)}
            onCancel={goBack}
            newLabel="เพิ่มรายการใหม่"
            docNo={formData.payment_ref_no || 'รอสร้างอัตโนมัติ'}
            docLabel="ใบรับชั่วคราว"
            recorderName="System User"
            recordDate={new Date().toISOString().split('T')[0]}
            saveLabel="บันทึก"
          />
        }
      >
        <div className="flex flex-col h-full bg-white relative rounded-xl shadow-sm border border-zinc-200">
          <fieldset className="p-6 pb-2 flex flex-col gap-4 shrink-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-12 space-y-4">
                
                <div className="grid grid-cols-12 gap-4 items-end">
                  <Field label="เลขที่ใบรับชั่วคราว" className="col-span-12 md:col-span-3">
                    <InputField hideLabel value={formData.payment_ref_no} onChange={(e) => setField('payment_ref_no', e.target.value)} />
                  </Field>
                  <Field label="วันที่รับเงิน" className="col-span-12 md:col-span-3" required>
                    <DatePicker value={formData.payment_date} onChange={(val) => setField('payment_date', val)} />
                  </Field>
                  <Field label="เลขที่ใบเสร็จ" className="col-span-12 md:col-span-3">
                    <InputField hideLabel value={formData.receipt_no} onChange={(e) => setField('receipt_no', e.target.value)} />
                  </Field>
                  <Field label="วันที่ใบเสร็จ" className="col-span-12 md:col-span-3" required>
                    <DatePicker value={formData.receipt_date} onChange={(val) => setField('receipt_date', val)} />
                  </Field>
                </div>

                <div className="grid grid-cols-12 gap-4 items-end">
                  <Field label="สาขาที่รับชำระ" className="col-span-12 md:col-span-4" required>
                    <div className="flex gap-2">
                      <div className="w-2/5">
                        <InputField hideLabel value={formData.branch_code} placeholder="รหัสสาขา" onChange={(e) => setField('branch_code', e.target.value)} />
                      </div>
                      <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
                        {formData.branch_name || '—'}
                      </div>
                    </div>
                  </Field>
                  <Field label="ชำระโดย" className="col-span-12 md:col-span-4" required>
                    <div className="flex gap-2">
                      <div className="w-2/5">
                        <InputField hideLabel value={formData.payment_method_code} placeholder="รหัส" onChange={(e) => setField('payment_method_code', e.target.value)} />
                      </div>
                      <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
                        {formData.payment_method_name || '—'}
                      </div>
                    </div>
                  </Field>
                  <Field label="เลขที่สัญญา" className="col-span-12 md:col-span-4" required>
                    <InputField hideLabel value={formData.contract_no} onChange={(e) => setField('contract_no', e.target.value)} />
                  </Field>
                </div>

                <div className="grid grid-cols-12 gap-4 items-end">
                  <Field label="ชื่อ-นามสกุล" className="col-span-12 md:col-span-4" required>
                    <InputField hideLabel value={formData.customer_name} onChange={(e) => setField('customer_name', e.target.value)} />
                  </Field>
                  <Field label="สาขาสัญญา" className="col-span-12 md:col-span-4" required>
                    <InputField hideLabel value={formData.contract_branch} onChange={(e) => setField('contract_branch', e.target.value)} />
                  </Field>
                  <Field label="เลขตัวถัง" className="col-span-12 md:col-span-4" required>
                    <InputField hideLabel value={formData.chassis_no} onChange={(e) => setField('chassis_no', e.target.value)} />
                  </Field>
                </div>
              </div>
            </div>
          </fieldset>

          <div className="border-t border-zinc-100 bg-gray-50/30">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-red-600 text-lg">*** รายการรับชำระที่ผ่านมา ***</h3>
              </div>
              <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-600 font-medium whitespace-nowrap">
                    <tr>
                      <th className="px-4 py-3 border-b">เลขที่ใบรับชั่วคราว</th>
                      <th className="px-4 py-3 border-b">วันที่รับชำระ</th>
                      <th className="px-4 py-3 border-b">ชำระค่า</th>
                      <th className="px-4 py-3 border-b">สถานะ</th>
                      <th className="px-4 py-3 border-b">วันยกเลิก</th>
                      <th className="px-4 py-3 border-b text-right">ยอดตัดลูกหนี้</th>
                      <th className="px-4 py-3 border-b text-right">ส่วนลด</th>
                      <th className="px-4 py-3 border-b text-right">ชำระเบี้ยปรับ</th>
                      <th className="px-4 py-3 border-b text-right">ส่วนลดเบี้ยปรับ</th>
                      <th className="px-4 py-3 border-b text-right">ยอดสุทธิ</th>
                      <th className="px-4 py-3 border-b">ชำระโดย</th>
                      <th className="px-4 py-3 border-b">TAXNO</th>
                      <th className="px-4 py-3 border-b text-right">F_PAR</th>
                      <th className="px-4 py-3 border-b text-right">F_PAY</th>
                      <th className="px-4 py-3 border-b text-right">L_PAR</th>
                      <th className="px-4 py-3 border-b text-right">L_PAY</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    <tr>
                      <td colSpan={16} className="px-4 py-8 text-center text-gray-400">
                        ไม่พบข้อมูลรายการรับชำระ
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>

        <LookupModal
          open={isInquiryOpen}
          onClose={() => setIsInquiryOpen(false)}
          title="สอบถามข้อมูล"
          columns={[
            { key: 'payment_ref_no', label: 'ใบรับชั่วคราว' },
            { key: 'receipt_no', label: 'เลขใบเสร็จ' },
            { key: 'customer_name', label: 'ชื่อ-นามสกุล' },
            { key: 'contract_no', label: 'เลขที่สัญญา' }
          ]}
          data={[]}
          onSelect={(row) => {
            console.log(row)
          }}
        />
      </StepFormLayout>
    </div>
  )
}

export default CancelInstallmentPage
