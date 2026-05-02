import { useState, useRef } from 'react';
import { FaArrowLeft, FaFileImport, FaMagnifyingGlass } from 'react-icons/fa6';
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
  const [searchTerm, setSearchTerm] = useState('');
  const [chassisNo, setChassisNo] = useState('');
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
      // Logic for importing Excel to query multiple chassis numbers
      console.log(`Importing file ${file.name}`);
      e.target.value = '';
    } catch (error) {
      console.error('Failed to import file');
    }
  };

  const filteredItems = items.filter(item =>
    (!chassisNo || item.chassis_no.includes(chassisNo)) &&
    (item.job_no.toLowerCase().includes(searchTerm.toLowerCase()) || item.chassis_no.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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

      {/* Top Bar - V4 Premium Style */}
      <div className="sticky top-0 z-50 bg-gray-950 px-8 py-5 border-b border-orange-500/30 flex items-center justify-between shadow-2xl shrink-0">
        <div className="flex items-center gap-6">
          <button 
            onClick={onBack} 
            className="p-3 bg-gray-900 border border-gray-800 rounded-2xl text-gray-400 hover:text-white hover:bg-gray-800 transition-all shadow-inner active:scale-95"
          >
            <FaArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-10 bg-orange-500 rounded-full" />
            <PageHeader icon={TbClipboardList} title="สอบถามประวัติการซ่อมบำรุง" breadcrumbs={[]} />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleImportExcel}
            className="px-8 py-3 bg-white/5 border border-white/10 hover:border-emerald-500/50 hover:bg-emerald-500/10 text-gray-300 hover:text-emerald-400 rounded-2xl text-sm font-bold flex items-center gap-2.5 transition-all active:scale-95 shadow-sm"
          >
            <FaFileImport size={16} /> 
            <span>Import Chassis List</span>
          </button>
        </div>
      </div>

      <div className="flex-1 p-10 overflow-y-auto">
        <div className="max-w-[1600px] mx-auto space-y-10">

          {/* Search Filter Box - V4 Style */}
          <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2 transition-all duration-700" />
            
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
              <div className="md:col-span-5 space-y-3">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block ml-1">
                  หมายเลขตัวถัง (Chassis Number)
                </label>
                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <TbTruckDelivery className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
                    <input
                      value={chassisNo}
                      onChange={e => setChassisNo(e.target.value)}
                      placeholder="ระบุหมายเลขตัวถัง..."
                      className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-gray-200 text-sm font-bold text-gray-700 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all bg-gray-50/30 focus:bg-white shadow-sm"
                    />
                  </div>
                  <button
                    onClick={() => setChassisModalOpen(true)}
                    className="p-3.5 bg-white border-2 border-gray-100 hover:border-orange-200 text-gray-400 hover:text-orange-500 rounded-2xl transition-all shadow-sm active:scale-95"
                  >
                    <TbSearch size={22} />
                  </button>
                </div>
              </div>

              <div className="md:col-span-4 space-y-3">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block ml-1">
                  ค้นหาเพิ่มเติม (Search Keywords)
                </label>
                <div className="relative">
                  <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                  <input
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    placeholder="เลข JOB, ชื่อรุ่น, รหัส..."
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-gray-200 text-sm font-bold text-gray-700 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 outline-none transition-all bg-gray-50/30 focus:bg-white shadow-sm"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <button className="w-full py-4 bg-gray-950 text-white rounded-2xl text-sm font-bold hover:bg-orange-500 transition-all flex items-center justify-center gap-3 shadow-xl shadow-gray-200/50 hover:shadow-orange-200/50 border border-gray-800 hover:border-orange-400 active:scale-95">
                  <FaMagnifyingGlass size={16} /> ค้นหาข้อมูล
                </button>
              </div>
            </div>
          </div>

          {/* Table Container - V4 Style */}
          <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/20 overflow-hidden flex flex-col">
            <div className="bg-gray-950 px-10 py-6 flex items-center justify-between border-b-2 border-orange-500">
              <div className="flex items-center gap-4">
                <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
                  <TbClipboardList size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">ประวัติการซ่อมและเบิกอะไหล่</h3>
                  <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mt-1">Detailed Repair & Parts Replacement Records</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                 <span className="px-4 py-1.5 bg-orange-500 text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-orange-500/20">
                   {filteredItems.length} Records Found
                 </span>
              </div>
            </div>

            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[1200px]">
                <thead>
                  <tr className="bg-gray-50 text-[11px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                    <th className="px-8 py-5 w-16 text-center">No.</th>
                    <th className="px-6 py-5 bg-orange-100 text-orange-700">Job Number</th>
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
                    <tr key={idx} className="hover:bg-orange-50/30 transition-all group">
                      <td className="px-8 py-5 text-center text-xs font-black text-gray-300 group-hover:text-orange-400">{idx + 1}</td>
                      <td className="px-6 py-5 text-[14px] font-black text-orange-600 bg-orange-50/40 group-hover:text-orange-700 transition-colors">{item.job_no}</td>
                      <td className="px-6 py-5 text-[13px] font-bold text-gray-500">{item.job_date}</td>
                      <td className="px-6 py-5 text-[13px] font-bold text-gray-400 italic">{item.branch_code}</td>
                      <td className="px-6 py-5 text-[14px] font-mono font-bold text-gray-600 italic tracking-tight">{item.chassis_no}</td>
                      <td className="px-6 py-5 text-[14px] font-black text-gray-700 text-right tabular-nums">{item.cost_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-5 text-[14px] font-black text-gray-400 text-right tabular-nums">{item.tax_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-5 text-[15px] font-black text-emerald-600 text-right tabular-nums bg-emerald-50/10">{item.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="px-6 py-5 text-[13px] font-bold text-gray-500">{item.staff_code}</td>
                      <td className="px-6 py-5 text-[13px] font-bold text-gray-500">{item.mechanic_code}</td>
                      <td className="px-6 py-5 text-[13px] font-bold text-rose-500 italic">{item.canceller_name || '-'}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={11} className="px-10 py-20">
                        <EmptyState description="ไม่พบประวัติการซ่อมบำรุงสำหรับหมายเลขตัวถังที่ระบุ กรุณาลองตรวจสอบใหม่อีกครั้ง" />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Total Footer Row - V4 Premium */}
            <div className="bg-gray-50/80 border-t border-gray-100 px-10 py-8 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl border border-gray-200 flex items-center justify-center text-gray-400 shadow-sm">
                   <TbClipboardList size={20} />
                </div>
                <span className="text-sm font-black text-gray-600 uppercase tracking-widest">
                  Summary Total <span className="text-gray-300 ml-2">/</span> <span className="text-orange-500 ml-2">{filteredItems.length} Items</span>
                </span>
              </div>
              
              <div className="flex items-center gap-16 pr-6">
                <div className="text-right">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block mb-2">Net Cost Amount</span>
                  <span className="text-xl font-black text-gray-900 tabular-nums">฿{totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] block mb-2">Vat 7% Total</span>
                  <span className="text-xl font-black text-gray-400 tabular-nums">฿{totalTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="text-right px-6 py-3 bg-emerald-50 rounded-2xl border border-emerald-100 shadow-inner">
                  <span className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] block mb-1.5">Grand Total Amount</span>
                  <span className="text-2xl font-black text-emerald-600 tabular-nums">฿{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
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
          setChassisNo(item.chassis_no);
          setChassisModalOpen(false);
        }}
        onClose={() => setChassisModalOpen(false)}
      />
    </div>
  );
};

export default RepairInquiryView;
