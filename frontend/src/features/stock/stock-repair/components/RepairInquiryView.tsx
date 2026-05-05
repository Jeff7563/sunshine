import React, { useState, useMemo, useRef } from 'react';
import {
  FaArrowLeft,
  FaFileImport,
  FaListUl,
  FaMagnifyingGlass
} from 'react-icons/fa6';
import {
  TbHistory
} from 'react-icons/tb';
import { DashboardMainTable, LookupModal } from '@/components';

interface RepairInquiryViewProps {
  onBack: () => void;
}

interface RepairInquiryItem {
  id: number;
  job_no: string;
  record_date: string;
  branch_id: string;
  chassis_no: string;
  cost_net: number;
  tax_amount: number;
  total_amount: number;
  created_by: string;
  mechanic_id: string;
  cancelled_by: string;
}

const RepairInquiryView: React.FC<RepairInquiryViewProps> = ({ onBack }) => {
  const [searchType, setSearchType] = useState<'chassis_no' | 'job_no'>('chassis_no');
  const [searchValue, setSearchValue] = useState('');
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Mock data
  const mockHistory: RepairInquiryItem[] = [
    {
      id: 1,
      job_no: 'JOB-260429-001',
      record_date: '2026-04-29',
      branch_id: 'B01',
      chassis_no: 'MRHGB2120NY000001',
      cost_net: 1500.00,
      tax_amount: 105.00,
      total_amount: 1605.00,
      created_by: 'S001',
      mechanic_id: 'M001',
      cancelled_by: '-'
    }
  ];

  const filteredItems = useMemo(() => {
    if (!searchValue) return mockHistory;
    const q = searchValue.toLowerCase();
    return mockHistory.filter(item => {
      if (searchType === 'chassis_no') return item.chassis_no.toLowerCase().includes(q);
      return item.job_no.toLowerCase().includes(q);
    });
  }, [searchValue, searchType]);

  const totals = useMemo(() => {
    return filteredItems.reduce((acc, item) => ({
      cost: acc.cost + item.cost_net,
      tax: acc.tax + item.tax_amount,
      total: acc.total + item.total_amount
    }), { cost: 0, tax: 0, total: 0 });
  }, [filteredItems]);

  const handleImportExcel = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx,.xls,.csv" />

      {/* Header Bar */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md px-8 py-5 border-b border-gray-100 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-2.5 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-orange-500 hover:border-orange-100 transition-all shadow-sm active:scale-95">
            <FaArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-orange-500 rounded-full" />
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">สอบถามรายการซ่อมแต่ละคัน</h1>
          </div>
        </div>
        <button onClick={handleImportExcel} className="px-6 py-2.5 bg-white border border-gray-200 hover:border-emerald-500/50 hover:bg-emerald-50 text-emerald-600 rounded-xl text-base font-semibold flex items-center gap-2 transition-all active:scale-95 shadow-sm">
          <FaFileImport size={18} />
          <span>Import Chassis List</span>
        </button>
      </div>

      <div className="flex-1 overflow-auto p-10 space-y-10 custom-scrollbar">
        {/* Integrated Search Panel */}
        <section className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/5 p-10 relative overflow-hidden">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            {/* Left: Title & Toggle Buttons */}
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gray-50 text-gray-400 rounded-xl border border-gray-100">
                  <FaListUl size={16} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 tracking-tight">ค้นหาข้อมูลประวัติการซ่อม</h3>
              </div>

              <div className="bg-gray-100/60 p-1.5 rounded-[1.5rem] flex items-center gap-1.5 border border-gray-200/50 w-fit">
                <button
                  onClick={() => setSearchType('chassis_no')}
                  className={`px-8 py-2.5 rounded-2xl text-sm font-bold transition-all ${searchType === 'chassis_no' ? 'bg-white text-orange-600 shadow-sm border border-orange-50' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  หมายเลขตัวถัง
                </button>
                <button
                  onClick={() => setSearchType('job_no')}
                  className={`px-8 py-2.5 rounded-2xl text-sm font-bold transition-all ${searchType === 'job_no' ? 'bg-white text-orange-600 shadow-sm border border-orange-50' : 'text-gray-400 hover:text-gray-500'}`}
                >
                  เลขที่ JOB
                </button>
              </div>
            </div>

            {/* Right: Search Input */}
            <div className="relative group/field w-full lg:w-[450px]">
              <div className="relative">
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value.toUpperCase())}
                  placeholder={searchType === 'chassis_no' ? 'ระบุ VIN 17 หลัก...' : 'ระบุเลขที่ JOB...'}
                  className="w-full pl-6 pr-28 py-4 bg-white border border-gray-100 rounded-[1.5rem] text-base font-semibold focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all shadow-sm group-hover/field:border-orange-200"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  <button 
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setIsLookupOpen(true); }}
                    className="w-10 h-10 bg-gray-50 text-gray-400 rounded-xl flex items-center justify-center hover:bg-white hover:text-orange-500 transition-all border border-gray-100 hover:border-orange-300 shadow-sm"
                  >
                    <FaListUl size={16} />
                  </button>
                  <button 
                    type="button"
                    className="w-11 h-11 bg-orange-500 text-white rounded-2xl flex items-center justify-center hover:bg-orange-600 transition-all shadow-lg shadow-orange-200/50 active:scale-95"
                  >
                    <FaMagnifyingGlass size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Standardized Premium Table Section */}
        <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/10 overflow-hidden">
          <DashboardMainTable
            title="ประวัติการซ่อมและเบิกอะไหล่"
            isWhiteHeader={false}
            icon={TbHistory}
            headerActions={
              <div className="flex items-center gap-4">
                <div className="px-5 py-1.5 bg-gray-700/50 text-white/90 rounded-xl text-xs font-bold border border-white/10 flex items-center gap-2">
                  <span className="text-gray-400">พบข้อมูล</span>
                  <span className="text-orange-400">{filteredItems.length}</span>
                  <span className="text-gray-400 text-[10px] uppercase">Records</span>
                </div>
              </div>
            }
            data={filteredItems}
            columns={[
              {
                header: <span className="whitespace-nowrap text-[11px] uppercase tracking-wider text-gray-400">ลำดับ</span>,
                align: 'center',
                width: '80px',
                render: (_, idx) => <span className="text-[13px] font-semibold text-gray-400">{(idx ?? 0) + 1}</span>
              },
              {
                header: <span className="whitespace-nowrap text-[11px] uppercase tracking-wider text-gray-400">เลขที่ JOB</span>,
                key: 'job_no',
                render: (item: RepairInquiryItem) => <span className="text-[13px] font-bold text-gray-900 tracking-tight uppercase whitespace-nowrap">{item.job_no}</span>
              },
              {
                header: <span className="whitespace-nowrap text-[11px] uppercase tracking-wider text-gray-400">วันที่บันทึก</span>,
                key: 'record_date',
                render: (item: RepairInquiryItem) => <span className="text-[13px] font-semibold text-gray-500 tabular-nums">{item.record_date}</span>
              },
              {
                header: <span className="whitespace-nowrap text-[11px] uppercase tracking-wider text-gray-400">สาขา</span>,
                render: (item: RepairInquiryItem) => <span className="text-[13px] font-semibold text-gray-400 italic">{item.branch_id}</span>
              },
              {
                header: <span className="whitespace-nowrap text-[10px] uppercase tracking-wider text-gray-400">เลขตัวถัง</span>,
                key: 'chassis_no',
                width: '14%',
                render: (item: RepairInquiryItem) => <span className="text-[12px] font-bold text-gray-800 tracking-wider uppercase">{item.chassis_no}</span>
              },
              {
                header: <span className="whitespace-nowrap text-[10px] uppercase tracking-wider text-orange-400">ยอดสุทธิ</span>,
                align: 'right',
                width: '8%',
                render: (item: RepairInquiryItem) => <span className="text-[12px] font-bold text-gray-900 tabular-nums">{item.cost_net.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
              },
              {
                header: <span className="whitespace-nowrap text-[10px] uppercase tracking-wider text-gray-400">ภาษี</span>,
                align: 'right',
                width: '7%',
                render: (item: RepairInquiryItem) => <span className="text-[12px] font-semibold text-gray-400 tabular-nums">{item.tax_amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
              },
              {
                header: <span className="whitespace-nowrap text-[10px] uppercase tracking-wider text-gray-400">ยอดรวม</span>,
                align: 'right',
                width: '9%',
                render: (item: RepairInquiryItem) => <span className="text-[12px] font-black text-gray-950 tabular-nums">{item.total_amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
              },
              {
                header: <span className="whitespace-nowrap text-[10px] uppercase tracking-wider text-gray-400">ผู้บันทึก</span>,
                width: '8%',
                render: (item: RepairInquiryItem) => <span className="text-[12px] font-semibold text-gray-500">{item.created_by}</span>
              },
              {
                header: <span className="whitespace-nowrap text-[10px] uppercase tracking-wider text-gray-400">ช่างซ่อม</span>,
                width: '8%',
                render: (item: RepairInquiryItem) => <span className="text-[12px] font-semibold text-gray-500">{item.mechanic_id}</span>
              },
              {
                header: <span className="whitespace-nowrap text-[10px] uppercase tracking-wider text-red-400">ยกเลิกโดย</span>,
                width: '8%',
                render: (item: RepairInquiryItem) => <span className="text-[12px] font-semibold text-red-400/60">{item.cancelled_by}</span>
              }
            ]}
            footer={
              <div className="bg-white border-t border-gray-50 px-10 py-10 flex items-center justify-end">
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block mb-2 mr-2">รวมต้นทุนก่อนภาษี</span>
                    <div className="bg-white border border-gray-200 px-8 py-2.5 rounded-2xl min-w-[180px] flex justify-center">
                      <span className="text-lg font-bold text-gray-800 tabular-nums">{totals.cost.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-widest block mb-2 mr-2">ภาษีมูลค่าเพิ่มสะสม</span>
                    <div className="bg-indigo-50/40 border border-indigo-100 px-8 py-2.5 rounded-2xl min-w-[180px] flex justify-center">
                      <span className="text-lg font-bold text-indigo-500 tabular-nums">{totals.tax.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-orange-600 uppercase tracking-widest block mb-2 mr-2">ยอดเงินรวมสุทธิทั้งสิ้น</span>
                    <div className="bg-white border-2 border-orange-500 px-10 py-2.5 rounded-2xl min-w-[220px] flex justify-center relative overflow-hidden">
                      <span className="text-xl font-black text-gray-950 tabular-nums relative z-10 tracking-tight">{totals.total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                </div>
              </div>
            }
          />
        </div>
      </div>

      {/* Lookup Modal */}
      <LookupModal
        open={isLookupOpen}
        onClose={() => setIsLookupOpen(false)}
        onSelect={(item: RepairInquiryItem) => {
          setSearchValue(searchType === 'chassis_no' ? item.chassis_no : item.job_no);
          setIsLookupOpen(false);
        }}
        title={searchType === 'chassis_no' ? "เลือกหมายเลขตัวถัง" : "เลือกเลขที่ JOB"}
        data={mockHistory} 
        columns={[
          { label: 'เลขที่ JOB', key: 'job_no' },
          { label: 'หมายเลขตัวถัง', key: 'chassis_no' },
          { label: 'วันที่', key: 'record_date' }
        ]}
      />
    </div>
  );
};

export default RepairInquiryView;
