import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { 
  TbEdit, TbFileText, TbUser, TbCurrencyBaht, TbCar
} from 'react-icons/tb';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import { LineTabs } from '@/components/navigation/LineTabs';
import { LookupField, LookupModal } from '@/components/forms';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { MOCK_SALES_INSTALLMENT_CONTRACT } from '../mockData';
import { PageTitle, SectionTitle } from '@/components/data-display/Typography';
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


  const tabs = [
    { id: 'info', label: 'ข้อมูลเอกสารและลูกค้า', icon: TbFileText },
    { id: 'edit', label: 'แก้ไขสัญญาเช่าซื้อ', icon: TbEdit },
    { id: 'debtors', label: 'แสดงลูกหนี้อื่นค้างชำระ', icon: TbCar },
  ] as const;

  const header = (
    <StickyFormHeader 
      title="บันทึกเปลี่ยนรหัสลูกค้าหรือเปลี่ยนสถานะสัญญาเช่าซื้อ" 
      icon={TbEdit}
      onNew={handleNew}
      onInquiry={handleInquiry}
      onSave={handleSave}
      saveLabel="บันทึก"
      onVoid={() => {}}
      voidLabel="ยกเลิก"
      onBack={() => navigate('/sales/installment/dashboard')}
    />
  );

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <div className="flex flex-col h-full bg-white">
        {header}
        
        <LineTabs
          tabs={tabs as any}
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as any)}
        />

        <div className="flex-1 min-h-0 bg-gray-50/30 p-8">
          <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm space-y-4">