import React, { useState, useRef, useEffect } from 'react';
import { TbSearch, TbFileSearch, TbFilter, TbRefresh, TbChevronUp, TbChevronDown } from 'react-icons/tb';
import { Button, SectionTitle, PageHeader } from '@/components';
import { InputField, DatePicker } from '@/components/forms';
import { LookupInput } from '@/features/stock/components';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa6';

// Local SelectInput component with modern styling
const SelectInput = ({ label, value, onChange, options, className = '' }: any) => (
  <div className={`flex flex-col gap-2 ${className}`}>
    {label && <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">{label}</label>}
    <select
      value={value}
      onChange={onChange}
      className="w-full bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 outline-none transition-all rounded-xl border border-slate-200 focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 cursor-pointer"
    >
      {options.map((opt: any) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

// Mock Data for the grid
const MOCK_DATA = [
  {
    id: 1,
    branch: 'B001',
    contractType: 'เช่าซื้อ',
    carCondition: 'ใหม่',
    reqNo: 'CR6705-0001',
    reqDate: '2024-05-01',
    buyerName: 'สมชาย ใจดี',
    createdBy: 'admin',
    checkerInfo: 'สมศรี มีสุข / 2024-05-01 10:30',
    waitTime: '2 ชม.',
    approverInfo: 'ผจก. สาขา / 2024-05-01 14:00',
    checkToApproveTime: '3.5 ชม.',
    status: 'อนุมัติแล้ว',
  },
  {
    id: 2,
    branch: 'B001',
    contractType: 'เช่าซื้อ',
    carCondition: 'เก่า',
    reqNo: 'CR6705-0002',
    reqDate: '2024-05-02',
    buyerName: 'สมหญิง รักดี',
    createdBy: 'user1',
    checkerInfo: '-',
    waitTime: '1 วัน',
    approverInfo: '-',
    checkToApproveTime: '-',
    status: 'รอพิจารณา',
  }
];

export default function SalesInstallmentCreditInquiryPage() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const [filter, setFilter] = useState({
    branch: '',
    status: 'W',
    startDate: '',
    endDate: '',
    reqNo: '',
    carCondition: ''
  });
  const [isFilterExpanded, setIsFilterExpanded] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [shouldScroll, setShouldScroll] = useState(false);

  useEffect(() => {
    if (shouldScroll) {
      const timer = setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setShouldScroll(false);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldScroll]);

  const handleSearch = () => {
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      setShouldScroll(true);
      setIsFilterExpanded(false);
    }, 800);
  };

  const handleReset = () => {
    setFilter({
      branch: '',
      status: '',
      startDate: '',
      endDate: '',
      reqNo: '',
      carCondition: ''
    });
  };

  const columns = [
    { key: 'branch', header: 'สาขา', align: 'center' as const },
    { key: 'contractType', header: 'ประเภทสัญญา', align: 'center' as const },
    { key: 'carCondition', header: 'สภาพรถ', align: 'center' as const },
    { key: 'reqNo', header: 'เลขที่ใบคำขอ', align: 'center' as const, className: 'font-bold text-primary-600' },
    { key: 'reqDate', header: 'วันที่สร้าง', align: 'center' as const },
    { key: 'buyerName', header: 'ชื่อผู้ซื้อ' },
    { key: 'createdBy', header: 'ผู้บันทึก' },
    { key: 'checkerInfo', header: 'ผู้ตรวจสินเชื่อ/วันที่ เวลา' },
    { key: 'waitTime', header: 'ระยะเวลารอ', align: 'center' as const },
    { key: 'approverInfo', header: 'ผู้อนุมัติ/วันที่ เวลา' },
    { key: 'checkToApproveTime', header: 'ระยะเวลาอนุมัติ', align: 'center' as const },
    { 
      key: 'status', 
      header: 'สถานะ', 
      align: 'center' as const,
      render: (row: any) => (
        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider
          ${row.status === 'รอพิจารณา' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'}
        `}>
          {row.status}
        </span>
      )
    },
  ];

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden animate-in fade-in duration-300">
      
      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0 shadow-sm">
        <div className="flex-1 flex items-center gap-3">
          <button 
            onClick={() => window.history.back()} 
            className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-xl transition-all border border-slate-200 active:scale-95"
          >
            <FaArrowLeft size={16} />
          </button>
          <div className="flex items-baseline gap-4">
            <PageHeader
              icon={TbFileSearch}
              title="สอบถามใบคำขอ"
              breadcrumbs={[
                { label: 'ฝ่ายขาย', onClick: () => navigate('/sales') },
                { label: 'สอบถามข้อมูล' },
                { label: 'สอบถามใบคำขอ', active: true }
              ]}
              className="border-b-0 pb-0"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="md"
            icon={TbSearch}
            onClick={handleSearch}
            disabled={isSearching}
          >
            {isSearching ? 'กำลังค้นหา...' : 'ประมวลผลหน้าจอ'}
          </Button>
        </div>
      </div>

      {/* Main Content (Scrollable) */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6 bg-slate-50/30">
        
        {/* Unified Filter Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300">
          <div 
            onClick={() => setIsFilterExpanded(!isFilterExpanded)}
            className="px-6 py-4 border-b border-slate-100 flex items-center justify-between cursor-pointer hover:bg-slate-50/50 transition-colors"
          >
            <div className="flex items-center gap-2 text-slate-700">
              <TbFilter className="text-primary-500" size={20} />
              <SectionTitle as="h3" className="text-sm font-bold m-0 uppercase tracking-wider">เงื่อนไขการออกรายงาน (ตัวกรอง)</SectionTitle>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={(e) => { e.stopPropagation(); handleReset(); }}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1"
              >
                <TbRefresh size={14} /> ล้างตัวกรอง
              </button>
              <button className="text-slate-400 hover:text-slate-600 transition-colors">
                {isFilterExpanded ? <TbChevronUp size={20} /> : <TbChevronDown size={20} />}
              </button>
            </div>
          </div>

          {isFilterExpanded && (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <LookupInput
                  label="สาขา"
                  value={filter.branch}
                  onClick={() => {}}
                  placeholder="เลือกรหัส/ชื่อสาขา"
                />
                
                <SelectInput
                  label="สถานะ"
                  value={filter.status}
                  onChange={(e: any) => setFilter({ ...filter, status: e.target.value })}
                  options={[
                    { value: '', label: 'ทั้งหมด' },
                    { value: 'W', label: 'W = รอพิจารณา' },
                    { value: 'L', label: 'L = กำลังตรวจสอบสินเชื่อ (Lockสัญญา)' },
                    { value: 'A', label: 'A = อนุมัติแล้ว' },
                    { value: 'R', label: 'R = ปฏิเสธ' }
                  ]}
                />

                <DatePicker
                  label="วันที่ส่งใบคำขอ (เริ่มต้น)"
                  value={filter.startDate}
                  onChange={(val) => setFilter({ ...filter, startDate: val })}
                />

                <DatePicker
                  label="ถึงวันที่ (สิ้นสุด)"
                  value={filter.endDate}
                  onChange={(val) => setFilter({ ...filter, endDate: val })}
                />

                <InputField
                  label="เลขใบคำขอ"
                  value={filter.reqNo}
                  onChange={(e: any) => setFilter({ ...filter, reqNo: e.target.value })}
                  placeholder="เช่น CR6705-0001"
                />

                <SelectInput
                  label="สภาพรถ"
                  value={filter.carCondition}
                  onChange={(e: any) => setFilter({ ...filter, carCondition: e.target.value })}
                  options={[
                    { value: '', label: 'ทั้งหมด' },
                    { value: 'ใหม่', label: 'ใหม่' },
                    { value: 'เก่า', label: 'เก่า' }
                  ]}
                />
              </div>
            </div>
          )}
        </div>

        {/* Table Section */}
        <div ref={resultRef}>
          <DashboardMainTable
            title="รายการใบคำขอสินเชื่อ"
            icon={TbFileSearch}
            columns={columns}
            data={isSearching ? [] : MOCK_DATA}
            emptyMessage="ไม่พบข้อมูลใบคำขอที่ตรงกับเงื่อนไข"
            isWhiteHeader={true}
          />
        </div>

      </div>
    </div>
  );
}