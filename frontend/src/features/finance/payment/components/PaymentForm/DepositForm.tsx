import { useState, useEffect } from 'react'
import { MdOutlinePayment } from 'react-icons/md'
import { TbPlus, TbTrash } from 'react-icons/tb'
import { StepFormLayout } from '@/components'
import { SalesStickyFormHeader } from '@/features/sales/components'
import { FormField as Field, InputField, LookupModal } from '@/components/forms'
import DatePicker from '@/components/forms/DatePicker'
import DocDatePicker from '@/components/forms/DocDatePicker'
import { Alert } from '@/utils/alerts/sweetalert'
import { useSetupBranch } from '@/features/parameters/setup-organization/branch'
import { MOCK_CUSTOMERS } from '../../constants'

interface SparePartItem {
  id: number
  code: string
  name: string
  qty: number
  price: number
  total: number
}

import type { PaymentViewMode } from '../../view/controller'
import { PaymentToolsButtons } from './PaymentToolsButtons'

interface DepositFormProps {
  onBack: () => void
  onSave?: (data: any) => void
  onNavigate?: (mode: PaymentViewMode) => void
}

export const DepositForm = ({ onBack, onSave, onNavigate }: DepositFormProps) => {
  const { items: branches } = useSetupBranch()
  
  // Form State
  const [branchCode, setBranchCode] = useState('')
  const [branchName, setBranchName] = useState('')
  const [saleType, setSaleType] = useState('เช่าซื้อ')
  const [customerId, setCustomerId] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [depositDate, setDepositDate] = useState(new Date().toISOString().split('T')[0] ?? '')
  const [contractNo, setContractNo] = useState('')
  const [depositNo, setDepositNo] = useState('')
  
  // Payment For Selection (4 Choices)
  const [paymentFor, setPaymentFor] = useState('มัดจำอะไหล่')
  
  // Tax Invoice checkboxes & fields
  const [hasTaxInvoiceNo, setHasTaxInvoiceNo] = useState(false)
  const [taxInvoiceNo, setTaxInvoiceNo] = useState('')
  const [hasTaxInvoiceDate, setHasTaxInvoiceDate] = useState(false)
  const [taxInvoiceDate, setTaxInvoiceDate] = useState(new Date().toISOString().split('T')[0] ?? '')
  
  // VAT Choice
  const [vatType, setVatType] = useState<'มี VAT' | 'ไม่มี VAT'>('มี VAT')
  const [vatRate, setVatRate] = useState<number>(7)
  const [totalAmount, setTotalAmount] = useState<number>(0)
  const [preTaxAmount, setPreTaxAmount] = useState<number>(0)
  const [vatAmount, setVatAmount] = useState<number>(0)
  
  // Spare Parts Table State
  const [spareParts, setSpareParts] = useState<SparePartItem[]>([])

  // Lookup Modals State
  const [isBranchLookupOpen, setIsBranchLookupOpen] = useState(false)
  const [isCustomerLookupOpen, setIsCustomerLookupOpen] = useState(false)

  const branchOptions = branches.map((b) => ({
    code: b.og_branch_code || String(b.og_branch_id),
    name: b.og_branch_name,
    id: String(b.og_branch_id),
  }))

  // Auto calculate total amount from spare parts
  useEffect(() => {
    if (spareParts.length > 0) {
      const sum = spareParts.reduce((acc, item) => acc + item.total, 0)
      setTotalAmount(sum)
    }
  }, [spareParts])

  // Recalculate Pre-Tax and VAT
  useEffect(() => {
    if (vatType === 'มี VAT') {
      const vat = (totalAmount * vatRate) / (100 + vatRate)
      setVatAmount(Number(vat.toFixed(2)))
      setPreTaxAmount(Number((totalAmount - vat).toFixed(2)))
    } else {
      setVatAmount(0)
      setPreTaxAmount(totalAmount)
    }
  }, [totalAmount, vatType, vatRate])

  const handleAddSparePart = () => {
    const newItem: SparePartItem = {
      id: Date.now(),
      code: '',
      name: '',
      qty: 1,
      price: 0,
      total: 0,
    }
    setSpareParts((prev) => [...prev, newItem])
  }

  const handleUpdateSparePart = (id: number, key: keyof SparePartItem, value: any) => {
    setSpareParts((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        const updated = { ...item, [key]: value }
        if (key === 'qty' || key === 'price') {
          updated.total = Number(updated.qty) * Number(updated.price)
        }
        return updated
      })
    )
  }

  const handleRemoveSparePart = (id: number) => {
    setSpareParts((prev) => prev.filter((item) => item.id !== id))
  }

  const handleSaveForm = async () => {
    if (!branchCode) {
      await Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุรหัสสาขา')
      return
    }
    if (!customerId) {
      await Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุรหัสลูกค้า')
      return
    }
    if (totalAmount <= 0) {
      await Alert.warning('ข้อมูลไม่ครบ', 'กรุณาระบุราคาขายหรือรายการในตาราง')
      return
    }

    const payload = {
      branchCode,
      branchName,
      saleType,
      customerId,
      customerName,
      depositDate,
      contractNo,
      depositNo,
      paymentFor,
      taxInvoiceNo: hasTaxInvoiceNo ? taxInvoiceNo : '',
      taxInvoiceDate: hasTaxInvoiceDate ? taxInvoiceDate : '',
      vatType,
      vatRate,
      preTaxAmount,
      vatAmount,
      totalAmount,
      spareParts,
    }

    if (onSave) {
      onSave(payload)
    } else {
      await Alert.success('บันทึกสำเร็จ', 'บันทึกรับเงินมัดจำจากลูกหนี้เรียบร้อยแล้ว')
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
              activeTool="deposit"
            />
          ) : undefined
        }
        header={
          <SalesStickyFormHeader
            title="บันทึกรับเงินมัดจำจากลูกหนี้"
            icon={MdOutlinePayment}
            onBack={onBack}
            onCancel={onBack}
            newLabel="บันทึก"
            docNo={depositNo || 'รอสร้างอัตโนมัติ'}
            docLabel="เลขที่ใบมัดจำ"
            recorderName="System User"
            recordDate={depositDate}
            saveLabel="บันทึก"
            notifySave={{
              triggerId: 'btn-deposit-save',
              editingId: null,
              onCancel: onBack,
              onSubmit: handleSaveForm,
              formData: { depositNo }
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

            <Field label="ประเภทการขาย" className="col-span-12 md:col-span-4">
              <select
                value={saleType}
                onChange={(e) => setSaleType(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-lg px-4 py-2.5 shadow-sm text-sm focus:border-primary-500 outline-none"
              >
                <option value="เช่าซื้อ">เช่าซื้อ</option>
                <option value="ขายสด">ขายสด</option>
                <option value="ซ่อมบริการ">ซ่อมบริการ</option>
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
            <Field label="วันที่มัดจำ" className="col-span-12 md:col-span-3">
              <DocDatePicker value={depositDate} onChange={setDepositDate} />
            </Field>

            <Field label="เลขที่สัญญา" className="col-span-12 md:col-span-3">
              <InputField
                hideLabel
                value={contractNo}
                onChange={(e) => setContractNo(e.target.value)}
                placeholder="เลขที่สัญญา"
              />
            </Field>

            <Field label="ชื่อ-นามสกุล" className="col-span-12 md:col-span-3">
              <InputField
                hideLabel
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="ชื่อ-นามสกุล"
              />
            </Field>

            <Field label="เลขที่ใบมัดจำ" className="col-span-12 md:col-span-3">
              <InputField
                hideLabel
                value={depositNo}
                onChange={(e) => setDepositNo(e.target.value)}
                placeholder="เลขที่ใบมัดจำ"
              />
            </Field>
          </div>

          <hr className="border-gray-100" />

          {/* Section 2: Payment Type (4 options) */}
          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-3">
              รับชำระค่า
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {['มัดจำอะไหล่', 'มัดจำลูกหนี้อื่น', 'มัดจำป้ายแดง', 'มัดจำค่าบริการ'].map((option) => (
                <label
                  key={option}
                  className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                    paymentFor === option
                      ? 'border-primary-500 bg-primary-50/20 text-primary-900 font-semibold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentFor"
                    value={option}
                    checked={paymentFor === option}
                    onChange={(e) => setPaymentFor(e.target.value)}
                    className="text-primary-600 focus:ring-primary-500 border-slate-300"
                  />
                  <span className="text-sm">{option}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Warning Messages */}
          <div className="text-xs space-y-1 text-amber-600 font-medium">
            <p>* กรุณาไปรับชำระเงินมัดจำอะไหล่ที่ระบบการเงิน และอ้างถึงเงินมัดจำที่ระบบสต็อกอะไหล่ (ขายสินค้าหน้าร้าน)</p>
            <p>* กรุณาไปรับชำระเงินมัดจำลูกหนี้อื่นที่ระบบการเงิน</p>
          </div>

          <hr className="border-gray-100" />

          {/* Section 3: Tax Invoice Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-700 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasTaxInvoiceNo}
                  onChange={(e) => setHasTaxInvoiceNo(e.target.checked)}
                  className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                เลขที่ใบกำกับภาษี
              </label>
              <InputField
                hideLabel
                value={taxInvoiceNo}
                onChange={(e) => setTaxInvoiceNo(e.target.value)}
                placeholder="ระบุเลขที่ใบกำกับภาษี"
                disabled={!hasTaxInvoiceNo}
              />
            </div>

            <div className="flex flex-col gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-700 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasTaxInvoiceDate}
                  onChange={(e) => setHasTaxInvoiceDate(e.target.checked)}
                  className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                วันที่ใบกำกับภาษี
              </label>
              <div className={!hasTaxInvoiceDate ? 'pointer-events-none opacity-50' : ''}>
                <DatePicker value={taxInvoiceDate} onChange={setTaxInvoiceDate} />
              </div>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Section 4: VAT Options & Values */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-4 space-y-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
                ตัวเลือกภาษี
              </span>
              <div className="flex gap-4">
                {(['มี VAT', 'ไม่มี VAT'] as const).map((type) => (
                  <label
                    key={type}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 border rounded-xl cursor-pointer transition-all ${
                      vatType === type
                        ? 'border-primary-500 bg-primary-50/20 text-primary-700 font-semibold'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name="vatType"
                      value={type}
                      checked={vatType === type}
                      onChange={() => setVatType(type)}
                      className="text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              <Field label="อัตราภาษี (%)">
                <InputField
                  hideLabel
                  type="number"
                  value={vatRate}
                  onChange={(e) => setVatRate(Number(e.target.value))}
                  disabled={vatType === 'ไม่มี VAT'}
                />
              </Field>

              <Field label="มูลค่าก่อนภาษี">
                <InputField
                  hideLabel
                  type="number"
                  value={preTaxAmount}
                  readOnly
                  onChange={() => {}}
                />
              </Field>

              <Field label="ภาษีมูลค่าเพิ่ม">
                <InputField
                  hideLabel
                  type="number"
                  value={vatAmount}
                  readOnly
                  onChange={() => {}}
                />
              </Field>

              <Field label="มูลค่ารวมภาษี">
                <InputField
                  hideLabel
                  type="number"
                  value={totalAmount}
                  onChange={(e) => setTotalAmount(Number(e.target.value))}
                />
              </Field>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Section 5: Spare Parts Table */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-800 uppercase tracking-wide">
                รายการอะไหล่
              </h3>
              <button
                type="button"
                onClick={handleAddSparePart}
                className="flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-700 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg border border-primary-100 transition-all active:scale-95"
              >
                <TbPlus size={14} /> เพิ่มรายการ
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-semibold text-xs border-b border-slate-200">
                    <th className="px-4 py-3 text-left">รหัสอะไหล่</th>
                    <th className="px-4 py-3 text-left">ชื่ออะไหล่</th>
                    <th className="px-4 py-3 text-right w-24">จำนวน</th>
                    <th className="px-4 py-3 text-right w-36">ราคาขาย</th>
                    <th className="px-4 py-3 text-right w-36">รวม</th>
                    <th className="px-4 py-3 text-center w-12" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {spareParts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                        ไม่มีรายการอะไหล่ (กรุณากดปุ่มเพิ่มรายการเพื่อระบุอะไหล่)
                      </td>
                    </tr>
                  ) : (
                    spareParts.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        <td className="px-4 py-2">
                          <InputField
                            hideLabel
                            value={item.code}
                            onChange={(e) => handleUpdateSparePart(item.id, 'code', e.target.value)}
                            placeholder="รหัสอะไหล่"
                            className="h-8 text-xs"
                          />
                        </td>
                        <td className="px-4 py-2">
                          <InputField
                            hideLabel
                            value={item.name}
                            onChange={(e) => handleUpdateSparePart(item.id, 'name', e.target.value)}
                            placeholder="ชื่ออะไหล่"
                            className="h-8 text-xs"
                          />
                        </td>
                        <td className="px-4 py-2">
                          <InputField
                            hideLabel
                            type="number"
                            value={item.qty}
                            onChange={(e) => handleUpdateSparePart(item.id, 'qty', Number(e.target.value))}
                            className="h-8 text-xs text-right"
                          />
                        </td>
                        <td className="px-4 py-2">
                          <InputField
                            hideLabel
                            type="number"
                            value={item.price}
                            onChange={(e) => handleUpdateSparePart(item.id, 'price', Number(e.target.value))}
                            className="h-8 text-xs text-right"
                          />
                        </td>
                        <td className="px-4 py-2 text-right text-xs font-semibold text-slate-700 tabular-nums">
                          {item.total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-4 py-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveSparePart(item.id)}
                            className="text-rose-500 hover:text-rose-600 p-1 hover:bg-rose-50 rounded"
                          >
                            <TbTrash size={16} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {spareParts.length > 0 && (
                  <tfoot>
                    <tr className="bg-slate-50/80 font-bold border-t border-slate-200">
                      <td colSpan={4} className="px-4 py-3 text-slate-700 text-xs">
                        รวมทั้งหมด ({spareParts.length} รายการ)
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-primary-600 tabular-nums">
                        ฿{totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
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
