import { useState, useRef } from 'react';
import { FaArrowLeft, FaFileImport, FaMagnifyingGlass, FaListUl } from 'react-icons/fa6';
import { TbClipboardList } from 'react-icons/tb';
import { DashboardMainTable, LookupModal } from '../../components';

type RepairHistoryItem = {
  id: string | number;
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
    id: 1,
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
    if (!searchValue) return false;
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
            {/* Modern Integrated Search Section */}
            <div className="p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative overflow-hidden">
              <div className="flex flex-col gap-6 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gray-50 text-gray-400 rounded-xl border border-gray-100 shadow-sm">
                    <FaListUl size={20} />
                  </div>
                  <h4 className="text-[19px] font-black text-gray-950 tracking-tight">ค้นหาข้อมูลประวัติการซ่อม</h4>
                </div>

                <div className="flex items-center gap-1 bg-gray-100/80 p-1 rounded-[1.5rem] w-fit border border-gray-200/50">
                  <button
                    onClick={() => { setSearchType('chassis_no'); setSearchValue(''); }}
                    className={`px-8 py-3 rounded-[1.25rem] text-[13px] font-bold transition-all ${searchType === 'chassis_no' ? 'bg-white text-orange-600 shadow-md' : 'text-gray-400 hover:text-gray-500'}`}
                  >
                    หมายเลขตัวถัง
                  </button>
                  <button
                    onClick={() => { setSearchType('job_no'); setSearchValue(''); }}
                    className={`px-8 py-3 rounded-[1.25rem] text-[13px] font-bold transition-all ${searchType === 'job_no' ? 'bg-white text-orange-600 shadow-md' : 'text-gray-400 hover:text-gray-500'}`}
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

          <DashboardMainTable
            title="ประวัติการซ่อมและเบิกอะไหล่"
            subtitle={`Total: ${filteredItems.length} Records`}
            isWhiteHeader={true}
            icon={TbClipboardList}
            headerActions={
              <span className="px-5 py-2 bg-orange-50 text-orange-600 rounded-full text-sm font-semibold uppercase tracking-widest border border-orange-100 shadow-sm">
                พบข้อมูล {filteredItems.length} รายการ
              </span>
            }
            data={filteredItems}
            columns={[
              {
                header: 'ลำดับ',
                align: 'center',
                render: (_, idx) => <span className="text-sm font-semibold text-gray-400 group-hover:text-orange-400 transition-colors">{(idx ?? 0) + 1}</span>
              },
              {
                header: 'เลขที่ JOB',
                key: 'job_no',
                render: (item) => (
                  <span className="px-3 py-1 bg-gray-50 text-gray-900 rounded-lg text-sm font-semibold border border-gray-100 group-hover:bg-white group-hover:border-orange-200 group-hover:text-orange-600 transition-all">
                    {item.job_no}
                  </span>
                )
              },
              { header: 'วันที่บันทึก', key: 'job_date', render: (item) => <span className="text-sm font-semibold text-gray-600 tabular-nums">{item.job_date}</span> },
              { header: 'สาขา', key: 'branch_code', render: (item) => <span className="text-sm font-semibold text-gray-400 italic">{item.branch_code}</span> },
              { header: 'Chassis Number', key: 'chassis_no', render: (item) => <span className="text-[14px] font-black text-gray-600 italic tracking-tight">{item.chassis_no}</span> },
              {
                header: 'Cost (Net)',
                align: 'right',
                render: (item) => <span className="text-[14px] font-black text-gray-700 tabular-nums">{item.cost_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              },
              {
                header: 'Tax (Vat)',
                align: 'right',
                render: (item) => <span className="text-[14px] font-black text-gray-400 tabular-nums">{item.tax_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              },
              {
                header: 'จำนวนเงินรวม',
                align: 'right',
                render: (item) => <span className="text-sm font-semibold text-emerald-600 tabular-nums bg-emerald-50/10 group-hover:bg-emerald-50/20 transition-colors px-2 py-1 rounded-lg">{item.total_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              },
              { header: 'ผู้บันทึก', key: 'staff_code', render: (item) => <span className="text-sm font-semibold text-gray-500 uppercase tracking-widest">{item.staff_code}</span> },
              { header: 'ช่างซ่อม', key: 'mechanic_code', render: (item) => <span className="text-sm font-semibold text-gray-500 uppercase tracking-widest">{item.mechanic_code}</span> },
              { header: 'ยกเลิกโดย', key: 'canceller_name', render: (item) => <span className="text-sm font-semibold text-rose-400 italic">{item.canceller_name || '-'}</span> },
            ]}
            footer={
              <div className="bg-white border-t-2 border-orange-500 px-10 py-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.05)]">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center text-orange-500 shadow-inner">
                    <TbClipboardList size={26} />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-gray-400 uppercase tracking-widest block mb-0.5">สรุปรายการประวัติการซ่อม</span>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-gray-950 tracking-tight">{filteredItems.length}</span>
                      <span className="text-sm font-semibold text-gray-300 uppercase tracking-widest">รายการที่พบ</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
                  <div className="text-right">
                    <span className="text-sm font-semibold text-gray-400 uppercase tracking-widest block mb-1.5">ยอดรวมก่อนภาษี</span>
                    <span className="text-xl font-bold text-gray-950 tabular-nums">฿{totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-semibold text-orange-400 uppercase tracking-widest block mb-1.5">ภาษีมูลค่าเพิ่ม (7%)</span>
                    <span className="text-xl font-bold text-orange-600 tabular-nums">฿{totalTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div className="text-right px-10 py-4 bg-orange-500 rounded-[1.5rem] shadow-xl shadow-orange-200 relative overflow-hidden group/grandtotal">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                    <span className="text-sm font-semibold text-orange-100 uppercase tracking-widest block mb-1.5 relative z-10">ยอดเงินรวมสุทธิ</span>
                    <span className="text-3xl font-black text-white tabular-nums relative z-10 tracking-tighter">฿{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>
            }
          />
        </div>
      </div>

      <LookupModal
        open={isChassisModalOpen}
        title={searchType === 'chassis_no' ? "ค้นหาข้อมูลรถ (Chassis Lookup)" : "ค้นหาข้อมูลเลขที่ JOB (Job Lookup)"}
        columns={searchType === 'chassis_no' ? [
          { key: 'chassis_no', label: 'หมายเลขตัวถัง', width: '240px' },
          { key: 'license_plate', label: 'เลขทะเบียน' }
        ] : [
          { key: 'job_no', label: 'เลขที่ JOB', width: '200px' },
          { key: 'job_date', label: 'วันที่รับงาน' },
          { key: 'chassis_no', label: 'หมายเลขตัวถัง' }
        ]}
        data={searchType === 'chassis_no' ? [
          { chassis_no: 'MRHGB2120NY000001', license_plate: '1กข-1234' }
        ] : [
          { job_no: 'JOB-260429-001', job_date: '2026-04-29', chassis_no: 'MRHGB2120NY000001' }
        ]}
        onSelect={(item) => {
          setSearchValue(searchType === 'chassis_no' ? item.chassis_no : item.job_no);
          setChassisModalOpen(false);
        }}
        onClose={() => setChassisModalOpen(false)}
      />
    </div>
  );
};

export default RepairInquiryView;
