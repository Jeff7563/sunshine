import { useState, useRef } from 'react';
import { FaArrowLeft, FaFileImport, FaFileExport } from 'react-icons/fa6';
import { TbSearch, TbClipboardList } from 'react-icons/tb';
import { PageHeader, LookupModal } from '../../components';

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
  const [items, setItems] = useState<RepairHistoryItem[]>(mockHistory);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportExcel = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      // Logic for importing Excel to query multiple chassis numbers
      alert(`นำเข้าไฟล์ ${file.name} เรียบร้อย (จำลอง)`);
      e.target.value = '';
    } catch (error) {
      alert('ไม่สามารถนำเข้าข้อมูลได้');
    }
  };

  const filteredItems = items.filter(item => 
    (!chassisNo || item.chassis_no.includes(chassisNo)) &&
    (item.job_no.includes(searchTerm) || item.chassis_no.includes(searchTerm))
  );

  const totalCost = filteredItems.reduce((sum, item) => sum + item.cost_amount, 0);
  const totalTax = filteredItems.reduce((sum, item) => sum + item.tax_amount, 0);
  const grandTotal = filteredItems.reduce((sum, item) => sum + item.total_amount, 0);

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full flex flex-col bg-slate-50">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".xlsx, .xls, .csv" 
        className="hidden" 
      />

      {/* Top Bar */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-slate-200 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all active:scale-95 shadow-sm">
            <FaArrowLeft size={16} />
          </button>
          <PageHeader icon={TbClipboardList} title="สอบถามประวัติซ่อม" breadcrumbs={[{ label: 'Repair' }, { label: 'Inquiry', active: true }]} />
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleImportExcel}
            className="px-6 py-2.5 bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-600 hover:text-white rounded-xl text-[13px] font-semibold flex items-center gap-2 transition-all shadow-sm active:scale-95"
          >
            <FaFileImport size={14} /> Import Excel
          </button>
          <button className="px-6 py-2.5 bg-indigo-50 text-indigo-600 border border-indigo-200 hover:bg-indigo-600 hover:text-white rounded-xl text-[13px] font-semibold flex items-center gap-2 transition-all shadow-sm active:scale-95">
            <FaFileExport size={14} /> Export Excel
          </button>
        </div>
      </div>

      <div className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto space-y-6">
          
          {/* Search Filter Box */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-6 items-end">
            <div className="flex-1 space-y-2">
              <label className="text-[13px] font-semibold text-slate-700 leading-tight">หมายเลขตัวถัง</label>
              <div className="flex gap-2">
                <input
                  value={chassisNo}
                  onChange={e => setChassisNo(e.target.value)}
                  placeholder="ระบุหรือค้นหาหมายเลขตัวถัง..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all"
                />
                <button 
                  onClick={() => setChassisModalOpen(true)}
                  className="px-4 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-all flex items-center justify-center text-slate-600"
                >
                  <TbSearch size={18} />
                </button>
              </div>
            </div>
            <div className="flex-1 space-y-2">
              <label className="text-[13px] font-semibold text-slate-700 leading-tight">ค้นหาเพิ่มเติม (เลข JOB)</label>
              <input
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="ระบุเลขที่ใบ JOB..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all"
              />
            </div>
            <button className="px-8 py-2.5 bg-accent-600 text-white rounded-xl text-[14px] font-semibold hover:bg-accent-700 shadow-sm transition-all active:scale-95 flex items-center gap-2">
              <TbSearch size={18} /> ค้นหา
            </button>
          </div>

          {/* Table Container */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200">
                    <th className="px-4 py-4 w-12 text-center">#</th>
                    <th className="px-4 py-4">เลขที่ใบ JOB</th>
                    <th className="px-4 py-4">วันที่ JOB</th>
                    <th className="px-4 py-4">รหัสสาขา</th>
                    <th className="px-4 py-4">หมายเลขตัวถัง</th>
                    <th className="px-4 py-4 text-right">มูลค่าต้นทุน</th>
                    <th className="px-4 py-4 text-right">ภาษี</th>
                    <th className="px-4 py-4 text-right">ยอดรวมภาษี</th>
                    <th className="px-4 py-4">รหัสพนักงาน</th>
                    <th className="px-4 py-4">รหัสช่างซ่อม</th>
                    <th className="px-4 py-4">ผู้ยกเลิก</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredItems.length > 0 ? filteredItems.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-4 text-center text-xs font-semibold text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-4 text-[13px] font-bold text-slate-800">{item.job_no}</td>
                      <td className="px-4 py-4 text-[13px] font-semibold text-slate-600">{item.job_date}</td>
                      <td className="px-4 py-4 text-[13px] font-semibold text-slate-600">{item.branch_code}</td>
                      <td className="px-4 py-4 text-[13px] font-mono font-semibold text-indigo-600">{item.chassis_no}</td>
                      <td className="px-4 py-4 text-[13px] font-bold text-slate-700 text-right tabular-nums">{item.cost_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="px-4 py-4 text-[13px] font-bold text-slate-700 text-right tabular-nums">{item.tax_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="px-4 py-4 text-[13px] font-bold text-emerald-600 text-right tabular-nums">{item.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                      <td className="px-4 py-4 text-[13px] font-semibold text-slate-600">{item.staff_code}</td>
                      <td className="px-4 py-4 text-[13px] font-semibold text-slate-600">{item.mechanic_code}</td>
                      <td className="px-4 py-4 text-[13px] font-semibold text-rose-500">{item.canceller_name || '-'}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={11} className="px-4 py-12 text-center text-slate-400 font-medium">
                        ไม่พบประวัติการซ่อม
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Total Footer Row */}
            <div className="bg-slate-100/50 border-t border-slate-200 px-4 py-4 flex items-center justify-between">
              <span className="text-[13px] font-bold text-slate-600 pl-4">รวมทั้งสิ้น ({filteredItems.length} รายการ)</span>
              <div className="flex items-center gap-10 pr-4">
                <div className="text-right">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">มูลค่าต้นทุนรวม</span>
                  <span className="text-[15px] font-bold text-slate-800 tabular-nums">{totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">ภาษีรวม</span>
                  <span className="text-[15px] font-bold text-slate-800 tabular-nums">{totalTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="text-right">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-0.5">ยอดรวมภาษีทั้งสิ้น</span>
                  <span className="text-[16px] font-bold text-emerald-600 tabular-nums">{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <LookupModal
        open={isChassisModalOpen}
        title="ค้นหาหมายเลขตัวถัง"
        columns={[
          { key: 'chassis_no', label: 'หมายเลขตัวถัง' },
          { key: 'license_plate', label: 'ทะเบียน' }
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
