import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TbX, TbFileText, TbUser, TbBox, TbCalculator, TbPlus } from 'react-icons/tb';
import { InputField as Input, SelectField as Select, DatePicker as InputDate } from '@/components/forms';
import { StepFormLayout, PageTitle } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import LookupField from '@/components/forms/LookupField';
import LookupModal from '@/components/forms/LookupModal';
import { ModalFrame } from '@/components/ui/Modal';
import CustomerProfilePage from '@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage';
import { SectionTitle } from '@/components/data-display/Typography';
import { Alert } from '@/utils/alerts/sweetalert';
import { calcVat } from '@/utils/core/vat';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { useCurrentBranch } from '@/regionAPI/auth/queries';
import { fetchDocNoByPurpose } from '@/regionAPI/doc/doc_set_document_prefixes';
import { useCtmCustomers } from '@/regionAPI/ctm';
import { usePdProductBrand, usePdProductModel, usePdProductDesignStyle, usePdProductColor, usePdProductSize } from '@/regionAPI/pd';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';

export interface PurchaseRequestFormData {
  request_code: string;
  request_date: string;
  branch_name: string;
  salesperson_name: string;
  customer_id: number | null;
  customer_code: string;
  customer_name: string;
  customer_address: string;
  tax_id: string;
  quotation_id: number | null;
  quotation_code: string;
  product_type: string;
  brand: string;
  model: string;
  type: string;
  color: string;
  size: string;
  condition: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  goods_value: number;
  vat_amount: number;
  grand_total: number;
  remark: string;
  status: string;
}

interface Props {
  onClose: () => void;
  onSave: (data: PurchaseRequestFormData) => void;
}

export interface PurchaseRequestDraftPayload {
  formData: PurchaseRequestFormData;
}

export const PURCHASE_REQUEST_DRAFT_STORAGE_KEY = 'draft_sl_purchase_request';

