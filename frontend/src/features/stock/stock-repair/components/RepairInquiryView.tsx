import { useState, useRef } from 'react';
import { FaArrowLeft, FaFileImport, FaMagnifyingGlass, FaListUl } from 'react-icons/fa6';
import { TbClipboardList, TbTruckDelivery, TbSearch } from 'react-icons/tb';
import { PageHeader, LookupModal, EmptyState } from '../../components';

type RepairHistoryItem = {
  job_no: string;
  job_date: string;
  branch_code: string;
  chassis_no: string;
  cost_amount: number;
  tax_amount: number;
  total_amount: number;
  staff_code: string;
  mechanic_code: string;
  canceller_name: string;
};

// Mock data based on the columns requested
const mockHistory: RepairHistoryItem[] = [
  {
    job_no: 'JOB-260429-001',
    job_date: '2026-04-29',
    branch_code: 'B01',
    chassis_no: 'MRHGB2120NY000001',
    cost_amount: 1500.00,
    tax_amount: 105.00,
    total_amount: 1605.00,
    staff_code: 'S001',
    mechanic_code: 'M001',
    canceller_name: '',
  }
];

type Props = {
  onBack: () => void;
};

const RepairInquiryView = ({ onBack }: Props) => {
  const [searchType, setSearchType] = useState<'chassis_no' | 'job_no'>('chassis_no');
  const [searchValue, setSearchValue] = useState('');
  const [isChassisModalOpen, setChassisModalOpen] = useState(false);
  const [items] = useState<RepairHistoryItem[]>(mockHistory);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportExcel = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      console.log(`Importing file ${file.name}`);
      e.target.value = '';
    } catch (error) {
      console.error('Failed to import file');
    }
  };

  const filteredItems = items.filter(item => {
    if (!searchValue) return true;
    if (searchType === 'chassis_no') return item.chassis_no.toLowerCase().includes(searchValue.toLowerCase());
    if (searchType === 'job_no') return item.job_no.toLowerCase().includes(searchValue.toLowerCase());
    return true;
  });

  const totalCost = filteredItems.reduce((sum, item) => sum + item.cost_amount, 0);
  const totalTax = filteredItems.reduce((sum, item) => sum + item.tax_amount, 0);
  const grandTotal = filteredItems.reduce((sum, item) => sum + item.total_amount, 0);

  return (
    <div className="h-full flex flex-col bg-gray-50/50">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".xlsx, .xls, .csv"
        className="hidden"
      />

      {/* Top Bar - V4 Refined Style (No Black Bar) */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md px-8 py-4 border-b border-gray-100 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack} 
            className="p-2.5 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-orange-500 hover:border-orange-100 transition-all shadow-sm active:scale-95"
          >
            <FaArrowLeft size={14} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-1 h-8 bg-orange-500 rounded-full" />
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">สอบถามประวัติการซ่อมบำรุง</h1>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Repair & Maintenance History Inquiry</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleImportExcel}
            className="px-6 py-2.5 bg-white border border-gray-200 hover:border-emerald-500/50 hover:bg-emerald-50 text-gray-500 hover:text-emerald-600 rounded-xl text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 shadow-sm"
          >
            <FaFileImport size={14} className="text-emerald-500" /> 
            <span>Import Chassis List</span>
          </button>
        </div>
      </div>

      <div className="flex-1 p-10 overflow-y-auto">
        <div className="max-w-[1600px] mx-auto space-y-8">

          {/* Integrated Search Filter - Following "Search Receiving Document" Pattern */}
          <section className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden shadow-sm group">
            <div className="p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2 transition-all duration-700 group-hover:scale-110" />

              {/* Left: Search Type Selection */}
              <div className="flex flex-col gap-5 relative z-10">
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-orange-50 text-orange-500 rounded-2xl border border-orange-100 shadow-inner"><TbSearch size={22} /></div>
                   <div>
                     <h3 className="text-lg font-bold text-gray-900 tracking-tight">ค้นหาข้อมูลประวัติการซ่อม</h3>
                     <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Query Historical Repair Records</p>
                   </div>
                </div>
                <div className="flex items-center gap-2 bg-gray-100 p-1.5 rounded-[1.25rem] w-fit border border-gray-200/50">
                  <button
                    onClick={() => setSearchType('chassis_no')}
                    className={`px-8 py-2.5 rounded-xl text-[13px] font-bold transition-all ${
                      searchType === 'chassis_no'
                        ? 'bg-white text-orange-600 border border-orange-100 shadow-sm'
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    หมายเลขตัวถัง
                  </button>
                  <button
                    onClick={() => setSearchType('job_no')}
                    className={`px-8 py-2.5 rounded-xl text-[13px] font-bold transition-all ${
                      searchType === 'job_no'
                        ? 'bg-white text-orange-600 border border-orange-100 shadow-sm'
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    เลขที่ JOB
                  </button>
                </div>
              </div>

              {/* Right: Integrated Search Input */}
              <div className="flex items-center gap-4 relative z-10">
                <div className="relative group/field">
                  <input 
                    type="text" 
                    value={searchValue} 
                    onChange={(e) => setSearchValue(e.target.value)}
                    placeholder={searchType === 'chassis_no' ? 'ระบุหมายเลขตัวถัง...' : 'ระบุเลขที่ JOB...'} 
                    className="bg-white border-2 border-gray-100 pl-6 pr-24 py-4 rounded-[1.5rem] text-[15px] font-bold text-gray-800 w-full lg:w-[400px] outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all placeholder:text-gray-300 shadow-sm group-hover/field:border-orange-200"
                  />
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                    <button 
                      onClick={() => setChassisModalOpen(true)}
                      className="w-10 h-10 bg-gray-50 text-gray-400 rounded-xl flex items-center justify-center hover:bg-white hover:text-orange-500 transition-all border border-gray-100 hover:border-orange-300 shadow-sm"
                      title="Lookup ข้อมูล"
                    >
                      <FaListUl size={16} />
                    </button>
                    <button 
                      className="w-10 h-10 bg-orange-500 text-white rounded-xl flex items-center justify-center hover:bg-orange-600 transition-all border border-orange-400 shadow-lg shadow-orange-200/50"
                      title="ค้นหา"
                    >
                      <FaMagnifyingGlass size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Table Container - Refined (No Black Header) */}
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/20 overflow-hidden flex flex-col">
            <div className="bg-gray-50/50 px-10 py-7 flex items-center justify-between border-b border-gray-100">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white border border-gray-200 rounded-2xl text-gray-900 shadow-sm">
                  <TbClipboardList size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 tracking-tight">ประวัติการซ่อมและเบิกอะไหล่</h3>
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-1">Repair Activities & Parts Withdrawal History</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                 <span className="px-5 py-2 bg-gray-950 text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-gray-200/50">
                   {filteredItems.length} Records Found
                 </span>
              </div>
            </div>

            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[1300px]">
                <thead>
                  <tr className="bg-gray-50/80 text-[11px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100">
                    <th className="px-8 py-5 w-20 text-center">No.</th>
                    <th className="px-6 py-5">Job Number</th>
                    <th className="px-6 py-5">Record Date</th>
                    <th className="px-6 py-5">Branch</th>
                    <th className="px-6 py-5">Chassis Number</th>
                    <th className="px-6 py-5 text-right">Cost (Net)</th>
                    <th className="px-6 py-5 text-right">Tax (Vat)</th>
                    <th className="px-6 py-5 text-right">Total Amount</th>
                    <th className="px-6 py-5">Recorder</th>
                    <th className="px-6 py-5">Mechanic</th>
                    <th className="px-6 py-5 text-rose-500">Cancel By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredItems.length > 0 ? filteredItems.map((item, idx) => (
                    <tr key={idx} className="hover:bg-orange-50/20 transition-all group">
                      <td className="px-8 py-5 text-center text-[11px] font-black text-gray-300 group-hover:text-orange-400 transition-colors">{idx + 1}</td>
                      <td className="px-6 py-5">
                        <span className="px-3 py-1 bg-gray-50 text-gray-900 rounded-lg text-[13px] font-black border border-gray-100 group-hover:bg-white group-hover:border-orange-200 group-hover:text-orange-600 transition-all">
                          {item.job_no}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-[13px] font-bold text-gray-500 tabular-nums">{item.job_date}</td>
                      <td className="px-6 py-5 text-[12px] font-bold text-gray-400 italic">{item.branch_code}</td>
                      <td className="px-6 py-5 text-[14px] font-black text-gray-600 italic tracking-tight">{item.chassis_no}</td>
                      <td className="px-6 py-5 text-[14px] font-black text-gray-700 text-right tabular-nums">{item.cost_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-5 text-[14px] font-black text-gray-400 text-right tabular-nums">{item.tax_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-5 text-[15px] font-black text-emerald-600 text-right tabular-nums bg-emerald-50/10 group-hover:bg-emerald-50/20 transition-colors">{item.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-5 text-[12px] font-bold text-gray-500 uppercase tracking-widest">{item.staff_code}</td>
                      <td className="px-6 py-5 text-[12px] font-bold text-gray-500 uppercase tracking-widest">{item.mechanic_code}</td>
                      <td className="px-6 py-5 text-[12px] font-bold text-rose-400 italic">{item.canceller_name || '-'}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={11} className="px-10 py-24">
                        <EmptyState description="ไม่พบประวัติการซ่อมบำรุงสำหรับหมายเลขตัวถังหรือเลขที่ JOB ที่ระบุ" />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Total Footer Row - Premium Dark Style (More Compact) */}
            <div className="bg-gray-950 border-t-2 border-orange-500 px-10 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-gray-900 border border-gray-800 rounded-xl flex items-center justify-center text-orange-500 shadow-inner">
                   <TbClipboardList size={24} />
                </div>
                <div>
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] block mb-0.5">Inquiry History Summary</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-black text-white">{filteredItems.length}</span>
                    <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">Records Found</span>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
                <div className="text-right">
                  <span className="text-[9px] font-black text-gray-500 uppercase tracking-[0.2em] block mb-1">Net Cost Amount</span>
                  <span className="text-lg font-black text-gray-400 tabular-nums">฿{totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-black text-orange-500 uppercase tracking-[0.2em] block mb-1">Vat 7% Total</span>
                  <span className="text-lg font-black text-orange-600 tabular-nums">฿{totalTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="text-right px-8 py-3 bg-gray-900 border border-gray-800 rounded-2xl shadow-xl relative overflow-hidden group/grandtotal">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                  <span className="text-[9px] font-black text-orange-500 uppercase tracking-[0.2em] block mb-1 relative z-10">Grand Total Amount</span>
                  <span className="text-2xl font-black text-white tabular-nums relative z-10 tracking-tight">฿{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <LookupModal
        open={isChassisModalOpen}
        title="ค้นหาข้อมูลรถ (Chassis Lookup)"
        columns={[
          { key: 'chassis_no', label: 'หมายเลขตัวถัง', width: '240px' },
          { key: 'license_plate', label: 'เลขทะเบียน' }
        ]}
        data={[{ chassis_no: 'MRHGB2120NY000001', license_plate: '1กข-1234' }]}
        onSelect={(item) => {
          setSearchValue(item.chassis_no);
          setSearchType('chassis_no');
          setChassisModalOpen(false);
        }}
        onClose={() => setChassisModalOpen(false)}
      />
    </div>
  );
};

export default RepairInquiryView;
