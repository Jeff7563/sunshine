/**
 * ============================================================
 * มุมมองแบบฟอร์ม
 * ============================================================
 * Form view for editing sales agent records with tabs
 */

import { useState, useRef, Dispatch, SetStateAction } from 'react';
import { TbReceipt2, TbUser, TbReportMoney, TbFileText, TbUserCircle, TbCalendarSearch, TbPrinter } from 'react-icons/tb';
import { FaFloppyDisk, FaArrowLeft, FaPlus, FaTrash } from 'react-icons/fa6';
import { PageHeader, LookupField, LookupModal, InquiryButton } from '../../../stock/components';
import { FormField as Field } from '@/components';
import { CollapsibleSection } from '../../components/SalesUI';
import { inputCls, readOnlyCls, fmt, calculateVAT, TAB_DEFINITIONS, TabKey } from './SalesAgent.constants';

interface FormViewProps {
  formData: any;
  setField: (key: string, value: any) => void;
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  editingId: number | null;
  inquiryRows: any[];
  selectedOrderId: number | null;
  activeBranches: any[];
  paymentItems: any[];
  importExcelRef: React.RefObject<HTMLInputElement>;
  handleExcelImportChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  // Modal states
  branchModalOpen: boolean;
  setBranchModalOpen: (open: boolean) => void;
  bookingModalOpen: boolean;
  setBookingModalOpen: (open: boolean) => void;
  quotationModalOpen: boolean;
  setQuotationModalOpen: (open: boolean) => void;
  customerModalOpen: boolean;
  setCustomerModalOpen: (open: boolean) => void;
  prefixModalOpen: boolean;
  setPrefixModalOpen: (open: boolean) => void;
  chassisModalOpen: boolean;
  setChassisModalOpen: (open: boolean) => void;
  licensePlateModalOpen: boolean;
  setLicensePlateModalOpen: (open: boolean) => void;
  paymentMethodModalOpen: boolean;
  setPaymentMethodModalOpen: (open: boolean) => void;
  salespersonModalOpen: boolean;
  setSalespersonModalOpen: (open: boolean) => void;
  salesActivityModalOpen: boolean;
  setSalesActivityModalOpen: (open: boolean) => void;
  referrerModalOpen: boolean;
  setReferrerModalOpen: (open: boolean) => void;
  // Lookup data
  branchLookupData: any[];
  bookingLookupData: any[];
  quotationLookupData: any[];
  customerLookupData: any[];
  prefixLookupData: any[];
  chassisLookupData: any[];
  licensePlateLookupData: any[];
  paymentMethodLookupData: any[];
  salespersonLookupData: any[];
  salesActivityLookupData: any[];
  referrerLookupData: any[];
  // Actions
  onSave: () => void;
  onBack: () => void;
  onNewRecord: () => void;
  onEdit: (id: number) => void;
}

/**
 * มุมมองแบบฟอร์มสำหรับแก้ไขบันทึกการขาย พร้อมแท็บสำหรับกลุ่มข้อมูลต่างๆ
 */
