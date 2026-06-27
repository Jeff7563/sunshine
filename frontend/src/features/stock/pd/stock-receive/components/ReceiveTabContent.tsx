import { useState, useEffect } from 'react';
import { TbFolder } from 'react-icons/tb';
import { FormField, FormSection } from '@/components';
import { DatePicker, SegmentedControl, InlineCreateSelect } from '@/components/forms';
import type { StockReceiveFormData } from '../types';

type BranchOption = { id: number; branch_code?: string; branch_name: string; is_active?: boolean; };
type WarehouseOption = { id: number; warehouse_code?: string; warehouse_name: string; branch_id?: number; is_active?: boolean; };
type CreditorOption = { supplier_id: string; creditor_name: string; };
type ReceiveFormErrors = { branch_id?: string; receive_date?: string; receive_id?: string; source_from?: string; };

import type { Dispatch, SetStateAction } from 'react';
import { BodyText } from '@/components/data-display/Typography';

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

const sourceOptions = [
  { value: '100', label: '100 - รถรอผลิต' },
  { value: '101', label: '101 - รอประมูลเรียกค่าเสียหาย' },
  { value: '102', label: '102 - รอผลิตแฮนด์เหลือง-A+' },
  { value: '103', label: '103 - รอผลิตแฮนด์ส้ม-A+' },
  { value: '104', label: '104 - รอผลิตแฮนด์แดง-A+' },
  { value: '105', label: '105 - รถซาก' },
  { value: '106', label: '106 - รอขายส่ง(P)' },
  { value: '107', label: '107 - รอผลิตแฮนด์เขียว-A+' },
  { value: '108', label: '108 - รถรอผลิตแฮนด์ฟ้า' },
  { value: '109', label: '109 - รอผลิตแฮนด์เหลือง-A' },
  { value: '110', label: '110 - รอผลิตแฮนด์แดง-A' },
  { value: '111', label: '111 - รอผลิตแฮนด์เหลือง-B' },
  { value: '113', label: '113 - รอผลิตแฮนด์ส้ม-B' },
  { value: '114', label: '114 - รอผลิตแฮนด์แดง-B' },
  { value: '200', label: '200 - รถแลกเปลี่ยน' },
  { value: '201', label: '201 - รถยนต์ส่วนบุคคลไม่เกิน 7 ที่นั่ง' },
  { value: '300', label: '300 - รถมือสองเกรดA' },
  { value: '301', label: '301 - รถมือสองเกรดAพรีเมี่ยม' },
  { value: '302', label: '302 - รถมือสองเกรดB' },
  { value: '303', label: '303 - รถมือสองเกรดC' },
  { value: '304', label: '304 - รถใช้งาน' },
  { value: '305', label: '305 - รถมือสองแฮนด์ฟ้า' },
  { value: '307', label: '307 - รถล้างขายตามสภาพ' },
  { value: '400', label: '400 - เปลี่ยนสภาพลูกหนี้กฎหมาย' },
  { value: '500', label: '500 - รถรอซ่อมจากสาขา' },
  { value: '600', label: '600 - รถติดคดีห้ามบิ้ว' },
  { value: '800', label: '800 - จำนำทะเบียน' },
  { value: '900', label: '900 - รถจักรยานยนต์ใหม่' },
  { value: '901', label: '901 - รถจักรยานยนต์ใหม่และปล่อยเงินกู้' },
  { value: '902', label: '902 - รถใหม่ขายเป็นรถมือสอง' },
];

