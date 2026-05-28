import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { 
  TbEdit, TbFileText, TbUser, TbCurrencyBaht, TbCar, TbQuestionMark
} from 'react-icons/tb';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { LookupField, LookupModal } from '@/components/forms';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { MOCK_SALES_INSTALLMENT_CONTRACT, MOCK_SALES_INSTALLMENT_INQUIRY_ROWS } from '../mockData';
import { FaSearch } from 'react-icons/fa';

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
const labelCls = 'text-sm font-bold text-gray-700 block mb-1.5';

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
  const [activeTab, setActiveTab] = useState<'edit' | 'debtors'>('edit');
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
      confirmButtonColor: '#f97316', // orange-500 for primary actions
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
        confirmButtonColor: '#f97316'
      });
      return;
    }

    Swal.fire({
      title: 'ยืนยันการบันทึกการแก้ไข?',
      text: `ต้องการแก้ไขข้อมูลสัญญาเช่าซื้อเลขที่ ${formData.contract_no} ใช่หรือไม่?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#f97316',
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
            confirmButtonColor: '#f97316'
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

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <StickyFormHeader 
        title="บันทึกเปลี่ยนรหัสลูกค้าหรือเปลี่ยนสถานะสัญญาเช่าซื้อ" 
        subtitle="ค้นหาสัญญาเช่าซื้อเพื่อแก้ไขข้อมูลหรือจัดการสถานะ"
        onNew={handleNew}
        onInquiry={handleInquiry}
        onSave={handleSave}
        saveLabel="บันทึก"
        onVoid={() => console.log('ยกเลิก')}
        voidLabel="ยกเลิก"
        onBack={() => navigate('/sales/installment/contract')}
      />

      <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          
          {/* Main Info Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 md:p-8 space-y-8">
              
              {/* Lookup Field */}
              <div className="max-w-xl">
                <LookupField
                  label="ค้นหาสัญญาเช่าซื้อ"
                  value={formData.contract_no}
                  onClick={() => setIsContractModalOpen(true)}
                  placeholder="ค้นหาเลขที่สัญญา"
                />
              </div>
              
              <div className="h-px w-full bg-gray-100" />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Document Info */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-accent-600 uppercase tracking-widest flex items-center gap-2">
                    <div className="p-1.5 bg-accent-50 rounded-lg">
                      <TbFileText className="w-4 h-4" />
                    </div>
                    ข้อมูลเอกสาร
                  </h4>
                  <div className="space-y-3">
                    <Field label="สัญญาเลขที่">
                      <input type="text" className={inputCls} value={formData.contract_no} readOnly />
                    </Field>
                    <Field label="สาขา">
                      <input type="text" className={inputCls} value={formData.branch} readOnly />
                    </Field>
                    <Field label="เลขที่ใบจอง">
                      <input type="text" className={inputCls} value={formData.booking_no} readOnly />
                    </Field>
                    <Field label="วันทำสัญญา">
                      <input type="text" className={inputCls} value={formData.contract_date} readOnly />
                    </Field>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-accent-600 uppercase tracking-widest flex items-center gap-2">
                    <div className="p-1.5 bg-accent-50 rounded-lg">
                      <TbUser className="w-4 h-4" />
                    </div>
                    ข้อมูลลูกค้า
                  </h4>
                  <div className="space-y-3">
                    <Field label="รหัสลูกค้า">
                      <input type="text" className={inputCls} value={formData.customer_code} readOnly />
                    </Field>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-1">
                        <Field label="คำนำหน้า">
                          <input type="text" className={inputCls} value={formData.prefix} readOnly />
                        </Field>
                      </div>
                      <div className="col-span-2">
                        <Field label="ชื่อจริง">
                          <input type="text" className={inputCls} value={formData.first_name} readOnly />
                        </Field>
                      </div>
                    </div>
                    <Field label="นามสกุล">
                      <input type="text" className={inputCls} value={formData.last_name} readOnly />
                    </Field>
                  </div>
                </div>

                {/* Price Info */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-accent-600 uppercase tracking-widest flex items-center gap-2">
                    <div className="p-1.5 bg-accent-50 rounded-lg">
                      <TbCurrencyBaht className="w-4 h-4" />
                    </div>
                    ข้อมูลราคา
                  </h4>
                  <div className="space-y-3">
                    <Field label="เลขตัวถัง">
                      <input type="text" className={inputCls} value={formData.chassis_no} readOnly />
                    </Field>
                    <Field label="ชำระเงินแล้ว">
                      <input type="text" className={inputCls} value={formData.paid_amount} readOnly />
                    </Field>
                    <Field label="ราคาขาย">
                      <input type="text" className={inputCls} value={formData.sale_price} readOnly />
                    </Field>
                    <Field label="ราคาขายหน้าร้าน">
                      <input type="text" className={inputCls} value={formData.shop_price} readOnly />
                    </Field>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Tabs Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex border-b border-gray-100">
              {[
                { id: 'edit', label: 'แก้ไขสัญญาเช่าซื้อ', icon: <TbEdit className="w-5 h-5" /> },
                { id: 'debtors', label: 'แสดงลูกหนี้อื่นค้างชำระ', icon: <TbCar className="w-5 h-5" /> },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as 'edit' | 'debtors')}
                  className={`flex-1 flex justify-center items-center gap-2.5 px-6 py-4 text-[15px] font-bold transition-all border-b-2 ${activeTab === tab.id
                      ? 'border-accent-500 bg-accent-50/50 text-accent-700'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6 md:p-8 min-h-[400px]">
              {/* Tab: แก้ไขสัญญาเช่าซื้อ */}
              {activeTab === 'edit' && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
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

                  <div className="h-px w-full bg-gray-100" />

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
                    <div className="border border-gray-200 rounded-2xl p-6 bg-gray-50/50">
                      <p className="text-[15px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                        การคำนวณเบี้ยปรับ
                      </p>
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

                    <div className="border border-gray-200 rounded-2xl p-6 bg-gray-50/50">
                      <p className="text-[15px] font-bold text-gray-800 mb-4 flex items-center gap-2">
                        วิธีคำนวณส่วนลดตัดสด
                      </p>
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

              {/* Tab: ลูกหนี้อื่นค้างชำระ */}
              {activeTab === 'debtors' && (
                <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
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
        </div>
      </div>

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