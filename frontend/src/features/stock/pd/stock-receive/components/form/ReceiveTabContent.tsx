import { useState, useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { TbFolder } from 'react-icons/tb';
import { FormField, FormSection } from '@/components';
import { LookupField, DatePicker, InlineCreateSelect } from '@/components/forms';
import { BodyText } from '@/components/data-display/Typography';
import type { StockReceiveFormData } from '@/regionAPI/st/st_stock_receive/types';
import { GRADE_OPTIONS } from '../../lib/vehicleGradeOptions';

type BranchOption = { id: number; branch_code?: string; branch_name: string; is_active?: boolean; };
type WarehouseOption = { id: number; warehouse_code?: string; warehouse_name: string; branch_id?: number; is_active?: boolean; };
type CreditorOption = { supplier_id: string; creditor_name: string; };
type SelectOption = { value: string | number; label: string; };
type ReceiveFormErrors = { branch_id?: string; receive_date?: string; receive_id?: string; source_from?: string; remark?: string; };

/** ข้อมูลไฟล์ Excel ที่ import เข้ามา */
export type ImportedFileInfo = {
  fileName: string;
  vehicleCount: number;
};

type Props = {
  formData: StockReceiveFormData;
  setFormData: Dispatch<SetStateAction<StockReceiveFormData>>;
  activeBranches: BranchOption[];
  activeWarehouses: WarehouseOption[];
  creditorOptions: CreditorOption[];
  productGroupOptions: SelectOption[];
  vehicleSourceOptions?: SelectOption[];
  isBranchLocked?: boolean;
  canEditReceiveDate?: boolean;
  isWarehouseLocked?: boolean;
  userBranchLabel?: string;
  onOpenBranchModal: () => void;
  onOpenWarehouseModal: () => void;
  errors: ReceiveFormErrors;
  onOpenCreditorModal: () => void;
  onOpenInvoiceIssuerModal: () => void;
  onClearError: (field: keyof ReceiveFormErrors) => void;
  existingItems?: { id: number; invoice_no?: string; ref_id?: string; }[];
  editingItemId?: number | null;
  isReadOnly?: boolean;
  onOpenNewCreditor: () => void;
};


const InvoiceStatusBadge = ({
  invoiceDuplicate,
  hasInvoiceNo,
}: {
  invoiceDuplicate: string | null;
  hasInvoiceNo: boolean;
}) => {
  if (invoiceDuplicate) {
    return (
      <div className="flex items-center gap-1.5 text-rose-600 bg-rose-50 px-2 py-1 rounded-md w-fit border border-rose-200">
        <BodyText as="span" className="text-[10px] font-medium uppercase tracking-wider">
          พบเลขซ้ำในระบบ
        </BodyText>
      </div>
    );
  }

  if (hasInvoiceNo) {
    return (
      <div className="flex items-center gap-1.5 text-primary-700 bg-primary-50 px-2 py-1 rounded-md w-fit border border-primary-200">
        <BodyText as="span" className="text-[10px] font-medium uppercase tracking-wider">
          พร้อมใช้งาน
        </BodyText>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-slate-400 bg-slate-50 px-2 py-1 rounded-md w-fit border border-slate-200">
      <BodyText as="span" className="text-[10px] font-medium uppercase tracking-wider">
        รอข้อมูลเลขที่ใบกำกับ
      </BodyText>
    </div>
  );
};

const ReceiveTabContent = ({
  formData, setFormData, activeBranches, activeWarehouses, creditorOptions,
  productGroupOptions, vehicleSourceOptions = [],
  canEditReceiveDate = true,
  userBranchLabel = '',
  errors,
  onOpenCreditorModal, onOpenInvoiceIssuerModal, onClearError,
  existingItems = [], editingItemId,
  isReadOnly = false,
  onOpenNewCreditor,
}: Props) => {

  const [invoiceDuplicate, setInvoiceDuplicate] = useState<string | null>(null);

  useEffect(() => {
    if (!formData.is_separate_invoice) {
      if (
        formData.delivery_no !== formData.invoice_no ||
        formData.delivery_date !== formData.invoice_date
      ) {
        setFormData((p) => ({
          ...p,
          invoice_no: p.delivery_no,
          invoice_date: p.delivery_date,
        }));
      }
    }
  }, [
    formData.is_separate_invoice,
    formData.delivery_no,
    formData.delivery_date,
    formData.invoice_no,
    formData.invoice_date,
    setFormData,
  ]);

  const handleInvoiceBlur = () => {
    const inv = (formData.invoice_no || '').trim();
    if (!inv) { setInvoiceDuplicate(null); return; }

    const hasSpecialChar = inv.endsWith('-') || inv.endsWith('/');
    if (hasSpecialChar) {
      setInvoiceDuplicate(null);
      return;
    }

    const match = existingItems.find(i =>
      i.id !== (editingItemId ?? -1) &&
      (i.invoice_no || '').trim().toLowerCase() === inv.toLowerCase()
    );
    let duplicateMsg: string | null = null;
    if (match) {
      if (match.ref_id) duplicateMsg = `${match.invoice_no ?? ''} (ในใบรับ ${match.ref_id})`;
      else duplicateMsg = match.invoice_no ?? null;
    }
    setInvoiceDuplicate(duplicateMsg);
  };

  const hasCreditorMatch = !(formData.supplier_id || '').trim() || creditorOptions.some(
    (c) => (c.supplier_id || '').toLowerCase() === (formData.supplier_id || '').trim().toLowerCase()
  );

  const currentBranch = activeBranches.find((b) => b.id === formData.branch_id);
  const branchValue =
    currentBranch
      ? `[${currentBranch.branch_code}] ${currentBranch.branch_name}`
      : userBranchLabel;



  const invoiceDisabled = isReadOnly || !formData.is_separate_invoice;

  return (
    <div className="bg-transparent flex flex-col gap-4">
      <div className={`relative z-10 pt-2 ${isReadOnly ? 'pointer-events-none' : ''}`}>

        {/* แถว 1–2: grid 4 คอลัมน์ — กลุ่มประเภท=วันที่รับ, แหล่งที่มา=เลขที่ใบรับ */}
        <FormSection title="ข้อมูลทั่วไป" cols={4} showDivider={false}>
          <FormField label="สาขาที่รับรถ" required error={errors.branch_id}>
            <input
              type="text"
              readOnly
              value={branchValue}
              placeholder="สาขาตามผู้ใช้ที่ login"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-600 text-sm font-normal cursor-default select-none"
            />
          </FormField>

          <FormField label="วันที่รับรถ" required error={errors.receive_date}>
            <DatePicker
              value={formData.receive_date || ''}
              onChange={(val: string) => {
                setFormData((p) => ({ ...p, receive_date: val }));
                onClearError('receive_date');
              }}
              disabled={isReadOnly || !canEditReceiveDate}
            />
          </FormField>

          <FormField label="เลขที่ใบรับรถ">
            <input
              type="text"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none"
              value={formData.receive_id || ''}
              placeholder="สร้างอัตโนมัติ"
              readOnly
            />
          </FormField>

          <FormField label="คลังหลักที่รับรถ" required error={(errors as any).warehouse_id}>
            <InlineCreateSelect
              options={activeWarehouses.map(w => ({ value: w.id, label: w.warehouse_name }))}
              value={formData.warehouse_id || ''}
              onChange={(val: string | number) => {
                setFormData({ ...formData, warehouse_id: Number(val) });
                onClearError('warehouse_id' as any);
              }}
              placeholder="-- เลือกคลังหลักที่รับรถ --"
              noCreate={true}
              disabled={isReadOnly || activeWarehouses.length === 0}
            />
          </FormField>

          <FormField label="สภาพรถ">
            <div className="flex items-center gap-4 mt-1.5 h-[38px]">
              <label className="flex items-center gap-2 cursor-pointer group whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={formData.condition === 'รถใหม่'}
                  onChange={(e) => {
                    if (e.target.checked) {
                      const newWarehouse = activeWarehouses.find(w => w.warehouse_name?.includes('ใหม่'))?.id || activeWarehouses[0]?.id || formData.warehouse_id;
                      setFormData((p) => ({ ...p, condition: 'รถใหม่', source_from: '900', warehouse_id: newWarehouse }));
                    } else if (formData.condition === 'รถใหม่') {
                      setFormData((p) => ({ ...p, condition: '' }));
                    }
                  }}
                  className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-600 transition-colors">รถใหม่</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer group whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={formData.condition === 'รถมือสอง'}
                  onChange={(e) => {
                    if (e.target.checked) {
                      const newWarehouse = activeWarehouses.find(w => w.warehouse_name?.includes('มือสอง'))?.id || activeWarehouses[0]?.id || formData.warehouse_id;
                      setFormData((p) => ({ ...p, condition: 'รถมือสอง', warehouse_id: newWarehouse }));
                    } else if (formData.condition === 'รถมือสอง') {
                      setFormData((p) => ({ ...p, condition: '' }));
                    }
                  }}
                  className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500 cursor-pointer"
                />
                <span className="text-sm font-medium text-gray-700 group-hover:text-primary-600 transition-colors">รถมือสอง</span>
              </label>
            </div>
          </FormField>

          <FormField label="กลุ่มประเภทสินค้ารถ" required error={errors.source_from}>
            <InlineCreateSelect
              options={productGroupOptions}
              value={formData.source_from || ''}
              onChange={(val: string | number) => {
                setFormData({ ...formData, source_from: String(val) });
                onClearError('source_from');
              }}
              placeholder="-- เลือกกลุ่มประเภทสินค้ารถ --"
              noCreate={true}
              triggerClassName="!truncate"
              disabled={formData.condition === 'รถใหม่'}
            />
          </FormField>

          <FormField label="แหล่งที่มา">
            <InlineCreateSelect
              options={vehicleSourceOptions}
              value={formData.vehicle_source || ''}
              onChange={(val: string | number) => setFormData({ ...formData, vehicle_source: String(val) })}
              placeholder="-- เลือกแหล่งที่มา --"
              noCreate
              triggerClassName="!truncate"
            />
          </FormField>

          <div className="grid grid-cols-2 gap-x-3 gap-y-3.5 w-full min-w-0">
            <FormField label="สภาพขาเข้า" className="min-w-0">
              <select
                value={formData.incoming_condition || ''}
                onChange={(e) => setFormData((p) => ({ ...p, incoming_condition: e.target.value }))}
                className="w-full max-w-[72px] px-1.5 py-2 rounded-lg border border-slate-200 text-sm text-center focus:border-primary-500 focus:ring-0 outline-none bg-white font-normal cursor-pointer appearance-none"
              >
                {GRADE_OPTIONS.map((g) => (
                  <option key={g || 'in-empty'} value={g}>{g || '-'}</option>
                ))}
              </select>
            </FormField>

            <FormField label="เกรดขาออก" className="min-w-0">
              <select
                value={formData.outgoing_grade || ''}
                onChange={(e) => setFormData((p) => ({ ...p, outgoing_grade: e.target.value }))}
                className="w-full max-w-[72px] px-1.5 py-2 rounded-lg border border-slate-200 text-sm text-center focus:border-primary-500 focus:ring-0 outline-none bg-white font-normal cursor-pointer appearance-none"
              >
                {GRADE_OPTIONS.map((g) => (
                  <option key={g || 'out-empty'} value={g}>{g || '-'}</option>
                ))}
              </select>
            </FormField>
          </div>
        </FormSection>

        {/* แถว 3: เจ้าหนี้ → ใบส่ง → วันที่ส่ง → แยกใบ (ซ้ายไปขวา) */}
        <FormSection title="เจ้าหนี้และเอกสารอ้างอิง" cols={4}>
          <FormField
            label="รหัสเจ้าหนี้"
            error={hasCreditorMatch ? undefined : '⚠️ ไม่พบข้อมูลเจ้าหนี้'}
          >
            <LookupField
              options={creditorOptions.map(c => ({
                value: c.supplier_id,
                label: `[${c.supplier_id}] ${c.creditor_name}`,
              }))}
              value={formData.supplier_id || ''}
              onChange={(val: string | number) => {
                const code = String(val);
                const matched = creditorOptions.find(c => c.supplier_id === code);
                setFormData(p => ({
                  ...p,
                  supplier_id: code,
                  creditor_name: matched?.creditor_name ?? p.creditor_name,
                }));
              }}
              placeholder="ค้นหาเจ้าหนี้..."
              onClick={onOpenCreditorModal}
              onTriggerCreate={onOpenNewCreditor}
              noCreate={false}
              hideLabel
            />
          </FormField>

          <FormField label="เลขที่ใบส่งสินค้า">
            <input
              type="text"
              value={formData.delivery_no}
              onChange={(e) => setFormData((p) => ({ ...p, delivery_no: e.target.value }))}
              placeholder="เลขที่ใบส่ง..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-0 outline-none transition-all text-sm font-normal bg-white"
            />
          </FormField>

          <FormField label="วันที่ส่งสินค้า">
            <DatePicker
              value={formData.delivery_date || ''}
              onChange={(val: string) => setFormData((p) => ({ ...p, delivery_date: val }))}
              disabled={isReadOnly}
            />
          </FormField>
        </FormSection>

        {/* แถว 4: ใบกำกับ → วันที่ → ผู้ออก → สถานะ (ซ้ายไปขวา) */}
        <FormSection title="ข้อมูลใบกำกับภาษี" cols={4}>
          <FormField
            label="เลขที่ใบกำกับภาษี"
            error={invoiceDuplicate ? `⚠️ เลขใบกำกับ ${invoiceDuplicate} ซ้ำ` : undefined}
            labelRight={
              <label className="flex items-center gap-1.5 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={!!formData.is_separate_invoice}
                  onChange={(e) => setFormData(p => ({ ...p, is_separate_invoice: e.target.checked }))}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-primary-500 focus:ring-primary-500"
                  disabled={isReadOnly}
                />
                <span className="text-xs font-medium text-slate-500 select-none">แยกใบกำกับ</span>
              </label>
            }
          >
            <input
              type="text"
              value={formData.invoice_no}
              onChange={(e) => {
                const val = e.target.value.replace(/-/g, '').replace(/\//g, '');
                setFormData((p) => ({ ...p, invoice_no: val }));
                setInvoiceDuplicate(null);
              }}
              onBlur={handleInvoiceBlur}
              placeholder={invoiceDisabled ? 'ใช้เลขจากใบส่ง' : 'เลขที่ใบกำกับ...'}
              disabled={invoiceDisabled}
              className={`w-full px-3 py-2 rounded-lg border focus:ring-0 outline-none transition-all text-sm font-normal uppercase ${invoiceDisabled ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed' : 'bg-white border-primary-200 focus:border-primary-500'}`}
            />
          </FormField>

          <FormField label="วันที่ใบกำกับภาษี">
            <DatePicker
              value={formData.invoice_date || ''}
              onChange={(val: string) => setFormData((p) => ({ ...p, invoice_date: val }))}
              disabled={invoiceDisabled}
              yearMode="ce"
              displayFormat="DD/MM/YYYY"
            />
          </FormField>

          <FormField label="ชื่อผู้ออกใบกำกับภาษี">
            <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
              <input
                type="text"
                readOnly
                disabled={isReadOnly}
                value={formData.invoice_issuer_name || ''}
                placeholder="เลือกผู้ออกใบ..."
                onClick={isReadOnly ? undefined : onOpenInvoiceIssuerModal}
                className={`w-full px-3 py-2 text-sm font-normal outline-none bg-white min-w-0 ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              />
              <button
                type="button"
                disabled={isReadOnly}
                onClick={onOpenInvoiceIssuerModal}
                className={`w-10 bg-primary-500 text-white flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <TbFolder size={16} />
              </button>
            </div>
          </FormField>

          <FormField label="สถานะ">
            <div className="flex items-center h-[38px]">
              <InvoiceStatusBadge
                invoiceDuplicate={invoiceDuplicate}
                hasInvoiceNo={!!formData.invoice_no}
              />
            </div>
          </FormField>

          <FormField label="หมายเหตุ" colSpan={4} required error={errors.remark}>
            <textarea
              value={formData.remark || ''}
              onChange={(e) => {
                setFormData((p) => ({ ...p, remark: e.target.value }));
                onClearError('remark');
                e.target.style.height = 'auto';
                e.target.style.height = e.target.scrollHeight + 'px';
              }}
              placeholder="ระบุหมายเหตุ..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-0 outline-none transition-all text-sm font-normal bg-white resize-none overflow-hidden"
              style={{ minHeight: '42px' }}
              rows={1}
            />
          </FormField>
        </FormSection>

        {!formData.is_separate_invoice && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
            <span className="text-amber-500 text-lg mt-0.5">⚠️</span>
            <div className="flex flex-col">
              <BodyText as="span" className="text-sm font-bold text-amber-800">
                ไม่ได้เปิดใช้งาน "แยกใบกำกับ"
              </BodyText>
              <BodyText as="span" className="text-xs text-amber-700 mt-1">
                หากรถแต่ละคันมีเลขใบกำกับภาษีแยกต่างหาก กรุณาคลิกเลือก <b>"แยกใบกำกับ"</b> ด้านบน 
                หากไม่เลือก ระบบจะใช้ข้อมูล <b>ใบส่งสินค้า</b> เป็นใบกำกับภาษีหลักของรถทุกคันโดยอัตโนมัติ
              </BodyText>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReceiveTabContent;
