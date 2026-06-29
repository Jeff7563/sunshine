import React, { useState, useEffect } from 'react';
import { TbX, TbFileInvoice, TbUser, TbBox, TbCalculator, TbPrinter, TbMail, TbPlus } from 'react-icons/tb';
import { InputField as Input, SelectField as Select, DatePicker as InputDate } from '@/components/forms';
import { StepFormLayout, PageTitle, Button } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import LookupField from '@/components/forms/LookupField';
import LookupModal from '@/components/forms/LookupModal';
import { ModalFrame } from '@/components/ui/Modal';
import CustomerProfilePage from '@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage';
export interface QuotationItem {
  id: number;
  quotation_code: string;
  quotation_date: string;
  branch_name: string;
  salesperson_name: string;
  customer_id: number | null;
  customer_code: string;
  customer_name: string;
  customer_address: string;
  tax_id: string;
  product_type: 'vehicle' | 'part';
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
  status: 'draft' | 'issued' | 'approved' | 'rejected' | 'cancelled';
}
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useCurrentBranch } from '@/regionAPI/auth/hook';
import { fetchDocNoByPurpose } from '@/regionAPI/doc/doc_set_document_prefixes/generateDocNo';
import { useCtmCustomers } from '@/regionAPI/ctm';

import { 
  usePdProductBrand,
  usePdProductModel,
  usePdProductDesignStyle,
  usePdProductColor,
  usePdProductSize
} from '@/regionAPI/pd';
import { SectionTitle } from '@/components/data-display/Typography';
import { Alert } from '@/utils/sweetalert';
import { calcVat } from '@/utils/vat';

interface QuotationFormProps {
  item?: QuotationItem;
  onClose: () => void;
  onSave: (data: any) => void;
}