export const PurchaseRequestForm: React.FC<Props> = ({ onClose, onSave }) => {
  const { account } = useAuth();
  const { branch_code, branch_name } = useCurrentBranch();
  const userName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() || account.acc_user || 'system'
    : 'system';
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'doc_customer' | 'product_details' | 'pricing_details'>('doc_customer');
  const [isTransactionActive, setIsTransactionActive] = useState(false);
  const [includeVat, setIncludeVat] = useState(true);
  const [isCustomerLookupOpen, setIsCustomerLookupOpen] = useState(false);
  const [isNewCustomerOpen, setIsNewCustomerOpen] = useState(false);
  const [isBrandLookupOpen, setIsBrandLookupOpen] = useState(false);
  const [isModelLookupOpen, setIsModelLookupOpen] = useState(false);
  const [isTypeLookupOpen, setIsTypeLookupOpen] = useState(false);
  const [isColorLookupOpen, setIsColorLookupOpen] = useState(false);
  const [isSizeLookupOpen, setIsSizeLookupOpen] = useState(false);

  const { data: customers } = useCtmCustomers();
  const { data: brands } = usePdProductBrand();
  const { data: models } = usePdProductModel();
  const { data: styles } = usePdProductDesignStyle();
  const { data: colors } = usePdProductColor();
  const { data: sizes } = usePdProductSize();

  const emptyForm = (): PurchaseRequestFormData => ({
    request_code: '',
    request_date: new Date().toISOString().split('T')[0] ?? '',
    branch_name: branch_name ?? '',
    salesperson_name: account?.acc_user ?? '',
    customer_id: null,
    customer_code: '',
    customer_name: '',
    customer_address: '',
    tax_id: '',
    quotation_id: null,
    quotation_code: '',
    product_type: 'vehicle',
    brand: '',
    model: '',
    type: '',
    color: '',
    size: '',
    condition: 'ใหม่',
    quantity: 1,
    unit_price: 0,
    total_price: 0,
    goods_value: 0,
    vat_amount: 0,
    grand_total: 0,
    remark: '',
    status: 'draft',
  });

  const [formData, setFormData] = useState<PurchaseRequestFormData>(emptyForm());

  useEffect(() => {
    if (!isTransactionActive || formData.request_code) return;
    fetchDocNoByPurpose('purchase_request', [], branch_code ?? '').then(docNo => {
      if (docNo) setFormData(prev => ({ ...prev, request_code: docNo }));
    });
  }, [branch_code, isTransactionActive, formData.request_code]);

  useEffect(() => {
    const { goodsValue, vatAmount, grandTotal } = calcVat(formData.unit_price || 0, formData.quantity || 0, includeVat);
    setFormData(prev => ({
      ...prev,
      total_price: grandTotal,
      goods_value: goodsValue,
      vat_amount: vatAmount,
      grand_total: grandTotal,
    }));
  }, [formData.quantity, formData.unit_price, includeVat]);

  const handleChange = (field: keyof PurchaseRequestFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const currentDraftIdRef = useRef<string | null>(null);
  const draftStorage = useDraftStorage<PurchaseRequestDraftPayload>(PURCHASE_REQUEST_DRAFT_STORAGE_KEY);

  const saveDraft = () => {
    if (!formData.customer_name) {
      Alert.warning('ไม่สามารถบันทึกร่าง', 'กรุณากรอกชื่อลูกค้าก่อนบันทึกร่าง');
      return;
    }
    if (!currentDraftIdRef.current) {
      currentDraftIdRef.current = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    const draftName = `ร่าง: ${formData.request_code || 'ยังไม่มีเลขที่'} - ${formData.customer_name} (${new Date().toLocaleDateString('th-TH')} ${new Date().toLocaleTimeString('th-TH')})`;
    draftStorage.saveDraft(currentDraftIdRef.current, draftName, { formData }, userName);
    Alert.success('สำเร็จ', 'บันทึกฉบับร่างเรียบร้อยแล้ว');
  };

  const loadDraft = (draftId: string) => {
    const draft = draftStorage.loadDraft(draftId);
    if (!draft) return;
    currentDraftIdRef.current = draftId;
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

  const handleNew = () => {
    if (isTransactionActive) {
      Alert.confirm('ยกเลิกรายการ?', 'ข้อมูลที่กรอกจะถูกล้างทั้งหมด').then(r => {
        if (r.isConfirmed) {
          currentDraftIdRef.current = null;
          setFormData(emptyForm());
          setIsTransactionActive(false);
          setActiveTab('doc_customer');
        }
      });
    } else {
      setIsTransactionActive(true);
    }
  };

  const steps = [
    { id: 'doc_customer', title: 'ข้อมูลเอกสาร & ลูกค้า', subtitle: 'รายละเอียดทั่วไปผู้ยื่นคำขอ', isActive: activeTab === 'doc_customer', onClick: () => setActiveTab('doc_customer') },
    { id: 'product_details', title: 'รายละเอียดสินค้า', subtitle: 'ข้อมูลสเปกแบรนด์และรุ่นสินค้า', isActive: activeTab === 'product_details', onClick: () => setActiveTab('product_details') },
    { id: 'pricing_details', title: 'การคำนวณและคิดราคา', subtitle: 'สรุปยอดเงินและภาษีสุทธิ', isActive: activeTab === 'pricing_details', onClick: () => setActiveTab('pricing_details') },
  ];

  return (
    <StepFormLayout
      header={
        <SalesStickyFormHeader
          title="สร้างใบคำขอซื้อใหม่"
          icon={TbFileText}
          onBack={onClose}
          notifySave={
            isTransactionActive
              ? {
                  triggerId: 'btn-purchase-request-save',
                  editingId: null,
                  onCancel: onClose,
                  onSubmit: () => onSave(formData),
                  onDraft: saveDraft,
                  formData,
                }
              : undefined
          }
          onNew={handleNew}
          newLabel={isTransactionActive ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          newIcon={isTransactionActive ? TbX : TbPlus}
          docNo={formData.request_code}
          docLabel="เลขที่ใบคำขอ"
          leftActions={null}
        />
      }
      steps={steps}
      tools={null}
    >
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        {!isTransactionActive && (
          <div className="absolute inset-0 z-50 bg-white/30 cursor-pointer rounded-xl"
            onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มสร้างใบคำขอ')} />
        )}

        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-800">
            {activeTab === 'doc_customer' ? <><TbUser className="text-primary-500 w-6 h-6" /><PageTitle>ข้อมูลเอกสาร & ลูกค้า</PageTitle></>
              : activeTab === 'product_details' ? <><TbBox className="text-primary-500 w-6 h-6" /><PageTitle>รายละเอียดสินค้า</PageTitle></>
              : <><TbCalculator className="text-primary-500 w-6 h-6" /><PageTitle>การคำนวณและคิดราคา</PageTitle></>}
          </div>
          <span className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
            {formData.status === 'draft' ? 'ฉบับร่าง (Draft)' : formData.status}
          </span>
        </div>

        <div className="p-6">
          {activeTab === 'doc_customer' && (
            <div className="space-y-6">
              <div>
                <SectionTitle className="text-base font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">ข้อมูลเอกสาร</SectionTitle>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Input label="เลขที่ใบคำขอ" value={formData.request_code} disabled placeholder="Auto Generate" />
                  <InputDate label="วันที่ใบคำขอ" value={formData.request_date} onChange={val => handleChange('request_date', val)} />
                  <Input label="สาขาที่ออก" value={formData.branch_name} disabled />
                  <Input label="ผู้ออกใบคำขอ" value={formData.salesperson_name} onChange={e => handleChange('salesperson_name', e.target.value)} />
                </div>
              </div>
              <div>
                <SectionTitle className="text-base font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">อ้างอิงใบเสนอราคา</SectionTitle>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="เลขที่ใบเสนอราคา (อ้างอิง)" value={formData.quotation_code} onChange={e => handleChange('quotation_code', e.target.value)} placeholder="ระบุหากมีการอ้างอิง" />
                </div>
              </div>
              <div>
                <SectionTitle className="text-base font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">ข้อมูลลูกค้า</SectionTitle>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <LookupField label="รหัสลูกค้า" value={formData.customer_code} onClick={() => setIsCustomerLookupOpen(true)} onChange={e => handleChange('customer_code', e.target.value)} />
                  <Input label="ชื่อ-นามสกุล" value={formData.customer_name} onChange={e => handleChange('customer_name', e.target.value)} />
                  <Input label="ที่อยู่" value={formData.customer_address} onChange={e => handleChange('customer_address', e.target.value)} />
                  <Input label="เลขประจำตัวผู้เสียภาษี" value={formData.tax_id} onChange={e => handleChange('tax_id', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'product_details' && (
            <div>
              <SectionTitle className="text-base font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">รายละเอียดสินค้า</SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Select label="ประเภทสินค้า" value={formData.product_type} onChange={e => handleChange('product_type', e.target.value)}
                  options={[{ value: 'vehicle', label: 'รถจักรยานยนต์' }, { value: 'part', label: 'อะไหล่ / อุปกรณ์' }]} />
                <LookupField label="ยี่ห้อ" value={formData.brand} onClick={() => setIsBrandLookupOpen(true)} />
                <LookupField label="รุ่น" value={formData.model} onClick={() => setIsModelLookupOpen(true)} />
                <LookupField label="แบบ" value={formData.type} onClick={() => setIsTypeLookupOpen(true)} />
                <LookupField label="สี" value={formData.color} onClick={() => setIsColorLookupOpen(true)} />
                <LookupField label="ขนาด" value={formData.size} onClick={() => setIsSizeLookupOpen(true)} />
                <Select label="สภาพสินค้า" value={formData.condition} onChange={e => handleChange('condition', e.target.value)}
                  options={[{ value: 'ใหม่', label: 'ใหม่' }, { value: 'มือสอง', label: 'มือสอง' }]} />
              </div>
            </div>
          )}

          {activeTab === 'pricing_details' && (
            <div>
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
                <SectionTitle className="text-base font-bold text-slate-800">การคิดราคาสินค้าและภาษีมูลค่าเพิ่ม</SectionTitle>
                <button
                  type="button"
                  onClick={() => setIncludeVat(v => !v)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                    includeVat
                      ? 'bg-blue-50 border-blue-300 text-blue-700 hover:bg-blue-100'
                      : 'bg-slate-50 border-slate-300 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${includeVat ? 'border-blue-500 bg-blue-500' : 'border-slate-400 bg-white'}`}>
                    {includeVat && <span className="w-2 h-2 rounded-full bg-white block" />}
                  </span>
                  {includeVat ? 'ราคารวม VAT แล้ว (ถอด VAT)' : 'ราคายังไม่รวม VAT (บวก VAT)'}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Input label="จำนวน" value={formData.quantity} onChange={e => handleChange('quantity', Number(e.target.value))} />
                <Input
                  label={includeVat ? 'ราคาต่อหน่วย (รวม VAT)' : 'ราคาต่อหน่วย (ยังไม่รวม VAT)'}
                  value={formData.unit_price}
                  onChange={e => handleChange('unit_price', Number(e.target.value))}
                />
                <Input label="มูลค่าสินค้า (ก่อน VAT)" value={formData.goods_value} disabled className="bg-slate-50" />
                <Input label="มูลค่าภาษี (7%)" value={formData.vat_amount} disabled className="bg-slate-50" />
                <div className="relative">
                  <Input label="ราคาสุทธิ (รวม VAT)" value={formData.grand_total} disabled className="!bg-primary-50/50 !text-primary-700 !font-semibold !text-lg !border-primary-200" />
                  <span className="absolute right-3 top-[38px] text-[10px] font-bold text-primary-500 uppercase pointer-events-none">THB</span>
                </div>
              </div>
              <div className="mt-6">
                <Input label="หมายเหตุ" value={formData.remark} onChange={e => handleChange('remark', e.target.value)} placeholder="หมายเหตุเพิ่มเติม (ถ้ามี)" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lookups */}
      <LookupModal open={isCustomerLookupOpen} title="ค้นหาลูกค้า"
        columns={[{ key: 'customer_code', label: 'รหัสลูกค้า', width: '20%' }, { key: 'full_name', label: 'ชื่อ-นามสกุล', width: '40%' }, { key: 'phone_number_1', label: 'เบอร์โทร', width: '40%' }]}
        data={customers?.map(c => ({
          ...c,
          // backend ส่ง camelCase — ตารางอ้าง customer_code/full_name จึงต้อง map ให้
          customer_code: c.customerCode,
          full_name: `${c.namePrefix || ''}${c.firstName || ''} ${c.lastName || ''}`.trim(),
        })) || []}
        onSelect={row => {
          setFormData(prev => ({ ...prev, customer_id: row.customer_id ?? null, customer_code: row.customerCode ?? row.customer_code ?? '', customer_name: row.full_name ?? '', customer_address: row.current_address || '', tax_id: row.taxId || row.tax_id || '' }));
          setIsCustomerLookupOpen(false);
        }}
        onClose={() => setIsCustomerLookupOpen(false)}
        headerActions={<button type="button" onClick={() => setIsNewCustomerOpen(true)} className="h-8 px-4 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-bold flex items-center gap-1">+ เพิ่มลูกค้าใหม่</button>}
      />
      {isNewCustomerOpen && <ModalFrame title="เพิ่มลูกค้าใหม่" onClose={() => setIsNewCustomerOpen(false)} maxWidth="full"><CustomerProfilePage isModal /></ModalFrame>}

      <LookupModal open={isBrandLookupOpen} title="เลือกยี่ห้อ" columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ชื่อยี่ห้อ' }]} data={brands || []}
        onSelect={row => { setFormData(prev => ({ ...prev, brand: row.brand_name })); setIsBrandLookupOpen(false); }} onClose={() => setIsBrandLookupOpen(false)} />
      <LookupModal open={isModelLookupOpen} title="เลือกรุ่น" columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อรุ่น' }]} data={models || []}
        onSelect={row => { setFormData(prev => ({ ...prev, model: row.model_name })); setIsModelLookupOpen(false); }} onClose={() => setIsModelLookupOpen(false)} />
      <LookupModal open={isTypeLookupOpen} title="เลือกแบบ" columns={[{ key: 'style_code', label: 'รหัส' }, { key: 'style_name', label: 'ชื่อแบบ' }]} data={styles || []}
        onSelect={row => { setFormData(prev => ({ ...prev, type: row.style_name })); setIsTypeLookupOpen(false); }} onClose={() => setIsTypeLookupOpen(false)} />
      <LookupModal open={isColorLookupOpen} title="เลือกสี" columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]} data={colors || []}
        onSelect={row => { setFormData(prev => ({ ...prev, color: row.color_name })); setIsColorLookupOpen(false); }} onClose={() => setIsColorLookupOpen(false)} />
      <LookupModal open={isSizeLookupOpen} title="เลือกขนาด" columns={[{ key: 'size_code', label: 'รหัส' }, { key: 'size_name', label: 'ขนาด' }]} data={sizes || []}
        onSelect={row => { setFormData(prev => ({ ...prev, size: row.size_name })); setIsSizeLookupOpen(false); }} onClose={() => setIsSizeLookupOpen(false)} />
    </StepFormLayout>
  );
};
