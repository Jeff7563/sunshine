import { useState } from 'react'
import { MdOutlinePayment } from 'react-icons/md'
import { StepFormLayout } from '@/components'
import { SalesStickyFormHeader } from '@/features/sales/components'
import { FormField as Field, InputField, LookupModal } from '@/components/forms'
import DocDatePicker from '@/components/forms/DocDatePicker'
import { Alert } from '@/utils/alerts/sweetalert'
import { useSetupBranch } from '@/features/parameters/setup-organization/branch'
import { MOCK_CUSTOMERS } from '../../constants'

import type { PaymentViewMode } from '../../view/controller'
import { PaymentToolsButtons } from './PaymentToolsButtons'

interface OtherDebtorFormProps {
  onBack: () => void
  onSave?: (data: any) => void
  onNavigate?: (mode: PaymentViewMode) => void
}

export const OtherDebtorForm = ({ onBack, onSave, onNavigate }: OtherDebtorFormProps) => {
  const { items: branches } = useSetupBranch()
  
  // Form State
  const [branchCode, setBranchCode] = useState('')
  const [branchName, setBranchName] = useState('')
  const [debtorType, setDebtorType] = useState('ลูกหนี้อื่นๆ')
  const [customerId, setCustomerId] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [recordDate, setRecordDate] = useState(new Date().toISOString().split('T')[0] ?? '')
  const [documentNo, setDocumentNo] = useState('')
  const [amount, setAmount] = useState<number>(0)
  const [remarks, setRemarks] = useState('')

  // Lookup Modals State
  const [isBranchLookupOpen, setIsBranchLookupOpen] = useState(false)
  const [isCustomerLookupOpen, setIsCustomerLookupOpen] = useState(false)

  const branchOptions = branches.map((b) => ({
    code: b.og_branch_code || String(b.og_branch_id),
    name: b.og_branch_name,
    id: String(b.og_branch_id),
  }))

  const handleSaveForm = async () => {
    if (!branchCode) {
      await Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุรหัสสาขา')
      return
    }
    if (!customerId) {
      await Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุรหัสลูกค้า')
      return
    }
    if (amount <= 0) {
      await Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุยอดตั้งลูกหนี้ที่ถูกต้อง')
      return
    }

    const payload = {
      branchCode,
      branchName,
      debtorType,
      customerId,
      customerName,
      recordDate,
      documentNo,
      amount,
      remarks,
    }

    if (onSave) {
      onSave(payload)
    } else {
      await Alert.success('บันทึกสำเร็จ', 'บันทึกตั้งลูกหนี้อื่นเรียบร้อยแล้ว')
      onBack()
    }
  }

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <StepFormLayout
        collapsibleSidebar={true}
        tools={
          onNavigate ? (
            <PaymentToolsButtons
              onOpenDeposit={() => onNavigate('deposit_form')}
              onOpenOtherDebtor={() => onNavigate('other_debtor_form')}
              onOpenAd={() => onNavigate('form')}
              onOpenPayment={() => onNavigate('form')}
              onOpenOutstanding={() => onNavigate('form')}
              onOpenVat={() => onNavigate('form')}
              onOpenTaxInvoice={() => onNavigate('form')}
              activeTool="other_debtor"
            />
          ) : undefined
        }
        header={
          <SalesStickyFormHeader
            title="บันทึกตั้งลูกหนี้อื่น"
            icon={MdOutlinePayment}
            onBack={onBack}
            onCancel={onBack}
            newLabel="บันทึก"
            docNo={documentNo || 'รอสร้างอัตโนมัติ'}
            docLabel="เลขที่เอกสาร"
            recorderName="System User"
            recordDate={recordDate}
            saveLabel="บันทึก"
            notifySave={{
              triggerId: 'btn-other-debtor-save',
              editingId: null,
              onCancel: onBack,
              onSubmit: handleSaveForm,
              formData: { documentNo }
            }}
          />
        }
      >
        <div className="flex flex-col gap-6 bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
          {/* Section 1: Main Fields */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <Field label="รหัสสาขา" className="col-span-12 md:col-span-4" required>
              <div className="flex gap-2">
                <div className="w-2/5">
                  <InputField
                    hideLabel
                    value={branchCode}
                    placeholder="รหัสสาขา"
                    readOnly
                    onClick={() => setIsBranchLookupOpen(true)}
                  />
                </div>
                <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
                  {branchName || '—'}
                </div>
              </div>
            </Field>

            <Field label="ประเภทลูกหนี้" className="col-span-12 md:col-span-4">
              <select
                value={debtorType}
                onChange={(e) => setDebtorType(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 shadow-sm text-sm focus:border-primary-500 outline-none"
              >
                <option value="ลูกหนี้ค่าบริการ">ลูกหนี้ค่าบริการ</option>
                <option value="ลูกหนี้ค่าปรับ">ลูกหนี้ค่าปรับ</option>
                <option value="ลูกหนี้อื่นๆ">ลูกหนี้อื่นๆ</option>
              </select>
            </Field>

            <Field label="รหัสลูกค้า" className="col-span-12 md:col-span-4" required>
              <div className="flex gap-2">
                <div className="w-2/5">
                  <InputField
                    hideLabel
                    value={customerId}
                    placeholder="รหัสลูกค้า"
                    readOnly
                    onClick={() => setIsCustomerLookupOpen(true)}
                  />
                </div>
                <div className="flex-1 flex items-center px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 truncate min-h-[42px]">
                  {customerName || '—'}
                </div>
              </div>
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <Field label="วันที่บันทึก" className="col-span-12 md:col-span-4">
              <DocDatePicker value={recordDate} onChange={setRecordDate} />
            </Field>

            <Field label="เลขที่เอกสารอ้างอิง" className="col-span-12 md:col-span-4">
              <InputField
                hideLabel
                value={documentNo}
                onChange={(e) => setDocumentNo(e.target.value)}
                placeholder="ระบุเลขที่เอกสารอ้างอิง"
              />
            </Field>

            <Field label="ชื่อ-นามสกุลลูกค้า" className="col-span-12 md:col-span-4">
              <InputField
                hideLabel
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="ชื่อ-นามสกุล"
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <Field label="ยอดตั้งลูกหนี้ (บาท)" className="col-span-12 md:col-span-4" required>
              <InputField
                hideLabel
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                placeholder="0.00"
              />
            </Field>

            <Field label="รายละเอียด / หมายเหตุ" className="col-span-12 md:col-span-8">
              <InputField
                hideLabel
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="ระบุรายละเอียดเพิ่มเติม"
              />
            </Field>
          </div>
        </div>
      </StepFormLayout>

      {/* Lookups */}
      <LookupModal
        open={isBranchLookupOpen}
        title="เลือกสาขา"
        columns={[
          { key: 'code', label: 'รหัสสาขา', width: '120px' },
          { key: 'name', label: 'ชื่อสาขา', width: '320px' },
        ]}
        data={branchOptions}
        onClose={() => setIsBranchLookupOpen(false)}
        onSelect={(row) => {
          setBranchCode(String(row.code))
          setBranchName(String(row.name))
          setIsBranchLookupOpen(false)
        }}
        selectOnRowClick
      />

      <LookupModal
        open={isCustomerLookupOpen}
        title="เลือกลูกค้า"
        columns={[
          { key: 'code', label: 'รหัสลูกค้า', width: '160px' },
          { key: 'name', label: 'ชื่อลูกค้า', width: '320px' },
        ]}
        data={MOCK_CUSTOMERS}
        onClose={() => setIsCustomerLookupOpen(false)}
        onSelect={(row) => {
          setCustomerId(String(row.code))
          setCustomerName(String(row.name))
          setIsCustomerLookupOpen(false)
        }}
        selectOnRowClick
      />
    </div>
  )
}