export const FormView = ({
  formData,
  setField,
  activeTab,
  setActiveTab,
  editingId,
  inquiryRows,
  selectedOrderId,
  activeBranches,
  paymentItems,
  importExcelRef,
  handleExcelImportChange,
  branchModalOpen,
  setBranchModalOpen,
  bookingModalOpen,
  setBookingModalOpen,
  customerModalOpen,
  setCustomerModalOpen,
  prefixModalOpen,
  setPrefixModalOpen,
  paymentMethodModalOpen,
  setPaymentMethodModalOpen,
  salespersonModalOpen,
  setSalespersonModalOpen,
  salesActivityModalOpen,
  setSalesActivityModalOpen,
  referrerModalOpen,
  setReferrerModalOpen,
  branchLookupData,
  bookingLookupData,
  customerLookupData,
  prefixLookupData,
  paymentMethodLookupData,
  salespersonLookupData,
  salesActivityLookupData,
  referrerLookupData,
  onSave,
  onBack,
  onNewRecord,
  onEdit,
}: FormViewProps) => {
  const tabs = TAB_DEFINITIONS(paymentItems.length);

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col h-full bg-white">
        {/* ─── แถบด้านบนที่ยึดตำแหน่ง ─── */}
        <div className="sticky top-0 z-80 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
          <div className="flex-1 flex items-center gap-3">
            {/* ปุ่มย้อนกลับและส่วนหัว */}
            <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
              <button
                onClick={onBack}
                className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"
              >
                <FaArrowLeft size={16} />
              </button>
              <PageHeader
                icon={TbReceipt2}
                title="บันทึกการขายเอเยนต์"
                breadcrumbs={[{ label: 'Sales' }, { label: 'Agent', active: true }]}
              />
            </div>

            {/* ปุ่มสร้างใหม่และสอบถาม */}
            <button
              type="button"
              onClick={onNewRecord}
              className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-semibold text-blue-700 flex items-center gap-2 transition-all active:scale-95"
            >
              <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-semibold text-[10px] text-blue-700 shadow-sm">
                +
              </div>
              เริ่มรายการใหม่
            </button>

            <InquiryButton
              title="สอบถามใบขายเอเยนต์"
              columns={[
                { key: 'saleDocumentNo', label: 'เลขที่เอกสาร', width: '160px' },
                { key: 'contract_date_display', label: 'วันทำสัญญา' },
                { key: 'full_name', label: 'ชื่อลูกค้า' },
                { key: 'productCode', label: 'รหัสสินค้า' },
              ]}
              data={inquiryRows}
              selectedRowId={selectedOrderId}
              selectOnRowClick
              onSelect={(row) => onEdit(row.id as number)}
              customTrigger={(onClick) => (
                <button
                  type="button"
                  onClick={onClick}
                  className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl hover:bg-indigo-50 bg-white text-[13px] font-semibold text-indigo-700 flex items-center gap-2 transition-all active:scale-95"
                >
                  <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-semibold text-[10px] text-indigo-500 shadow-sm">
                    ?
                  </div>
                  สอบถาม
                </button>
              )}
            />
          </div>

          {/* ข้อมูลเมตา */}
          <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm">
                <TbUserCircle size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">
                  ผู้บันทึก
                </span>
                <span className="text-[12px] font-semibold text-gray-700">
                  {(formData as any).created_by || '-'}
                </span>
              </div>
            </div>
            <div className="w-px h-6 bg-gray-200/50" />
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm">
                <TbCalendarSearch size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">
                  วันทำสัญญา
                </span>
                <span className="text-[12px] font-semibold text-gray-700">
                  {formData.contractDate || '-'}
                </span>
              </div>
            </div>
          </div>

          {/* ปุ่มการกระทำ */}
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex flex-col items-end mr-4">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">
                Document No.
              </span>
              <span className="text-[14px] font-medium text-gray-700 tracking-tight leading-none mt-1">
                {formData.saleDocumentNo || '--'}
              </span>
            </div>
            <div className="w-px h-6 bg-gray-200 mx-2" />
            <button
              type="button"
              className="p-2.5 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-gray-500 transition-all active:scale-95"
              title="พิมพ์"
            >
              <TbPrinter size={18} />
            </button>
            <button
              type="button"
              onClick={onSave}
              className="whitespace-nowrap px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-medium flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"
            >
              <FaFloppyDisk className="w-4 h-4" /> บันทึกการขาย
            </button>
            <button
              type="button"
              onClick={onBack}
              className="whitespace-nowrap px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-medium text-rose-500 transition-all active:scale-95 shadow-sm"
            >
              ออก
            </button>
          </div>
        </div>

        {/* ─── แถบแท็บ ─── */}
        <div className="sticky top-[62px] z-20 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
          {tabs.map(({ key, label, icon, color, badge }) => {
            const isActive = activeTab === key;
            const colorMap = {
              accent: {
                active: 'border-accent-500 text-accent-700 bg-accent-50/50',
                icon: 'bg-white border-accent-100 text-accent-500',
              },
              blue: {
                active: 'border-blue-500 text-blue-700 bg-blue-50/50',
                icon: 'bg-white border-blue-100 text-blue-500',
              },
              emerald: {
                active: 'border-emerald-500 text-emerald-700 bg-emerald-50/50',
                icon: 'bg-white border-emerald-100 text-emerald-500',
              },
            };
            const { active: activeStyle, icon: iconActive } =
              colorMap[color as keyof typeof colorMap];

            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-3 px-8 py-4 text-sm font-medium transition-all border-b-4 rounded-t-2xl ${isActive
                    ? activeStyle
                    : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                  }`}
              >
                <div
                  className={`p-1.5 rounded-lg border transition-colors ${isActive
                      ? iconActive
                      : 'bg-gray-50 border-gray-100 text-gray-400'
                    }`}
                >
                  {icon}
                </div>
                {label}
                {badge !== undefined && (
                  <span className="bg-blue-500 text-white text-[10px] font-semibold rounded-full w-5 h-5 flex items-center justify-center ml-2 shadow-sm">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
          <div className="flex-1" />
          <div className="flex items-center pr-10">
            <span className="px-3 py-1 bg-amber-50 border border-amber-100 rounded-lg text-[10px] font-medium text-amber-600 uppercase tracking-widest shadow-sm">
              {editingId ? `Edit / ${formData.saleDocumentNo ?? ''}` : 'New Transaction'}
            </span>
          </div>
        </div>

        {/* ─── เนื้อหาแท็บ ─── */}
        <div className="flex-1 min-h-0 bg-transparent p-8 space-y-4 overflow-y-auto">
          {/* แท็บ: ผู้ซื้อสินค้า */}
          {activeTab === 'customer' && (
            <CustomerTab formData={formData} setField={setField} activeBranches={activeBranches} />
          )}

          {/* แท็บ: รายการสินค้า */}
          {activeTab === 'payment' && (
            <PaymentTab
              formData={formData}
              setField={setField}
              paymentItems={paymentItems}
              importExcelRef={importExcelRef}
              handleExcelImportChange={handleExcelImportChange}
            />
          )}

          {/* แท็บ: บันทึกเพิ่มเติม */}
          {activeTab === 'notes' && (
            <NotesTab formData={formData} setField={setField} />
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Tab Components ────────────────────────────────────────

/**
 * แท็บผู้ซื้อสินค้า - ข้อมูลสาขา ลูกค้า และการเงิน
 */
const CustomerTab = ({
  formData,
  setField,
  activeBranches,
}: {
  formData: any;
  setField: (key: string, value: any) => void;
  activeBranches: any[];
}) => (
  <div className="animate-in fade-in duration-300">
    <CollapsibleSection
      title="ผู้ซื้อและสินค้า"
      subtitle="ข้อมูลสาขา วันทำสัญญา ลูกค้า และรายละเอียดสินค้า"
      icon={<TbUser className="w-4 h-4" />}
      defaultOpen
    >
      <div className="space-y-6">
        {/* กลุ่ม 1: ข้อมูลเอกสาร */}
        <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
            ข้อมูลเอกสาร
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
            <Field label="ทำสัญญาขายที่สาขา">
              <LookupField
                label=""
                value={
                  activeBranches.find((b) => b.id === formData.branch_id)
                    ?.branch_name ?? ''
                }
                placeholder="เลือกสาขา"
                onClick={() => { }}
              />
            </Field>
            <Field label="เลขที่สัญญา">
              <input
                className={inputCls}
                value={formData.saleDocumentNo ?? ''}
                onChange={(e) => setField('saleDocumentNo', e.target.value)}
              />
            </Field>
            <Field label="วันทำสัญญา *">
              <input
                type="date"
                className={inputCls}
                value={formData.contractDate ?? ''}
                onChange={(e) => setField('contractDate', e.target.value)}
              />
            </Field>
            <Field label="เลขที่ใบจอง">
              <LookupField
                label=""
                value={formData.bookingNo ?? ''}
                placeholder="เลือกใบจอง"
                onClick={() => { }}
              />
            </Field>
            <Field label="รหัสลูกค้า">
              <LookupField
                label=""
                value={formData.customerCode ?? ''}
                placeholder="เลือกลูกค้า"
                onClick={() => { }}
              />
            </Field>
            <Field label="เลขที่ใบอนุมัติ">
              <input
                className={inputCls}
                value={formData.approvalNo ?? ''}
                onChange={(e) => setField('approvalNo', e.target.value)}
              />
            </Field>
          </div>
        </div>

        <div className="border-t border-dashed border-gray-200" />

        {/* กลุ่ม 2: ข้อมูลลูกค้า */}
        <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
            ข้อมูลลูกค้า
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
            <Field label="รหัสลูกค้า">
              <LookupField
                label=""
                value={formData.customerId ?? ''}
                placeholder="เลือกลูกค้า"
                onClick={() => { }}
              />
            </Field>
            <Field label="คำนำหน้า">
              <LookupField
                label=""
                value={formData.prefix ?? ''}
                placeholder="เลือกคำนำหน้า"
                onClick={() => { }}
              />
            </Field>
            <div className="hidden lg:block" />
            <Field label="ชื่อจริง *">
              <input
                type="text"
                className={inputCls}
                placeholder="ชื่อจริง"
                value={formData.firstName ?? ''}
                onChange={(e) => setField('firstName', e.target.value)}
              />
            </Field>
            <Field label="นามสกุล *">
              <input
                type="text"
                className={inputCls}
                placeholder="นามสกุล"
                value={formData.lastName ?? ''}
                onChange={(e) => setField('lastName', e.target.value)}
              />
            </Field>
          </div>
        </div>

        <div className="border-t border-dashed border-gray-200" />

        {/* กลุ่ม 3: ข้อมูลการเงิน */}
        <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
            ข้อมูลการเงิน
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
            <Field label="รูปแบบการป้อนจำนวนเงิน">
              <div className="flex items-center gap-6 h-[42px]">
                {['include', 'exclude'].map((v) => (
                  <label
                    key={v}
                    className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="vatType"
                      value={v}
                      checked={formData.vatType === v}
                      onChange={() => setField('vatType', v)}
                      className="accent-gray-800"
                    />
                    {v === 'include' ? 'รวม VAT' : 'แยก VAT'}
                  </label>
                ))}
              </div>
            </Field>
            <Field label="อัตราภาษี (%)">
              <input
                type="number"
                className={inputCls}
                value={formData.vatRate ?? 7}
                onChange={(e) => setField('vatRate', Number(e.target.value))}
              />
            </Field>
            <Field label="การชำระเงิน">
              <LookupField
                label=""
                value={formData.paymentMethod ?? ''}
                placeholder="เลือกวิธีการชำระเงิน"
                onClick={() => { }}
              />
            </Field>
            <Field label="เครดิต">
              <input
                type="number"
                className={inputCls}
                value={formData.creditTerm ?? 0}
                onChange={(e) => setField('creditTerm', Number(e.target.value))}
              />
            </Field>
            <Field label="วันที่ครบกำหนดชำระ">
              <input
                type="date"
                className={inputCls}
                value={formData.dueDate ?? ''}
                onChange={(e) => setField('dueDate', e.target.value)}
              />
            </Field>
            <Field label="รหัสพนักงานขาย">
              <LookupField
                label=""
                value={formData.salespersonId ?? ''}
                placeholder="เลือกพนักงานขาย"
                onClick={() => { }}
              />
            </Field>
            <Field label="ค่านายหน้าขาย">
              <input
                type="number"
                className={inputCls}
                value={formData.commission ?? 0}
                onChange={(e) => setField('commission', Number(e.target.value))}
              />
            </Field>
            <Field label="เลขที่ปล่อยรถ">
              <input
                type="text"
                className={inputCls}
                value={formData.releaseNo ?? ''}
                onChange={(e) => setField('releaseNo', e.target.value)}
              />
            </Field>
            <Field label="วันที่ปล่อยรถ">
              <input
                type="date"
                className={inputCls}
                value={formData.releaseDate ?? ''}
                onChange={(e) => setField('releaseDate', e.target.value)}
              />
            </Field>
          </div>
        </div>
      </div>
    </CollapsibleSection>
  </div>
);

/**
 * แท็บรายการสินค้า - ตารางรายละเอียดสินค้า
 */
const PaymentTab = ({
  formData,
  setField,
  paymentItems,
  importExcelRef,
  handleExcelImportChange,
}: {
  formData: any;
  setField: (key: string, value: any) => void;
  paymentItems: any[];
  importExcelRef: React.RefObject<HTMLInputElement>;
  handleExcelImportChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) => (
  <div className="animate-in fade-in duration-300">
    <CollapsibleSection
      title="รายการสินค้า"
      subtitle="บันทึกตัวเลขถังและราคาขาย"
      icon={<TbReportMoney className="w-4 h-4" />}
      badge={paymentItems.length > 0 ? `${paymentItems.length} รายการ` : undefined}
      defaultOpen
    >
      <div className="flex justify-end gap-2 mb-3">
        <input
          ref={importExcelRef}
          type="file"
          accept=".xlsx,.xls"
          className="hidden"
          onChange={handleExcelImportChange}
        />
        <button
          type="button"
          onClick={() => importExcelRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-300 bg-white text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-50 transition-colors"
        >
          <TbFileText className="w-3 h-3" /> Import File
        </button>
        <button
          type="button"
          onClick={() =>
            setField('paymentItems', [
              ...paymentItems,
              {
                id: Date.now(),
                chassisNo: '',
                productCode: '',
                salePrice: 0,
                productValue: 0,
                vat: 0,
                salePriceIncVat: 0,
                vatRate: formData.vatRate ?? 7,
                remark: '',
                creditNote: '',
              },
            ])
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-gray-700 transition-colors"
        >
          <FaPlus className="w-3 h-3" /> เพิ่มรายการ
        </button>
      </div>

      {/* ตารางรายการสินค้า */}
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm" style={{ minWidth: '900px' }}>
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              {[
                'เลขตัวถัง',
                'รหัสสินค้า',
                'ราคาขาย',
                'มูลค่าสินค้า',
                'ภาษีมูลค่าเพิ่ม',
                'ราคาขายรวมภาษี',
                'อัตราภาษี (%)',
                'หมายเหตุ',
                'ใบลดหนี้',
                '',
              ].map((h) => (
                <th
                  key={h}
                  className="px-3 py-3 text-left text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {(formData.paymentItems ?? []).map((row: any, idx: number) => {
              const vatRate = row.vatRate ?? formData.vatRate ?? 7;
              const salePrice = Number(row.salePrice) || 0;
              const { productValue, vat, salePriceIncVat } = calculateVAT(
                salePrice,
                vatRate,
                formData.vatType ?? 'exclude'
              );

              const updateRow = (patch: Record<string, unknown>) =>
                setField(
                  'paymentItems',
                  (formData.paymentItems ?? []).map((item: any, i: number) =>
                    i === idx ? { ...item, ...patch } : item
                  )
                );

              return (
                <tr key={row.id} className="hover:bg-gray-50/60 group transition-colors">
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      className={inputCls}
                      style={{ minWidth: '130px' }}
                      placeholder="เลขตัวถัง..."
                      value={row.chassisNo ?? ''}
                      onChange={(e) => updateRow({ chassisNo: e.target.value })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      className={inputCls}
                      style={{ minWidth: '110px' }}
                      placeholder="รหัสสินค้า..."
                      value={row.productCode ?? ''}
                      onChange={(e) => updateRow({ productCode: e.target.value })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      className={`${inputCls} text-right`}
                      style={{ minWidth: '110px' }}
                      value={row.salePrice ?? 0}
                      onChange={(e) => updateRow({ salePrice: Number(e.target.value) || 0 })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div
                      className={`${readOnlyCls} text-right tabular-nums`}
                      style={{ minWidth: '110px' }}
                    >
                      {fmt(productValue)}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div
                      className={`${readOnlyCls} text-right tabular-nums`}
                      style={{ minWidth: '100px' }}
                    >
                      {fmt(vat)}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div
                      className={`${readOnlyCls} text-right tabular-nums font-bold text-gray-700`}
                      style={{ minWidth: '120px' }}
                    >
                      {fmt(salePriceIncVat)}
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      className={`${inputCls} text-right`}
                      style={{ minWidth: '80px' }}
                      value={row.vatRate ?? formData.vatRate ?? 7}
                      onChange={(e) => updateRow({ vatRate: Number(e.target.value) || 0 })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      className={inputCls}
                      style={{ minWidth: '120px' }}
                      placeholder="หมายเหตุ..."
                      value={row.remark ?? ''}
                      onChange={(e) => updateRow({ remark: e.target.value })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      className={inputCls}
                      style={{ minWidth: '110px' }}
                      placeholder="เลขที่ใบลดหนี้..."
                      value={row.creditNote ?? ''}
                      onChange={(e) => updateRow({ creditNote: e.target.value })}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() =>
                        setField(
                          'paymentItems',
                          (formData.paymentItems ?? []).filter(
                            (_: any, i: number) => i !== idx
                          )
                        )
                      }
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                    >
                      <FaTrash className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ส่วนสรุป */}
      <PaymentSummary formData={formData} setField={setField} paymentItems={paymentItems} />

      <p className="mt-3 text-xs text-gray-400 text-center">
        ⚠️ โปรดตรวจสอบรายการที่ต้องเก็บเงินจากลูกค้าก่อนบันทึก
        หลังจากบันทึกการขายแล้วจะไม่สามารถแก้ไขได้
      </p>
    </CollapsibleSection>
  </div>
);

/**
 * ส่วนสรุปรายการสินค้า
 */
const PaymentSummary = ({
  formData,
  setField,
  paymentItems,
}: {
  formData: any;
  setField: (key: string, value: any) => void;
  paymentItems: any[];
}) => {
  const rows: any[] = formData.paymentItems ?? [];
  const totalSalePrice = rows.reduce((s, r) => s + (Number(r.salePrice) || 0), 0);
  const vatRate = formData.vatRate ?? 7;
  const totalProductValue =
    formData.vatType === 'include'
      ? Math.round((totalSalePrice / (1 + vatRate / 100)) * 100) / 100
      : totalSalePrice;
  const totalVat = Math.round((totalProductValue * vatRate) / 100 * 100) / 100;
  const totalIncVat =
    formData.vatType === 'include'
      ? totalSalePrice
      : Math.round((totalSalePrice + totalVat) * 100) / 100;

  const summaryFields = [
    { label: 'เลขที่ใบกำกับ', field: 'taxInvoiceNo', type: 'text', value: formData.taxInvoiceNo ?? '', isInput: true },
    {
      label: 'วันที่ใบกำกับ',
      field: 'taxInvoiceDate',
      type: 'date',
      value: formData.taxInvoiceDate ?? '',
      isInput: true,
    },
    { label: 'รวมราคาขาย', field: '', type: '', value: `฿${fmt(totalSalePrice)}`, isInput: false },
    {
      label: 'มูลค่าสินค้า',
      field: '',
      type: '',
      value: `฿${fmt(totalProductValue)}`,
      isInput: false,
    },
    { label: 'ภาษีมูลค่าเพิ่ม', field: '', type: '', value: `฿${fmt(totalVat)}`, isInput: false },
    {
      label: 'ชำระแล้ว',
      field: 'paidAmount',
      type: 'number',
      value: String(formData.paidAmount ?? 0),
      isInput: true,
    },
  ];

  return (
    <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-5 py-4">
      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
        สรุปรายการ
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-5 gap-y-3">
        {summaryFields.map((sf) => (
          <div key={sf.label}>
            <p className="text-xs font-bold text-gray-500 mb-1">{sf.label}</p>
            {sf.isInput ? (
              <input
                type={sf.type}
                className={inputCls}
                value={sf.value}
                placeholder={sf.label}
                onChange={(e) =>
                  setField(sf.field as any, sf.type === 'number' ? Number(e.target.value) || 0 : e.target.value)
                }
              />
            ) : (
              <div className={`${readOnlyCls} text-right tabular-nums font-bold text-gray-700`}>
                {sf.value}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * แท็บบันทึกเพิ่มเติม
 */
const NotesTab = ({
  formData,
  setField,
}: {
  formData: any;
  setField: (key: string, value: any) => void;
}) => (
  <div className="animate-in fade-in duration-300">
    <CollapsibleSection
      title="บันทึกเพิ่มเติม"
      subtitle="ข้อมูลเพิ่มเติมเกี่ยวกับการขาย เช่น บันทึกการติดต่อกับลูกค้า หรือหมายเหตุอื่นๆ"
      icon={<TbFileText className="w-4 h-4" />}
      defaultOpen
    >
      <div className="space-y-4">
        <Field label="ยอดเงินตามใบลดหนี้">
          <input
            type="number"
            className={inputCls}
            value={formData.creditNoteAmount ?? 0}
            onChange={(e) => setField('creditNoteAmount', Number(e.target.value))}
          />
        </Field>
        <Field label="กิจกรรมการขาย">
          <LookupField
            label=""
            value={formData.salesActivity ?? ''}
            placeholder="เลือกกิจกรรมการขาย"
            onClick={() => { }}
          />
        </Field>
        <Field label="ผู้แนะนำการซื้อ">
          <LookupField
            label=""
            value={formData.referrer ?? ''}
            placeholder="เลือกผู้แนะนำการซื้อ"
            onClick={() => { }}
          />
        </Field>
        <Field label="หมายเหตุอื่นๆ">
          <textarea
            className={`${inputCls} h-24 resize-none`}
            placeholder="หมายเหตุอื่นๆ..."
            value={formData.otherNotes ?? ''}
            onChange={(e) => setField('otherNotes', e.target.value)}
          />
        </Field>
      </div>
    </CollapsibleSection>
  </div>
);