export const QuotationForm: React.FC<QuotationFormProps> = ({ item, onClose, onSave }) => {
  const { account } = useAuth();
  const { branch_code, branch_name } = useCurrentBranch();
  const branchFromToken = branch_name ?? '';
  const salespersonFromToken = account?.acc_user ?? '';

  const [activeTab, setActiveTab] = useState<'doc_customer' | 'product_details' | 'pricing_details'>('doc_customer');
  const [isTransactionActive, setIsTransactionActive] = useState(!!item);

  const handleNew = () => {
    if (isTransactionActive || item) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((result) => {
        if (result.isConfirmed) {
          fetchDocNoByPurpose('quotation', [], branch_code ?? '').then(docNo => {
            setFormData(prev => ({ ...prev, quotation_code: docNo ?? '' }));
          });
          setFormData({
            quotation_code: '',
            quotation_date: new Date().toISOString().split('T')[0],
            branch_name: branchFromToken,
            salesperson_name: salespersonFromToken,
            customer_id: null,
            customer_code: '',
            customer_name: '',
            customer_address: '',
            tax_id: '',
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
            status: 'draft',
          });
          setIsTransactionActive(false);
          setActiveTab('doc_customer');
        }
      });
    } else {
      setIsTransactionActive(true);
    }
  };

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

  const [formData, setFormData] = useState<Partial<QuotationItem>>({
    quotation_code: '',
    quotation_date: new Date().toISOString().split('T')[0],
    branch_name: branchFromToken,
    salesperson_name: salespersonFromToken,
    
    customer_id: null,
    customer_code: '',
    customer_name: '',
    customer_address: '',
    tax_id: '',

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

    status: 'draft',
    ...item
  });

  useEffect(() => {
    if (item) return;
    fetchDocNoByPurpose('quotation', [], branch_code ?? '').then(docNo => {
      if (docNo) setFormData(prev => ({ ...prev, quotation_code: docNo }));
    });
  }, [branch_code]);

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

  const handleChange = (field: keyof QuotationItem, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const stepItems = [
    {
      id: 'doc_customer',
      title: 'ข้อมูลเอกสาร & ลูกค้า',
      subtitle: 'รายละเอียดทั่วไปผู้เสนอราคา',
      isActive: activeTab === 'doc_customer',
      onClick: () => setActiveTab('doc_customer')
    },
    {
      id: 'product_details',
      title: 'รายละเอียดสินค้า',
      subtitle: 'ข้อมูลสเปกแบรนด์และรุ่นสินค้า',
      isActive: activeTab === 'product_details',
      onClick: () => setActiveTab('product_details')
    },
    {
      id: 'pricing_details',
      title: 'การคำนวณและคิดราคา',
      subtitle: 'สรุปยอดเงินและภาษีสุทธิ',
      isActive: activeTab === 'pricing_details',
      onClick: () => setActiveTab('pricing_details')
    }
  ];

  const tools = (
    <div className="flex flex-col gap-3">
      <button 
        type="button"
        onClick={() => window.print()}
        className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-blue-500 hover:bg-blue-50 transition-all group"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors">
            <TbPrinter size={18} />
          </div>
          <div>
            <p className="text-[13px] font-medium text-zinc-700 group-hover:text-blue-700 leading-none">พิมพ์ใบเสนอราคา</p>
            <p className="text-[11px] text-zinc-500 mt-1.5 leading-none">ออกเอกสารฉบับร่างพิมพ์</p>
          </div>
        </div>
      </button>

      <button 
        type="button"
        onClick={() => alert('กำลังส่งอีเมลให้ลูกค้า...')}
        className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-amber-500 hover:bg-amber-50 transition-all group"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-colors">
            <TbMail size={18} />
          </div>
          <div>
            <p className="text-[13px] font-medium text-zinc-700 group-hover:text-amber-700 leading-none">ส่งอีเมล</p>
            <p className="text-[11px] text-zinc-500 mt-1.5 leading-none">แนบไฟล์ PDF ส่งให้ลูกค้า</p>
          </div>
        </div>
      </button>
    </div>
  );

  return (
    <StepFormLayout
      header={
        <SalesStickyFormHeader
          title={item ? 'แก้ไขใบเสนอราคา' : 'สร้างใบเสนอราคาใหม่'}
          icon={TbFileInvoice}
          onBack={onClose}
          onInquiry={onClose}
          onCancel={onClose}
          onNew={handleNew}
          newLabel="เพิ่มรายการใหม่"
          onSave={() => onSave(formData)}
          docNo={item ? item.quotation_code : formData.quotation_code}
          docLabel="เลขที่ใบเสนอราคา"
          leftActions={null}
        />
      }
    >
      {/* Right Column (Main Form Content) */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <LineTabs
              tabs={stepItems.map(s => ({
                id: s.id,
                label: s.title,
              }))}
              activeTab={activeTab}
              onChange={(id) => setActiveTab(id as any)}
              className="!z-10 !static !border-none !px-0 !pt-0"
            />
          </div>
          <div className="flex items-center gap-3 pl-4 py-2 shrink-0 border-l border-zinc-100">
            <Button
              variant="outline"
              icon={TbPrinter}
              onClick={() => window.print()}
              className="h-8 text-xs px-3 font-semibold shadow-sm"
            >
              พิมพ์ใบเสนอราคา
            </Button>
            <Button
              variant="outline"
              icon={TbMail}
              onClick={() => alert('กำลังส่งอีเมลให้ลูกค้า...')}
              className="h-8 text-xs px-3 font-semibold shadow-sm"
            >
              ส่งอีเมล
            </Button>
            <span className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic whitespace-nowrap">
              {formData.status === 'draft' ? 'ฉบับร่าง (Draft)' : 'เผยแพร่แล้ว'}
            </span>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'doc_customer' && (
            <div className="space-y-6">
              <div>
                <SectionTitle className="text-base font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">ข้อมูลเอกสาร</SectionTitle>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Input 
                    label="เลขที่ใบเสนอราคา" 
                    value={formData.quotation_code} 
                    disabled 
                    placeholder="Auto Generate"
                    className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                  />
                  <InputDate 
                    label="วันที่ใบเสนอราคา" 
                    value={formData.quotation_date || ''} 
                    onChange={(val) => handleChange('quotation_date', val)}
                    className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                  />
                  <Input
                    label="สาขาที่ออก"
                    value={formData.branch_name}
                    disabled
                    className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                  />
                  <Input 
                    label="ผู้ออกใบเสนอราคา" 
                    value={formData.salesperson_name} 
                    onChange={(e) => handleChange('salesperson_name', e.target.value)}
                    className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                  />
                </div>
              </div>

              <div className="mt-8">
                <SectionTitle className="text-base font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">ข้อมูลลูกค้า</SectionTitle>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <LookupField
                    label="รหัสลูกค้า"
                    value={formData.customer_code}
                    onClick={() => setIsCustomerLookupOpen(true)}
                    readOnly={false}
                    onChange={(e) => handleChange('customer_code', e.target.value)}
                    className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                  />
                  <Input 
                    label="ชื่อ-นามสกุล" 
                    value={formData.customer_name} 
                    onChange={(e) => handleChange('customer_name', e.target.value)}
                    className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                  />
                  <Input 
                    label="ที่อยู่" 
                    value={formData.customer_address} 
                    onChange={(e) => handleChange('customer_address', e.target.value)}
                    className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                  />
                  <Input 
                    label="เลขประจำตัวผู้เสียภาษี" 
                    value={formData.tax_id} 
                    onChange={(e) => handleChange('tax_id', e.target.value)}
                    className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'product_details' && (
            <div>
              <SectionTitle className="text-base font-bold text-slate-800 mb-4 pb-2 border-b border-slate-100">ข้อมูลรายละเอียดตัวสินค้า</SectionTitle>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Select 
                  label="ประเภทสินค้า" 
                  value={formData.product_type} 
                  onChange={(e) => handleChange('product_type', e.target.value)}
                  options={[
                    { value: 'vehicle', label: 'รถจักรยานยนต์' },
                    { value: 'part', label: 'อะไหล่ / อุปกรณ์ตกแต่ง' }
                  ]}
                  className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                />
                <LookupField 
                  label="ยี่ห้อ" 
                  value={formData.brand} 
                  onClick={() => setIsBrandLookupOpen(true)}
                  className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                />
                <LookupField 
                  label="รุ่น" 
                  value={formData.model} 
                  onClick={() => setIsModelLookupOpen(true)}
                  className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                />
                <LookupField 
                  label="แบบ" 
                  value={formData.type} 
                  onClick={() => setIsTypeLookupOpen(true)}
                  className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                />
                <LookupField 
                  label="สี" 
                  value={formData.color} 
                  onClick={() => setIsColorLookupOpen(true)}
                  className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                />
                <LookupField 
                  label="ขนาด" 
                  value={formData.size} 
                  onClick={() => setIsSizeLookupOpen(true)}
                  className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                />
                <Select 
                  label="สภาพสินค้า" 
                  value={formData.condition} 
                  onChange={(e) => handleChange('condition', e.target.value)}
                  options={[
                    { value: 'ใหม่', label: 'ใหม่' },
                    { value: 'มือสอง', label: 'มือสอง' }
                  ]}
                  className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                />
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
                <Input
                  label="จำนวน"
                  value={formData.quantity}
                  onChange={(e) => handleChange('quantity', Number(e.target.value))}
                  className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                />
                <Input
                  label={includeVat ? 'ราคาต่อหน่วย (รวม VAT)' : 'ราคาต่อหน่วย (ยังไม่รวม VAT)'}
                  value={formData.unit_price}
                  onChange={(e) => handleChange('unit_price', Number(e.target.value))}
                  className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
                />
                <Input label="มูลค่าสินค้า (ก่อน VAT)" value={formData.goods_value} disabled className="!bg-slate-50 !h-[38px] !px-3 !py-2 !text-sm !rounded-lg" />
                <Input label="มูลค่าภาษี (7%)" value={formData.vat_amount} disabled className="!bg-slate-50 !h-[38px] !px-3 !py-2 !text-sm !rounded-lg" />
                <div className="relative">
                  <Input
                    label="ราคาสุทธิ (รวม VAT)"
                    value={formData.grand_total}
                    disabled
                    className="!bg-primary-50/50 !text-primary-700 !font-semibold !text-lg !border-primary-200"
                  />
                  <span className="absolute right-3 top-[38px] text-[10px] font-bold text-primary-500 uppercase pointer-events-none">THB</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lookups */}
      <LookupModal
        open={isCustomerLookupOpen}
        title="ค้นหาลูกค้า"
        columns={[
          { key: 'customer_code', label: 'รหัสลูกค้า', width: '20%' },
          { key: 'full_name', label: 'ชื่อ-นามสกุล', width: '40%' },
          { key: 'phone_number_1', label: 'เบอร์โทร', width: '40%' },
        ]}
        data={customers?.map(c => ({
          ...c, 
          full_name: `${c.prefix_name || ''}${c.first_name || ''} ${c.last_name || ''}`
        })) || []}
        onSelect={(row) => {
          setFormData(prev => ({
            ...prev,
            customer_id: row.customer_id ?? null,
            customer_code: row.customer_code ?? '',
            customer_name: row.full_name ?? '',
            customer_address: row.current_address || '',
            tax_id: row.tax_id || ''
          }));
          setIsCustomerLookupOpen(false);
        }}
        onClose={() => setIsCustomerLookupOpen(false)}
        headerActions={
          <button
            type="button"
            onClick={() => setIsNewCustomerOpen(true)}
            className="h-8 px-4 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
          >
            + เพิ่มลูกค้าใหม่
          </button>
        }
      />

      {isNewCustomerOpen && (
        <ModalFrame title="เพิ่มลูกค้าใหม่" onClose={() => setIsNewCustomerOpen(false)} maxWidth="full">
          <CustomerProfilePage isModal />
        </ModalFrame>
      )}

      <LookupModal
        open={isBrandLookupOpen}
        title="เลือกยี่ห้อ"
        columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ชื่อยี่ห้อ' }]}
        data={brands || []}
        onSelect={(row) => {
          setFormData(prev => ({ ...prev, brand: row.brand_name }));
          setIsBrandLookupOpen(false);
        }}
        onClose={() => setIsBrandLookupOpen(false)}
      />

      <LookupModal
        open={isModelLookupOpen}
        title="เลือกรุ่น"
        columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อรุ่น' }]}
        data={models || []}
        onSelect={(row) => {
          setFormData(prev => ({ ...prev, model: row.model_name }));
          setIsModelLookupOpen(false);
        }}
        onClose={() => setIsModelLookupOpen(false)}
      />

      <LookupModal
        open={isTypeLookupOpen}
        title="เลือกแบบ"
        columns={[{ key: 'style_code', label: 'รหัส' }, { key: 'style_name', label: 'ชื่อแบบ' }]}
        data={styles || []}
        onSelect={(row) => {
          setFormData(prev => ({ ...prev, type: row.style_name }));
          setIsTypeLookupOpen(false);
        }}
        onClose={() => setIsTypeLookupOpen(false)}
      />

      <LookupModal
        open={isColorLookupOpen}
        title="เลือกสี"
        columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]}
        data={colors || []}
        onSelect={(row) => {
          setFormData(prev => ({ ...prev, color: row.color_name }));
          setIsColorLookupOpen(false);
        }}
        onClose={() => setIsColorLookupOpen(false)}
      />

      <LookupModal
        open={isSizeLookupOpen}
        title="เลือกขนาด"
        columns={[{ key: 'size_code', label: 'รหัส' }, { key: 'size_name', label: 'ขนาด' }]}
        data={sizes || []}
        onSelect={(row) => {
          setFormData(prev => ({ ...prev, size: row.size_name }));
          setIsSizeLookupOpen(false);
        }}
        onClose={() => setIsSizeLookupOpen(false)}
      />
    </StepFormLayout>
  );
};
