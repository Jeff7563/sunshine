import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { 
  TbEdit, TbFileText, TbUser, TbCurrencyBaht, TbCar, TbPlus, TbX
} from 'react-icons/tb';
import { LineTabs } from '@/components/navigation/LineTabs';
import { LookupField, LookupModal } from '@/components/forms';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { MOCK_SALES_INSTALLMENT_CONTRACT } from '../mockData';
import { PageTitle, SectionTitle } from '@/components/data-display/Typography';
import { StepFormLayout, StickyFormHeader } from '@/components';
import { useLeaveConfirmation } from '@/hooks/useLeaveConfirmation';
import { Alert } from '@/utils/sweetalert';
import { FeatureCard, SummaryCard } from '@/components/data-display';
import { MdOutlinePostAdd } from 'react-icons/md';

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

type FieldLookupType = 'contract_status' | 'checker_code' | 'sales_activity_code' | 'collector_code' | 'payment_method_code' | 'salesperson_code' | 'customer_code_tab';

const LOOKUP_CONFIG = {
  contract_status: { title: 'ค้นหาสถานะสัญญา', columns: [{key: 'code', label: 'รหัส'}, {key: 'name', label: 'ชื่อสถานะ'}], data: [{code: 'N', name: 'ปกติ'}, {code: 'C', name: 'ยกเลิก'}] },
  checker_code: { title: 'ค้นหา Checker', columns: [{key: 'code', label: 'รหัส'}, {key: 'name', label: 'ชื่อ-สกุล'}], data: [{code: 'CK01', name: 'สมชาย เช็คเกอร์'}] },
  sales_activity_code: { title: 'ค้นหากิจกรรมการขาย', columns: [{key: 'code', label: 'รหัส'}, {key: 'name', label: 'กิจกรรม'}], data: [{code: 'ACT1', name: 'ออกบูธ'}] },
  collector_code: { title: 'ค้นหาพนักงานเก็บเงิน', columns: [{key: 'code', label: 'รหัส'}, {key: 'name', label: 'ชื่อ-สกุล'}], data: [{code: 'COL1', name: 'สมใจ เก็บเงิน'}] },
  payment_method_code: { title: 'ค้นหาวิธีการชำระ', columns: [{key: 'code', label: 'รหัส'}, {key: 'name', label: 'วิธีการ'}], data: [{code: 'CASH', name: 'เงินสด'}, {code: 'TR', name: 'โอนเงิน'}] },
  salesperson_code: { title: 'ค้นหาพนักงานขาย', columns: [{key: 'code', label: 'รหัส'}, {key: 'name', label: 'ชื่อ-สกุล'}], data: [{code: 'SP01', name: 'ยอดขาย ดีเด่น'}] },
  customer_code_tab: { title: 'ค้นหารหัสลูกค้า', columns: [{key: 'code', label: 'รหัสลูกค้า'}, {key: 'name', label: 'ชื่อ-สกุล'}], data: [{code: 'CUS-001', name: 'สมชาย ใจดี'}] },
};

const SalesEditInstallmentPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ContractFormData>(emptyForm);
  const [activeTab, setActiveTab] = useState<'info' | 'edit' | 'debtors'>('info');
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [activeLookup, setActiveLookup] = useState<FieldLookupType | null>(null);

  const set = <K extends keyof ContractFormData>(field: K, value: ContractFormData[K]) =>
    setFormData((prev) => ({ ...prev, [field]: value }));

  const handleNew = () => {
    Swal.fire({
      title: 'ยืนยันเริ่มรายการใหม่?',
      text: 'ข้อมูลที่คุณกรอกหรือค้นหาไว้จะถูกล้างทั้งหมด',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316', // primary-500 for primary actions
      cancelButtonColor: '#9ca3af',
      confirmButtonText: 'ยืนยัน',
      cancelButtonText: 'ยกเลิก'
    }).then((result) => {
      if (result.isConfirmed) {
        setFormData(emptyForm);
      }
    });
  };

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

  const handleContractSelect = (item: any) => {
    setFormData({ 
      ...emptyForm, 
      ...MOCK_SALES_INSTALLMENT_CONTRACT,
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

  const handleStartNew = () => {
    handleNew();
    setIsTransactionActive(true);
  };

  const header = (
    <StickyFormHeader 
      title="บันทึกเปลี่ยนรหัสลูกค้าหรือเปลี่ยนสถานะสัญญาเช่าซื้อ" 
      icon={TbEdit}
      onNew={handleStartNew}
      onInquiry={handleInquiry}
      onSave={handleSave}
      saveLabel="บันทึก"
      isNew={!formData.contract_no}
      newLabel={isTransactionActive ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
      newIcon={isTransactionActive ? TbX : TbPlus}
      onBack={handleGoBack}
      docNo={formData.contract_no || '--'}
    />
  );

  return (
    <div className="relative min-h-0">
      <StepFormLayout
        header={header}
        steps={tabs}
        tools={null}
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          {!isTransactionActive && (
            <div 
              className="absolute inset-0 z-50 bg-white/30 cursor-pointer"
              onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มทำรายการ')}
            />
          )}
          <div className="p-6">
          
          {activeTab === 'info' && (
            <div className="space-y-8">
              {/* Lookup Field */}
              <div className="max-w-xl bg-gradient-to-br from-zinc-50/50 to-white border border-zinc-200/50 p-6 rounded-2xl shadow-sm">
                <LookupField
                  label="ค้นหาสัญญาเช่าซื้อ"
                  value={formData.contract_no}
                  onClick={() => setIsContractModalOpen(true)}
                  placeholder="ค้นหาเลขที่สัญญา"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Document Info Card */}
                <div className="bg-white border border-zinc-200/60 rounded-2xl p-6 shadow-sm hover:shadow transition-all duration-300 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-accent-50 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2" />
                  <h3 className="text-sm font-bold text-zinc-850 flex items-center gap-2 mb-5 pb-3 border-b border-zinc-100">
                    <div className="p-1.5 bg-accent-50 text-accent-600 rounded-lg">
                      <TbFileText className="w-4 h-4" />
                    </div>
                    ข้อมูลเอกสาร
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">สัญญาเลขที่</span>
                        <span className="text-sm font-bold text-zinc-700 font-mono">{formData.contract_no || '-'}</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">สาขา</span>
                        <span className="text-sm font-medium text-zinc-700">{formData.branch || '-'}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-50">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">เลขที่ใบจอง</span>
                        <span className="text-sm font-bold text-zinc-750 font-mono">{formData.booking_no || '-'}</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">วันทำสัญญา</span>
                        <span className="text-sm font-medium text-zinc-700">{formData.contract_date || '-'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Customer Info Card */}
                <div className="bg-white border border-zinc-200/60 rounded-2xl p-6 shadow-sm hover:shadow transition-all duration-300 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-accent-50 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2" />
                  <h3 className="text-sm font-bold text-zinc-850 flex items-center gap-2 mb-5 pb-3 border-b border-zinc-100">
                    <div className="p-1.5 bg-accent-50 text-accent-600 rounded-lg">
                      <TbUser className="w-4 h-4" />
                    </div>
                    ข้อมูลลูกค้า
                  </h3>
                  <div className="space-y-4">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">รหัสลูกค้า</span>
                      <span className="text-sm font-bold text-zinc-700 font-mono">{formData.customer_code || '-'}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-50">
                      <div className="col-span-1 space-y-0.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">คำนำหน้า</span>
                        <span className="text-sm font-semibold text-zinc-750">{formData.prefix || '-'}</span>
                      </div>
                      <div className="col-span-2 space-y-0.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">ชื่อจริง - นามสกุล</span>
                        <span className="text-sm font-bold text-zinc-850">
                          {formData.first_name ? `${formData.first_name} ${formData.last_name || ''}`.trim() : '-'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Price Info Card */}
                <div className="bg-white border border-zinc-200/60 rounded-2xl p-6 shadow-sm hover:shadow transition-all duration-300 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-accent-50 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2" />
                  <h3 className="text-sm font-bold text-zinc-850 flex items-center gap-2 mb-5 pb-3 border-b border-zinc-100">
                    <div className="p-1.5 bg-accent-50 text-accent-600 rounded-lg">
                      <TbCurrencyBaht className="w-4 h-4" />
                    </div>
                    ข้อมูลราคาและตัวรถ
                  </h3>
                  <div className="space-y-3.5">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">เลขตัวถัง</span>
                      <span className="text-xs font-bold text-zinc-750 font-mono bg-zinc-50 px-2 py-1 rounded border border-zinc-100 inline-block">{formData.chassis_no || '-'}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1.5 border-t border-zinc-50">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">ชำระเงินแล้ว</span>
                        <span className="text-sm font-bold text-emerald-600">{formData.paid_amount ? `฿${Number(formData.paid_amount).toLocaleString()}` : '-'}</span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">ราคาขาย</span>
                        <span className="text-sm font-bold text-primary-600">{formData.sale_price ? `฿${Number(formData.sale_price).toLocaleString()}` : '-'}</span>
                      </div>
                    </div>
                    <div className="space-y-0.5 pt-1.5 border-t border-zinc-50">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">ราคาขายหน้าร้าน</span>
                      <span className="text-sm font-bold text-zinc-700">{formData.shop_price ? `฿${Number(formData.shop_price).toLocaleString()}` : '-'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'edit' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <LookupField 
                  id="contract_status" 
                  label="สถานะสัญญา" 
                  value={formData.contract_status}
                  onClick={() => setActiveLookup('contract_status')} 
                  placeholder="เลือกสถานะ" 
                />
                <LookupField 
                  id="checker_code" 
                  label="Checker" 
                  value={formData.checker_code}
                  onClick={() => setActiveLookup('checker_code')} 
                />
                <LookupField 
                  id="sales_activity_code" 
                  label="กิจกรรมการขาย" 
                  value={formData.sales_activity_code}
                  onClick={() => setActiveLookup('sales_activity_code')} 
                />
                <LookupField 
                  id="collector_code" 
                  label="พนักงานเก็บเงิน" 
                  value={formData.collector_code}
                  onClick={() => setActiveLookup('collector_code')} 
                />
                <LookupField 
                  id="payment_method_code" 
                  label="วิธีการชำระค่างวด" 
                  value={formData.payment_method_code}
                  onClick={() => setActiveLookup('payment_method_code')} 
                />
                <LookupField 
                  id="salesperson_code" 
                  label="พนักงานขาย" 
                  value={formData.salesperson_code}
                  onClick={() => setActiveLookup('salesperson_code')} 
                />
              </div>

              <div className="h-px w-full bg-gray-200" />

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
                  onClick={() => setActiveLookup('customer_code_tab')} 
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-2xl p-6 bg-white shadow-sm">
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

                <div className="border border-gray-200 rounded-2xl p-6 bg-white shadow-sm">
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
          )}

          {activeTab === 'debtors' && (
            <div>
              <DashboardMainTable
                title="ลูกหนี้อื่นค้างชำระ (ที่จะต้องโอนให้ลูกค้าใหม่)"
                icon={TbCar}
                columns={[
                  { header: 'เลขที่ค้างหนี้', key: 'debtNo' },
                  { header: 'วันที่ค้างหนี้', key: 'debtDate' },
                  { header: 'เลขที่สัญญา', key: 'contractNo' },
                  { header: 'รหัสลูกค้า', key: 'customerCode' },
                  { header: 'ชำระค่า', key: 'paymentFor' },
                  { header: 'จำนวนเงิน', key: 'amount', align: 'right' },
                  { header: 'ค้างชำระ', key: 'outstandingAmount', align: 'right' },
                ]}
                data={[]}
              />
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
        data={[
          { 
            branch: 'สำนักงานใหญ่', 
            contractNo: 'CON-001', 
            customerCode: 'CUS-001',
            firstName: 'สมชาย',
            lastName: 'ใจดี',
            chassisNo: 'CH-99991',
            reservationNo: 'RES-001',
            saleType: 'ขายผ่อน'
          }
        ]}
        onSelect={handleContractSelect}
      />

      {/* Dynamic Field Lookup Modal */}
      {activeLookup && (
        <LookupModal
          open={!!activeLookup}
          onClose={() => setActiveLookup(null)}
          title={LOOKUP_CONFIG[activeLookup].title}
          columns={LOOKUP_CONFIG[activeLookup].columns}
          data={LOOKUP_CONFIG[activeLookup].data}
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