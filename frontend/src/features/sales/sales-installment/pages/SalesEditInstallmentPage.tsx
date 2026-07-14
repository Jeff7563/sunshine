import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { 
  TbEdit, TbFileText, TbUser, TbCurrencyBaht, TbCar
} from 'react-icons/tb';
import { LookupField, LookupModal } from '@/components/forms';

import { SectionTitle } from '@/components/data-display/Typography';
import { StepFormLayout } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { useCtmPrefix, useCtmCustomers, useCtmActivity, type CtmPrefixRecord } from '@/regionAPI/ctm';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';
import { HistoryTable, ColumnPicker, FilterPanel } from '@/features/sales/components/table-shell';
import { useStockTableColumns } from '@/regionAPI/hooks';
import { useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';

interface DebtorRow {
  id: string | number;
  debtNo: string;
  debtDate: string;
  contractNo: string;
  customerCode: string;
  paidBy: string;
  amount: number;
  outstanding: number;
}

const DEBTOR_ALL_COLUMN_KEYS = ['debtNo', 'debtDate', 'contractNo', 'customerCode', 'paidBy', 'amount', 'outstanding'];
const DEBTOR_DEFAULT_VISIBLE_KEYS = [...DEBTOR_ALL_COLUMN_KEYS];

// TODO: ยังไม่มี endpoint จริงสำหรับลูกหนี้อื่นค้างชำระ — ต่อ hook จริงเมื่อ backend พร้อม
const EMPTY_DEBTOR_ROWS: DebtorRow[] = [];

export interface ContractFormData {
  contract_no: string;
  branch: string;
  customer_code: string;
  chassis_no: string;
  prefix: string;
  first_name: string;
  last_name: string;
  booking_no: string;
  contract_date: string;
  paid_amount: string;
  sale_price: string;
  shop_price: string;
  contract_status: string;
  checker_code: string;
  sales_activity_code: string;
  collector_code: string;
  payment_method_code: string;
  salesperson_code: string;
  late_penalty_rate: string;
  late_grace_days: string;
  customer_code_tab: string;
  penalty_calc_method: 'mrr' | 'monthly';
  discount_calc_method: 'pct_remaining' | 'pct_total' | 'pct_monthly';
  remark: string;
}

// ─── Shared style tokens ─────────────────────────────────────────────────────
const inputCls = 'w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-[15px] font-medium text-gray-800 outline-none transition-all focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10';
const labelCls = 'text-sm text-gray-600 block mb-1.5';

const Field = ({ label, children, htmlFor }: { label: string; children: React.ReactNode; htmlFor?: string }) => (
  <div>
    <label htmlFor={htmlFor} className={labelCls}>{label}</label>
    {children}
  </div>
);

const emptyForm: ContractFormData = {
  contract_no: '',
  branch: '',
  customer_code: '',
  chassis_no: '',
  prefix: '',
  first_name: '',
  last_name: '',
  booking_no: '',
  contract_date: '',
  paid_amount: '',
  sale_price: '',
  shop_price: '',
  contract_status: '',
  checker_code: '',
  sales_activity_code: '',
  collector_code: '',
  payment_method_code: '',
  salesperson_code: '',
  late_penalty_rate: '',
  late_grace_days: '',
  customer_code_tab: '',
  penalty_calc_method: 'mrr',
  discount_calc_method: 'pct_remaining',
  remark: '',
};

export interface SalesEditInstallmentDraftPayload {
  formData: ContractFormData;
}

export const SALES_EDIT_INSTALLMENT_DRAFT_STORAGE_KEY = 'draft_sl_edit_installment';

type FieldLookupType = 'contract_status' | 'checker_code' | 'sales_activity_code' | 'collector_code' | 'payment_method_code' | 'salesperson_code' | 'customer_code_tab';

const LOOKUP_CONFIG = {
  contract_status: { title: 'ค้นหาสถานะสัญญา', columns: [{key: 'code', label: 'รหัส'}, {key: 'name', label: 'ชื่อสถานะ'}] },
  checker_code: { title: 'ค้นหา Checker', columns: [{key: 'code', label: 'รหัส'}, {key: 'name', label: 'ชื่อ-สกุล'}] },
  sales_activity_code: { title: 'ค้นหากิจกรรมการขาย', columns: [{key: 'code', label: 'รหัส'}, {key: 'name', label: 'กิจกรรม'}] },
  collector_code: { title: 'ค้นหาพนักงานเก็บเงิน', columns: [{key: 'code', label: 'รหัส'}, {key: 'name', label: 'ชื่อ-สกุล'}] },
  payment_method_code: { title: 'ค้นหาวิธีการชำระ', columns: [{key: 'code', label: 'รหัส'}, {key: 'name', label: 'วิธีการ'}] },
  salesperson_code: { title: 'ค้นหาพนักงานขาย', columns: [{key: 'code', label: 'รหัส'}, {key: 'name', label: 'ชื่อ-สกุล'}] },
  customer_code_tab: { title: 'ค้นหารหัสลูกค้า', columns: [{key: 'code', label: 'รหัสลูกค้า'}, {key: 'name', label: 'ชื่อ-สกุล'}] },
};

// ยังไม่มี master table เรื่องสถานะสัญญา/วิธีการชำระค่างวด ใช้ placeholder
// list ไปก่อน ค่อยสลับเป็น API จริงเมื่อมี endpoint
const CONTRACT_STATUS_OPTIONS = [
  { code: 'active', name: 'ปกติ' },
  { code: 'closed', name: 'ปิดบัญชี' },
  { code: 'default', name: 'ผิดนัดชำระ' },
  { code: 'cancelled', name: 'ยกเลิก' },
];
const PAYMENT_METHOD_OPTIONS = [
  { code: 'cash', name: 'เงินสด' },
  { code: 'transfer', name: 'โอนเงิน' },
  { code: 'auto_debit', name: 'หักบัญชีอัตโนมัติ' },
];

const SalesEditInstallmentPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { account } = useAuth();
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';
  const [formData, setFormData] = useState<ContractFormData>(emptyForm);
  const [activeTab, setActiveTab] = useState<'info' | 'edit' | 'debtors'>('info');
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [activeLookup, setActiveLookup] = useState<FieldLookupType | null>(null);
  const draftStorage = useDraftStorage<SalesEditInstallmentDraftPayload>(SALES_EDIT_INSTALLMENT_DRAFT_STORAGE_KEY);

  const [debtorFilterText, setDebtorFilterText] = useState('');
  const rememberDebtorPreferences = useRememberPreference('sales.edit-installment.debtors.remember', true);

  const filteredDebtorRows = useMemo(() => {
    if (!debtorFilterText) return EMPTY_DEBTOR_ROWS;
    const searchStr = debtorFilterText.toLowerCase();
    return EMPTY_DEBTOR_ROWS.filter((d) =>
      (d.debtNo || '').toLowerCase().includes(searchStr) ||
      (d.contractNo || '').toLowerCase().includes(searchStr) ||
      (d.customerCode || '').toLowerCase().includes(searchStr),
    );
  }, [debtorFilterText]);

  const debtorColumnDefs = useMemo(() => [
    { key: 'debtNo', header: 'เลขที่ค้างหนี้', render: (d: DebtorRow) => d.debtNo },
    { key: 'debtDate', header: 'วันที่ค้างหนี้', render: (d: DebtorRow) => d.debtDate },
    { key: 'contractNo', header: 'เลขที่สัญญา', render: (d: DebtorRow) => d.contractNo },
    { key: 'customerCode', header: 'รหัสลูกค้า', render: (d: DebtorRow) => d.customerCode },
    { key: 'paidBy', header: 'ชำระค่า', render: (d: DebtorRow) => d.paidBy },
    {
      key: 'amount',
      header: 'จำนวนเงิน',
      align: 'right' as const,
      render: (d: DebtorRow) => d.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 }),
    },
    {
      key: 'outstanding',
      header: 'ค้างชำระ',
      align: 'right' as const,
      render: (d: DebtorRow) => d.outstanding.toLocaleString('th-TH', { minimumFractionDigits: 2 }),
    },
  ], []);

  const {
    visibleColumns: visibleDebtorColumns,
    handleColumnOrderChange: handleDebtorColumnOrderChange,
    columnPickerProps: debtorColumnPickerProps,
  } = useStockTableColumns(debtorColumnDefs, {
    allKeys: DEBTOR_ALL_COLUMN_KEYS,
    defaultVisibleKeys: DEBTOR_DEFAULT_VISIBLE_KEYS,
    storageKey: 'sales.edit-installment.debtors.columns',
    persistenceEnabled: rememberDebtorPreferences.enabled,
  });
  const { data: prefixes } = useCtmPrefix();
  const { data: customers } = useCtmCustomers();
  const { data: activities } = useCtmActivity();
  const { data: systemUsers, fetchUsers } = useSystemUsers();

  React.useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const staffOptions = (systemUsers || []).map((u: any) => ({
    code: u.username,
    name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username,
  }));
  const customerOptions = (customers || []).map((c) => ({
    code: c.customerCode,
    name: c.fullName || `${c.namePrefix || ''}${c.firstName || ''} ${c.lastName || ''}`.trim() || c.customerCode,
  }));
  const activityOptions = (activities || []).map((a) => ({ code: a.code, name: a.name }));

  const lookupData: Record<FieldLookupType, { code: string; name: string }[]> = {
    contract_status: CONTRACT_STATUS_OPTIONS,
    checker_code: staffOptions,
    sales_activity_code: activityOptions,
    collector_code: staffOptions,
    payment_method_code: PAYMENT_METHOD_OPTIONS,
    salesperson_code: staffOptions,
    customer_code_tab: customerOptions,
  };

  const prefixName = useMemo(() => {
    const raw = String(formData.prefix ?? '').trim();
    if (!raw) return '';
    const found = (prefixes ?? []).find(
      (p: CtmPrefixRecord) =>
        p.code === raw || p.name === raw || String(p.id) === raw,
    );
    return found?.name ?? raw;
  }, [formData.prefix, prefixes]);

  const set = <K extends keyof ContractFormData>(field: K, value: ContractFormData[K]) =>
    setFormData((prev) => ({ ...prev, [field]: value }));



  const handleInquiry = () => {
    setIsContractModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.contract_no) {
      Swal.fire({
        title: 'ข้อมูลไม่ครบ',
        text: 'กรุณาค้นหาและตรวจสอบข้อมูลสัญญาก่อนบันทึก',
        icon: 'error',
        confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316'
      });
      return;
    }

    Swal.fire({
      title: 'ยืนยันการบันทึกการแก้ไข?',
      text: `ต้องการแก้ไขข้อมูลสัญญาเช่าซื้อเลขที่ ${formData.contract_no} ใช่หรือไม่?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'บันทึกข้อมูล',
      cancelButtonText: 'ยกเลิก'
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: 'กำลังบันทึก...',
          allowOutsideClick: false,
          didOpen: () => Swal.showLoading()
        });
        
        setTimeout(() => {
          Swal.fire({
            title: 'บันทึกสำเร็จ',
            text: 'ระบบได้ทำการแก้ไขข้อมูลสัญญาเช่าซื้อเรียบร้อยแล้ว',
            icon: 'success',
            confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316'
          });
          setFormData(emptyForm);
        }, 1200);
      }
    });
  };

  const saveDraft = () => {
    if (!formData.contract_no) {
      Swal.fire({
        title: 'ไม่สามารถบันทึกร่าง',
        text: 'กรุณาค้นหาและเลือกสัญญาก่อนบันทึกร่าง',
        icon: 'warning',
        confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
      });
      return;
    }
    const customerName = `${formData.first_name || ''} ${formData.last_name || ''}`.trim() || 'ไม่ระบุชื่อ';
    const draftName = `ร่าง: ${formData.contract_no} - ${customerName} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(formData.contract_no, draftName, { formData }, userName);
    Swal.fire({
      title: 'สำเร็จ',
      text: 'บันทึกฉบับร่างเรียบร้อยแล้ว',
      icon: 'success',
      confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
    });
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    setFormData(draft.payload.formData);
    setIsTransactionActive(true);
  };

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleContractSelect = (item: any) => {
    setFormData({ 
      ...emptyForm, 
      contract_no: item.contractNo,
      first_name: item.firstName,
      last_name: item.lastName,
      chassis_no: item.chassisNo,
    });
    setIsContractModalOpen(false);
  };


  const [isTransactionActive, setIsTransactionActive] = useState(false);

  const tabs = [
    { id: 'info', title: 'ข้อมูลเอกสารและลูกค้า', icon: TbFileText },
    { id: 'edit', title: 'แก้ไขสัญญาเช่าซื้อ', icon: TbEdit },
    { id: 'debtors', title: 'แสดงลูกหนี้อื่นค้างชำระ', icon: TbCar },
  ].map(t => ({
    id: t.id,
    title: t.title,
    subtitle: '',
    isActive: activeTab === t.id,
    onClick: () => setActiveTab(t.id as any)
  }));

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive,
    onConfirmLeave: () => {
      setIsTransactionActive(false);
      navigate('/sales/installment/dashboard');
    },
    backUrl: '/sales/installment/dashboard'
  });

  const handleToggleNew = () => {
    if (isTransactionActive) {
      // กำลัง active → ยกเลิกรายการ
      Swal.fire({
        title: 'ยืนยันยกเลิกรายการ?',
        text: 'ข้อมูลที่กรอกหรือแก้ไขไว้จะถูกล้างทั้งหมด',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
        cancelButtonColor: '#9ca3af',
        confirmButtonText: 'ยืนยันยกเลิก',
        cancelButtonText: 'ไม่',
      }).then((result) => {
        if (result.isConfirmed) {
          setFormData(emptyForm);
          setIsTransactionActive(false);
        }
      });
    } else {
      // ยังไม่ active → เริ่มรายการใหม่
      setFormData(emptyForm);
      setIsTransactionActive(true);
    }
  };

  const header = (
    <SalesStickyFormHeader 
      title="บันทึกแก้ไขสัญญาเช่าซื้อ"
      icon={TbEdit}
      onInquiry={handleInquiry}
      onCancel={handleGoBack}
      onNew={handleToggleNew}
      newLabel="เพิ่มรายการใหม่"
      notifySave={{
        triggerId: 'btn-sales-edit-installment-save',
        editingId: formData.contract_no ? 1 : null,
        onCancel: handleGoBack,
        onSubmit: handleSave,
        onDraft: saveDraft,
        formData,
      }}
      saveLabel="บันทึก"
      isNew={!formData.contract_no}
      onBack={handleGoBack}
      docNo={formData.contract_no || '--'}
    />
  );

  return (
    <div className="relative min-h-0">
      <StepFormLayout
        header={header}
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <LineTabs
                tabs={tabs.map(s => ({
                  id: s.id,
                  label: s.title,
                }))}
                activeTab={activeTab}
                onChange={(id) => setActiveTab(id as any)}
                className="!z-10 !static !border-none !px-0 !pt-0"
              />
            </div>
          </div>
          <div className="p-6">
          
          {activeTab === 'info' && (
            <div className="space-y-6">
              {/* Lookup Field */}
              <div className="max-w-xl">
                <LookupField
                  label="ค้นหาสัญญาเช่าซื้อ"
                  value={formData.contract_no}
                  onClick={() => setIsContractModalOpen(true)}
                  placeholder="ค้นหาเลขที่สัญญา"
                />
              </div>
              
              <div className="space-y-6">
                {/* Document Info Card */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                    <TbFileText className="text-slate-500" size={20} />
                    ข้อมูลเอกสาร
                  </SectionTitle>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Field label="สัญญาเลขที่">
                      <input type="text" readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[15px] font-mono text-gray-700 outline-none" value={formData.contract_no || '-'} />
                    </Field>
                    <Field label="สาขา">
                      <input type="text" readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[15px] font-medium text-gray-700 outline-none" value={formData.branch || '-'} />
                    </Field>
                    <Field label="เลขที่ใบจอง">
                      <input type="text" readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[15px] font-mono text-gray-700 outline-none" value={formData.booking_no || '-'} />
                    </Field>
                    <Field label="วันทำสัญญา">
                      <input type="text" readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[15px] font-medium text-gray-700 outline-none" value={formData.contract_date || '-'} />
                    </Field>
                  </div>
                </div>

                {/* Customer Info Card */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                    <TbUser className="text-slate-500" size={20} />
                    ข้อมูลลูกค้า
                  </SectionTitle>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Field label="รหัสลูกค้า">
                      <input type="text" readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[15px] font-mono text-gray-700 outline-none" value={formData.customer_code || '-'} />
                    </Field>
                    <Field label="คำนำหน้า">
                      <input type="text" readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[15px] font-medium text-gray-700 outline-none" value={prefixName || '-'} />
                    </Field>
                    <Field label="ชื่อจริง - นามสกุล">
                      <input type="text" readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[15px] font-medium text-gray-700 outline-none" value={formData.first_name ? `${formData.first_name} ${formData.last_name || ''}`.trim() : '-'} />
                    </Field>
                  </div>
                </div>

                {/* Price Info Card */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <SectionTitle as="h3" className="text-base font-bold text-slate-800 border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                    <TbCurrencyBaht className="text-slate-500" size={20} />
                    ข้อมูลราคาและตัวรถ
                  </SectionTitle>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Field label="เลขตัวถัง">
                      <input type="text" readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[15px] font-mono text-gray-700 outline-none" value={formData.chassis_no || '-'} />
                    </Field>
                    <Field label="ชำระเงินแล้ว">
                      <input type="text" readOnly className="w-full rounded-xl border border-gray-200 bg-emerald-50 text-emerald-700 px-4 py-2.5 text-[15px] font-bold outline-none" value={formData.paid_amount ? `฿${Number(formData.paid_amount).toLocaleString()}` : '-'} />
                    </Field>
                    <Field label="ราคาขาย">
                      <input type="text" readOnly className="w-full rounded-xl border border-gray-200 bg-primary-50 text-primary-700 px-4 py-2.5 text-[15px] font-bold outline-none" value={formData.sale_price ? `฿${Number(formData.sale_price).toLocaleString()}` : '-'} />
                    </Field>
                    <Field label="ราคาขายหน้าร้าน">
                      <input type="text" readOnly className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-[15px] font-medium text-gray-700 outline-none" value={formData.shop_price ? `฿${Number(formData.shop_price).toLocaleString()}` : '-'} />
                    </Field>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'edit' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <LookupField
                  id="contract_status"
                  label="สถานะสัญญา"
                  value={formData.contract_status}
                  onChange={(val: string | number) => set('contract_status', String(val))}
                  onClick={() => setActiveLookup('contract_status')}
                  placeholder="พิมพ์ค้นหาสถานะ..."
                  options={lookupData.contract_status.map((o) => ({ value: o.code, label: o.name }))}
                />
                <LookupField
                  id="checker_code"
                  label="Checker"
                  value={formData.checker_code}
                  onChange={(val: string | number) => set('checker_code', String(val))}
                  onClick={() => setActiveLookup('checker_code')}
                  placeholder="พิมพ์ค้นหา Checker..."
                  options={lookupData.checker_code.map((o) => ({ value: o.code, label: o.name }))}
                />
                <LookupField
                  id="sales_activity_code"
                  label="กิจกรรมการขาย"
                  value={formData.sales_activity_code}
                  onChange={(val: string | number) => set('sales_activity_code', String(val))}
                  onClick={() => setActiveLookup('sales_activity_code')}
                  placeholder="พิมพ์ค้นหากิจกรรมการขาย..."
                  options={lookupData.sales_activity_code.map((o) => ({ value: o.code, label: o.name }))}
                />
                <LookupField
                  id="collector_code"
                  label="พนักงานเก็บเงิน"
                  value={formData.collector_code}
                  onChange={(val: string | number) => set('collector_code', String(val))}
                  onClick={() => setActiveLookup('collector_code')}
                  placeholder="พิมพ์ค้นหาพนักงานเก็บเงิน..."
                  options={lookupData.collector_code.map((o) => ({ value: o.code, label: o.name }))}
                />
                <LookupField
                  id="payment_method_code"
                  label="วิธีการชำระค่างวด"
                  value={formData.payment_method_code}
                  onChange={(val: string | number) => set('payment_method_code', String(val))}
                  onClick={() => setActiveLookup('payment_method_code')}
                  placeholder="พิมพ์ค้นหาวิธีการชำระ..."
                  options={lookupData.payment_method_code.map((o) => ({ value: o.code, label: o.name }))}
                />
                <LookupField
                  id="salesperson_code"
                  label="พนักงานขาย"
                  value={formData.salesperson_code}
                  onChange={(val: string | number) => set('salesperson_code', String(val))}
                  onClick={() => setActiveLookup('salesperson_code')}
                  placeholder="พิมพ์ค้นหาพนักงานขาย..."
                  options={lookupData.salesperson_code.map((o) => ({ value: o.code, label: o.name }))}
                />
              </div>

              <div className="h-px w-full bg-slate-100" />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label htmlFor="late_penalty_rate" className={labelCls}>อัตราเบี้ยปรับล่าช้า</label>
                  <div className="flex items-center gap-3">
                    <input id="late_penalty_rate" type="text" className={inputCls} value={formData.late_penalty_rate}
                      onChange={(e) => set('late_penalty_rate', e.target.value)} style={{ maxWidth: 120 }} />
                    <span className="text-[15px] font-medium text-gray-500 whitespace-nowrap">% ต่อเดือน</span>
                  </div>
                </div>
                <div>
                  <label htmlFor="late_grace_days" className={labelCls}>ชำระล่าช้าได้ไม่เกิน</label>
                  <div className="flex items-center gap-3">
                    <input id="late_grace_days" type="text" className={inputCls} value={formData.late_grace_days}
                      onChange={(e) => set('late_grace_days', e.target.value)} style={{ maxWidth: 120 }} />
                    <span className="text-[15px] font-medium text-gray-500 whitespace-nowrap">วัน</span>
                  </div>
                </div>
                <LookupField
                  id="customer_code_tab"
                  label="รหัสลูกค้า"
                  value={formData.customer_code_tab}
                  onChange={(val: string | number) => set('customer_code_tab', String(val))}
                  onClick={() => setActiveLookup('customer_code_tab')}
                  placeholder="พิมพ์ค้นหารหัสลูกค้า..."
                  options={lookupData.customer_code_tab.map((o) => ({ value: o.code, label: o.name }))}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                <div>
                  <SectionTitle className="mb-4">
                    การคำนวณเบี้ยปรับ
                  </SectionTitle>
                  <div className="space-y-3">
                    {([
                      { val: 'mrr', label: 'ตามอัตรา MRR+ค่าคงที่' },
                      { val: 'monthly', label: 'ตามอัตราเบี้ยปรับต่อเดือน' },
                    ] as const).map(({ val, label }) => (
                      <label key={val} className="flex items-center gap-3 text-[15px] font-medium text-gray-700 cursor-pointer hover:text-gray-900">
                        <input type="radio" name="penalty_calc"
                          checked={formData.penalty_calc_method === val}
                          onChange={() => set('penalty_calc_method', val)}
                          className="w-4 h-4 accent-accent-600 focus:ring-accent-500" />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <SectionTitle className="mb-4">
                    วิธีคำนวณส่วนลดตัดสด
                  </SectionTitle>
                  <div className="space-y-3">
                    {([
                      { val: 'pct_remaining', label: 'จาก % ส่วนลดของยอดคงเหลือ (สคบ)' },
                      { val: 'pct_total', label: 'จาก % ส่วนลดของยอดผ่อนทั้งหมด (วิธีเดิม)' },
                      { val: 'pct_monthly', label: 'จาก % ส่วนลดต่อเดือน (HP DOS)' },
                    ] as const).map(({ val, label }) => (
                      <label key={val} className="flex items-center gap-3 text-[15px] font-medium text-gray-700 cursor-pointer hover:text-gray-900">
                        <input type="radio" name="discount_calc"
                          checked={formData.discount_calc_method === val}
                          onChange={() => set('discount_calc_method', val)}
                          className="w-4 h-4 accent-accent-600 focus:ring-accent-500" />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <Field label="หมายเหตุ" htmlFor="remark">
                  <textarea
                    id="remark"
                    rows={3}
                    className={`${inputCls} resize-none leading-relaxed`}
                    value={formData.remark}
                    onChange={(e) => set('remark', e.target.value)}
                    placeholder="กรอกหมายเหตุ (ถ้ามี)..."
                  />
                </Field>
              </div>
            </div>
          )}

          {activeTab === 'debtors' && (
            <div className="space-y-4">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 border-b border-slate-100 pb-2 mb-4">
                <SectionTitle as="h3" className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <TbCar className="text-slate-500" size={20} />
                  ลูกหนี้อื่นค้างชำระ (ที่จะต้องโอนให้ลูกค้าใหม่)
                </SectionTitle>
                <FilterPanel
                  variant="inline"
                  searchTerm={debtorFilterText}
                  onSearchChange={setDebtorFilterText}
                  searchPlaceholder="ค้นหา เลขที่ค้างหนี้, เลขที่สัญญา, รหัสลูกค้า..."
                  dateFrom=""
                  dateTo=""
                  onDateFromChange={() => undefined}
                  onDateToChange={() => undefined}
                  showDateInToolbar={false}
                  checkboxSections={[]}
                  onReset={() => setDebtorFilterText('')}
                  dropdownId="edit-installment-debtors-filter-dropdown"
                  rememberOptions={{
                    enabled: rememberDebtorPreferences.enabled,
                    onChange: rememberDebtorPreferences.setEnabled,
                    label: 'จำค่าคอลัมน์ของหน้านี้',
                  }}
                  extraActions={
                    <ColumnPicker
                      {...debtorColumnPickerProps}
                      rememberOptions={{
                        enabled: rememberDebtorPreferences.enabled,
                        onChange: rememberDebtorPreferences.setEnabled,
                        label: 'จำค่าคอลัมน์ของหน้านี้',
                      }}
                    />
                  }
                />
              </div>
              <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm bg-white">
                <HistoryTable
                  data={filteredDebtorRows}
                  visibleColumns={visibleDebtorColumns}
                  onColumnOrderChange={handleDebtorColumnOrderChange}
                  nonSortableKeys={DEBTOR_ALL_COLUMN_KEYS}
                  emptyMessage={debtorFilterText ? 'ไม่พบรายการที่ค้นหา' : 'ไม่มีข้อมูลลูกหนี้ค้างชำระ'}
                />
              </div>
            </div>
          )}

          </div>
        </div>
      </StepFormLayout>

      {/* Contract Lookup Modal */}
      <LookupModal
        open={isContractModalOpen}
        onClose={() => setIsContractModalOpen(false)}
        title="ค้นหาเลขที่สัญญา"
        columns={[
          { key: 'branch', label: 'สาขา' },
          { key: 'contractNo', label: 'เลขสัญญา' },
          { key: 'customerCode', label: 'รหัสลูกค้า' },
          { key: 'firstName', label: 'ชื่อ' },
          { key: 'lastName', label: 'สกุล' },
          { key: 'chassisNo', label: 'เลขตัวถัง' },
          { key: 'reservationNo', label: 'เลขใบจอง' },
          { key: 'saleType', label: 'ประเภทการขาย' }
        ]}
        data={[]}
        onSelect={handleContractSelect}
      />

      {/* Dynamic Field Lookup Modal */}
      {activeLookup && (
        <LookupModal
          open={!!activeLookup}
          onClose={() => setActiveLookup(null)}
          title={LOOKUP_CONFIG[activeLookup].title}
          columns={LOOKUP_CONFIG[activeLookup].columns}
          data={lookupData[activeLookup]}
          onSelect={(item) => {
            set(activeLookup, item.code);
            setActiveLookup(null);
          }}
        />
      )}
    </div>
  );
};

export default SalesEditInstallmentPage;