const ReceiveTabContent = ({
  formData, setFormData, activeBranches, activeWarehouses, creditorOptions,
  onOpenBranchModal, onOpenWarehouseModal, errors,
  onOpenCreditorModal, onOpenInvoiceIssuerModal, onClearError,
  existingItems = [], editingItemId,
  isReadOnly = false,
  onOpenNewCreditor,
}: Props) => {

  // ── Invoice No ซ้ำ ──
  const [invoiceDuplicate, setInvoiceDuplicate] = useState<string | null>(null);
  // Sync invoice with delivery if not separated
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

    // Requirement #9: อนุญาตให้ซ้ำได้เฉพาะกรณีที่มีเครื่องหมาย - หรือ / ต่อท้ายเท่านั้น
    // ถ้าไม่มีเครื่องหมายพิเศษเหล่านี้ ให้เช็คซ้ำตามปกติ
    const hasSpecialChar = inv.endsWith('-') || inv.endsWith('/');

    if (hasSpecialChar) {
      setInvoiceDuplicate(null); // อนุญาต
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
  const branchValue = currentBranch ? `[${currentBranch.branch_code}] ${currentBranch.branch_name}` : '';

  const currentWarehouse = activeWarehouses.find((w) => w.id === formData.warehouse_id);
  const warehouseValue = currentWarehouse ? `[${currentWarehouse.warehouse_code}] ${currentWarehouse.warehouse_name}` : '';

  return (
    <div className="bg-transparent flex flex-col gap-4">

      <div className="relative z-10">
          {/* Header Area */}
          <div className={`pt-2 ${isReadOnly ? 'pointer-events-none' : ''}`}>

            <FormSection title="ข้อมูลทั่วไป" cols={4}>
                  <FormField label="สาขาที่รับ" required error={errors.branch_id}>
                    <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                      <input
                        type="text"
                        readOnly
                        value={branchValue}
                        placeholder="เลือกสาขาที่รับรถ..."
                        onClick={onOpenBranchModal}
                        className="w-full px-3 py-2 text-sm font-normal outline-none cursor-pointer bg-white"
                      />
                      <button
                        type="button"
                        onClick={onOpenBranchModal}
                        className="w-10 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors"
                      >
                        <TbFolder size={16} />
                      </button>
                    </div>
                  </FormField>

                  <FormField label="วันที่รับรถ" required error={errors.receive_date}>
                    <DatePicker
                      value={formData.receive_date || ''}
                      onChange={(val: string) => {
                        setFormData((p) => ({ ...p, receive_date: val }));
                        onClearError('receive_date');
                      }}
                      disabled={isReadOnly}
                    />
                  </FormField>

                  <FormField label="เลขที่ใบรับ">
                    <input
                      type="text"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-500 text-sm font-normal cursor-default select-none"
                      value={formData.receive_id || ''}
                      placeholder="ระบบจะสร้างอัตโนมัติเมื่อบันทึก"
                      readOnly
                    />
                  </FormField>

                  <FormField label="คลังหลัก">
                    <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                      <input
                        type="text"
                        readOnly
                        disabled={formData.branch_id === 0}
                        value={warehouseValue}
                        placeholder="เลือกคลังสินค้า..."
                        onClick={formData.branch_id === 0 ? undefined : onOpenWarehouseModal}
                        className={`w-full px-3 py-2 text-sm font-normal outline-none bg-white ${formData.branch_id === 0 ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      />
                      <button
                        type="button"
                        disabled={formData.branch_id === 0}
                        onClick={onOpenWarehouseModal}
                        className={`w-10 bg-primary-500 text-white flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors ${formData.branch_id === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <TbFolder size={16} />
                      </button>
                    </div>
                  </FormField>

                  <FormField label="ประเภทรถ">
                    <SegmentedControl<string>
                      options={[
                        { value: 'รถใหม่', label: 'รถใหม่' },
                        { value: 'รถมือสอง', label: 'รถมือสอง' },
                      ]}
                      value={formData.condition || 'รถใหม่'}
                      onChange={(val) => {
                        const newWarehouse = val === 'รถใหม่' 
                          ? activeWarehouses.find(w => w.warehouse_name === 'คลังรถใหม่')?.id || formData.warehouse_id
                          : activeWarehouses.find(w => w.warehouse_name === 'คลังมือสอง')?.id || formData.warehouse_id;
                        
                        setFormData((p) => ({ 
                          ...p, 
                          condition: val,
                          source_from: val === 'รถใหม่' ? '900' : p.source_from,
                          warehouse_id: newWarehouse
                        }));
                      }}
                    />
                  </FormField>

                  <FormField label="ประเภทสินค้า" required error={errors.source_from}>
                      <InlineCreateSelect
                        options={sourceOptions}
                        value={formData.condition === 'รถใหม่' ? '900' : (formData.source_from || '')}
                        onChange={(val) => {
                          setFormData({ ...formData, source_from: String(val) });
                          onClearError('source_from');
                        }}
                        placeholder="-- โปรดเลือกประเภท --"
                        noCreate={true}
                        disabled={formData.condition === 'รถใหม่'}
                      />
                  </FormField>
            </FormSection>

            <FormSection title="เจ้าหนี้และเอกสารอ้างอิง" cols={4} className="mt-4">
                  <FormField 
                    label="รหัสเจ้าหนี้" 
                    error={hasCreditorMatch ? undefined : '⚠️ ไม่พบข้อมูลเจ้าหนี้'}
                  >
                    <div className="flex rounded-lg overflow-hidden border border-slate-200 focus-within:border-primary-500 transition-all bg-white shadow-sm h-[38px]">
                      <div className="flex-1 w-0">
                        <InlineCreateSelect
                          options={creditorOptions.map(c => ({ 
                            value: c.supplier_id, 
                            label: `[${c.supplier_id}] ${c.creditor_name}` 
                          }))}
                          value={formData.supplier_id || ''}
                          onChange={(val) => {
                            const code = String(val);
                            const matched = creditorOptions.find(c => c.supplier_id === code);
                            setFormData(p => ({ 
                              ...p, 
                              supplier_id: code, 
                              creditor_name: matched?.creditor_name ?? p.creditor_name 
                            }));
                          }}
                          placeholder="พิมพ์ค้นหาหรือเลือกเจ้าหนี้..."
                          onTriggerCreate={onOpenNewCreditor}
                          className="w-full"
                          triggerClassName="!border-none !rounded-none !bg-transparent !shadow-none !min-h-[38px] !h-[38px] !py-0 !text-sm"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={onOpenCreditorModal}
                        className="w-10 bg-primary-500 text-primary-text flex items-center justify-center shrink-0 hover:bg-primary-600 transition-colors"
                      >
                        <TbFolder size={16} />
                      </button>
                    </div>
                  </FormField>

                  <FormField label="เลขที่ใบส่งสินค้า">
                    <input
                      type="text"
                      value={formData.delivery_no}
                      onChange={(e) => setFormData((p) => ({ ...p, delivery_no: e.target.value }))}
                      placeholder="ระบุเลขที่ใบส่งสินค้า..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 focus:ring-0 outline-none transition-all text-sm font-normal bg-white"
                    />
                  </FormField>

                  <FormField label="วันที่ส่งของ">
                    <DatePicker
                      value={formData.delivery_date || ''}
                      onChange={(val: string) => setFormData((p) => ({ ...p, delivery_date: val }))}
                      disabled={isReadOnly}
                    />
                  </FormField>

                  <FormField label="หมายเหตุ" colSpan={2}>
                    <textarea
                      value={formData.remark || ''}
                      onChange={(e) => {
                        setFormData((p) => ({ ...p, remark: e.target.value }));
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

            <FormSection title="ข้อมูลใบกำกับภาษี" cols={4} className="mt-4">
                  <FormField label="" colSpan={4}>
                    <label className="flex items-center gap-2 cursor-pointer w-fit p-2 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-200">
                      <input
                        type="checkbox"
                        checked={!!formData.is_separate_invoice}
                        onChange={(e) => setFormData(p => ({ ...p, is_separate_invoice: e.target.checked }))}
                        className="w-4 h-4 rounded border-slate-300 text-primary-500 focus:ring-primary-500"
                        disabled={isReadOnly}
                      />
                      <span className="text-sm font-medium text-slate-700 select-none">แยกใบกำกับภาษี (เลขที่ใบกำกับภาษีไม่ตรงกับใบส่งสินค้า)</span>
                    </label>
                  </FormField>

                  <FormField label="เลขที่ใบกำกับภาษี" error={invoiceDuplicate ? `⚠️ เลขใบกำกับ ${invoiceDuplicate} ซ้ำ` : undefined}>
                    <input
                      type="text"
                      value={formData.invoice_no}
                      onChange={(e) => { 
                        const val = e.target.value.replace(/-/g, '').replace(/\//g, '');
                        setFormData((p) => ({ ...p, invoice_no: val })); 
                        setInvoiceDuplicate(null); 
                      }}
                      onBlur={handleInvoiceBlur}
                      placeholder="ระบุเลขที่ใบกำกับภาษี..."
                      disabled={isReadOnly || !formData.is_separate_invoice}
                      className={`w-full px-3 py-2 rounded-lg border focus:ring-0 outline-none transition-all text-sm font-normal uppercase ${isReadOnly || !formData.is_separate_invoice ? 'bg-slate-50 border-slate-200 text-slate-500 cursor-not-allowed' : 'bg-white border-primary-200 focus:border-primary-500 shadow-inner shadow-primary-50/50'}`}
                    />
                  </FormField>

                  <FormField label="วันที่ใบกำกับภาษี">
                    <DatePicker
                      value={formData.invoice_date || ''}
                      onChange={(val: string) => setFormData((p) => ({ ...p, invoice_date: val }))}
                      disabled={isReadOnly || !formData.is_separate_invoice}
                      yearMode="ce"
                      displayFormat="DD/MM/YYYY"
                    />
                  </FormField>

                  <FormField label="ผู้ออกใบกำกับภาษี">
                    <div className="flex rounded-lg overflow-hidden border border-primary-200 focus-within:border-primary-500 transition-all bg-white shadow-sm">
                      <input
                        type="text"
                        readOnly
                        disabled={isReadOnly}
                        value={formData.invoice_issuer_name || ''}
                        placeholder="เลือกผู้ออกใบกำกับภาษี..."
                        onClick={isReadOnly ? undefined : onOpenInvoiceIssuerModal}
                        className={`w-full px-3 py-2 text-sm font-normal outline-none bg-white ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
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

                  <FormField label="" colSpan={3}>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2">

                          {invoiceDuplicate ? (
                            <div className="flex items-center gap-1.5 text-rose-600 bg-rose-50 px-2 py-1 rounded-md w-fit border border-rose-200 shadow-sm">
                              <BodyText as="span" className="relative flex h-2 w-2">
                                <BodyText as="span" className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></BodyText>
                                <BodyText as="span" className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></BodyText>
                              </BodyText>
                              <BodyText as="span" className="text-[10px] font-medium uppercase tracking-wider">⚠️ พบเลขซ้ำในระบบ</BodyText>
                            </div>
                          ) : formData.invoice_no ? (
                            <div className="flex items-center gap-1.5 text-primary-700 bg-primary-50 px-2 py-1 rounded-md w-fit border border-primary-200 shadow-sm">
                              <BodyText as="span" className="relative flex h-2 w-2">
                                <BodyText as="span" className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></BodyText>
                                <BodyText as="span" className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></BodyText>
                              </BodyText>
                              <BodyText as="span" className="text-[10px] font-medium uppercase tracking-wider">พร้อมใช้งาน</BodyText>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-primary-600 bg-white px-2 py-1 rounded-md w-fit border border-primary-200 shadow-sm">
                              <BodyText as="span" className="relative flex h-2 w-2">
                                <BodyText as="span" className="relative inline-flex rounded-full h-2 w-2 bg-primary-400"></BodyText>
                              </BodyText>
                              <BodyText as="span" className="text-[10px] font-medium uppercase tracking-wider">รอข้อมูลเลขที่ใบกำกับ...</BodyText>
                            </div>
                          )}
                      </div>
                      <BodyText as="p" className="text-xs text-primary-700 font-medium">
                        ข้อมูลที่ระบุในส่วนนี้จะถูกใช้เป็นค่าเริ่มต้นให้กับรถทุกคันโดยอัตโนมัติ เพื่อประหยัดเวลาในการคีย์เอกสาร
                      </BodyText>
                    </div>
                  </FormField>
            </FormSection>
          </div>
      </div>
    </div>
  );
};

export default ReceiveTabContent;
