import React, { useState } from 'react';
import { FaArrowLeft, FaListUl } from 'react-icons/fa6';
import { TbHistory, TbSearch, TbArrowsTransferDown, TbBuildingWarehouse, TbUserCircle } from 'react-icons/tb';
import { DashboardMainTable, LookupModal, SummaryCard } from '@/components';
import { AuditLogTimeline } from '@/features/stock/components';
import { Alert } from '@/utils/sweetalert';
import { useVehicleMaster } from '@/features/stock/hooks/useVehicleMaster';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

interface TransferInquiryViewProps {
  onBack: () => void;
}

const TransferInquiryView: React.FC<TransferInquiryViewProps> = ({ onBack }) => {
  const [searchType, setSearchType] = useState<'chassis_no' | 'contract_no'>('chassis_no');
  const [searchValue, setSearchValue] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [isLookupOpen, setIsLookupOpen] = useState(false);

  const [vehicleInfo, setVehicleInfo] = useState<any>(null);
  const [transferHistory, setTransferHistory] = useState<any[]>([]);
  const { vehicles } = useVehicleMaster();

  const handleSearch = (value?: string) => {
    const q = (value || searchValue).toUpperCase();
    if (!q) {
      setHasResult(false);
      setVehicleInfo(null);
      setTransferHistory([]);
      return;
    }

    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      const found = vehicles.find(v => 
        v.chassis_no.includes(q) || v.contract_no?.includes(q)
      );

      if (found) {
        setHasResult(true);
        setVehicleInfo(found);
        // Simulate transfer history
        setTransferHistory([
          {
            id: 1,
            transfer_no: 'TRF-2024-0012',
            transfer_date: '2024-05-10',
            type: 'branch',
            from: 'สาขาสำนักงานใหญ่ (HQ)',
            to: 'สาขาชลบุรี (CHB)',
            status: 'completed',
            user: 'ADMIN'
          },
          {
            id: 2,
            transfer_no: 'TRF-2024-0005',
            transfer_date: '2024-03-15',
            type: 'warehouse',
            from: 'คลังหน้าร้าน',
            to: 'คลังเก็บรถ (PDI)',
            status: 'completed',
            user: 'STAFF01'
          }
        ]);
        Alert.toast('ค้นหาข้อมูลสำเร็จ', 'success');
      } else {
        setHasResult(false);
        Alert.error('ไม่พบข้อมูล', 'ไม่พบหมายเลขตัวถังหรือเลขที่สัญญาที่ระบุ');
      }
    }, 500);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50">
      {/* Header Bar */}
      <div className="sticky top-0 z-50 bg-white px-8 py-5 border-b border-slate-200 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-2.5 bg-white border border-slate-200 rounded-lg text-slate-400 hover:text-primary-500 hover:border-primary-100 transition-all shadow-sm">
            <FaArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-4">
            <SectionTitle as="h1" className="text-2xl font-bold text-slate-900 tracking-tight">สอบถามประวัติการโอนย้ายรายคัน</SectionTitle>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar">
        <div className="p-10 max-w-[1600px] mx-auto space-y-8">

          {/* Search Panel */}
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 relative">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 text-slate-400 border border-slate-100 rounded-lg">
                    <TbHistory size={20} />
                  </div>
                  <SectionTitle as="h3" className="text-lg font-bold text-slate-800 tracking-tight">ค้นหาประวัติการเคลื่อนย้ายรถ</SectionTitle>
                </div>

                <div className="bg-slate-50 p-1 rounded-lg flex items-center gap-1 border border-slate-100 w-fit">
                  {['chassis_no', 'contract_no'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setSearchType(type as any)}
                      className={`px-6 py-2 rounded-md text-sm font-semibold transition-all ${searchType === type ? 'bg-white text-slate-800 shadow-sm border border-slate-200' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      {type === 'chassis_no' ? 'เลขตัวถัง' : 'เลขที่สัญญา'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full lg:w-[500px] relative">
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder={searchType === 'chassis_no' ? 'ระบุหมายเลขตัวถัง...' : 'ระบุเลขที่สัญญา...'}
                  className="w-full pl-5 pr-32 py-3 bg-white border border-slate-200 rounded-xl text-base font-normal focus:border-primary-500 outline-none transition-all shadow-sm placeholder:text-slate-300"
                />
                <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                  <button onClick={() => setIsLookupOpen(true)} className="w-10 h-10 bg-slate-50 border border-slate-200 text-slate-400 rounded-lg flex items-center justify-center hover:text-primary-500 transition-all">
                    <FaListUl size={14} />
                  </button>
                  <button onClick={() => handleSearch()} disabled={isSearching} className="px-4 h-10 bg-slate-800 text-white rounded-lg font-bold flex items-center gap-2 hover:bg-slate-900 transition-all disabled:opacity-50">
                    {isSearching ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <TbSearch size={18} />}
                    <BodyText as="span" className="text-sm">ค้นหา</BodyText>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {hasResult && (
            <div className="flex flex-col xl:flex-row gap-8">
              {/* History Table */}
              <div className="flex-1 space-y-8 min-w-0">
                <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-50 text-slate-500 rounded-lg flex items-center justify-center border border-slate-100">
                      <TbArrowsTransferDown size={24} />
                    </div>
                    <div>
                      <BodyText className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-0.5">จำนวนครั้งที่โอนย้าย</BodyText>
                      <BodyText className="text-lg font-medium text-slate-800">{transferHistory.length} ครั้ง</BodyText>
                    </div>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-lg flex items-center justify-center border border-primary-100">
                      <TbBuildingWarehouse size={24} />
                    </div>
                    <div>
                      <BodyText className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-0.5">สถานะปัจจุบัน</BodyText>
                      <BodyText className="text-lg font-medium text-slate-800">{vehicleInfo.status}</BodyText>
                    </div>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center border border-blue-100">
                      <TbUserCircle size={24} />
                    </div>
                    <div>
                      <BodyText className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-0.5">ตำแหน่งปัจจุบัน</BodyText>
                      <BodyText className="text-lg font-medium text-slate-800">{vehicleInfo.warehouse_id}</BodyText>
                    </div>
                  </div>
                </section>

                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                  <SectionTitle as="h3" className="text-slate-800 font-bold text-base mb-6 tracking-wide">ประวัติการเคลื่อนย้ายรถ</SectionTitle>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          <th className="px-4 py-3 text-sm font-bold text-slate-600 border-r border-slate-200">วันที่</th>
                          <th className="px-4 py-3 text-sm font-bold text-slate-600 border-r border-slate-200">เลขที่เอกสาร</th>
                          <th className="px-4 py-3 text-sm font-bold text-slate-600 border-r border-slate-200">ประเภท</th>
                          <th className="px-4 py-3 text-sm font-bold text-slate-600 border-r border-slate-200">จาก</th>
                          <th className="px-4 py-3 text-sm font-bold text-slate-600 border-r border-slate-200">ไปยัง</th>
                          <th className="px-4 py-3 text-sm font-bold text-slate-600">ผู้บันทึก</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white">
                        {transferHistory.map((item, idx) => (
                          <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 text-sm font-semibold text-slate-500 border-r border-slate-100">{item.transfer_date}</td>
                            <td className="px-4 py-3 text-sm font-bold text-slate-800 border-r border-slate-100">{item.transfer_no}</td>
                            <td className="px-4 py-3 text-sm border-r border-slate-100">
                              <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase border ${item.type === 'branch' ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-primary-50 text-primary-600 border-primary-100'}`}>
                                {item.type === 'branch' ? 'โอนต่างสาขา' : 'โอนคลัง'}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm font-semibold text-slate-600 border-r border-slate-100">{item.from}</td>
                            <td className="px-4 py-3 text-sm font-bold text-slate-900 border-r border-slate-100">{item.to}</td>
                            <td className="px-4 py-3 text-sm font-medium text-slate-400 italic">{item.user}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Audit Trail Timeline - เพิ่มประวัติการแก้ไขข้อมูล */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                  <SectionTitle as="h3" className="text-slate-800 font-bold text-base mb-6 tracking-wide">ไทม์ไลน์การดำเนินงาน</SectionTitle>
                  <AuditLogTimeline 
                    logs={[
                      {
                        log_id: '3',
                        action_type: 'TRANSFER_EXT',
                        module_name: 'stock-transfer',
                        ref_no: vehicleInfo.chassis_no,
                        performed_by: 'กิตติศักดิ์ รักดี (S003)',
                        performed_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
                        reason: 'ส่งออก: โอนย้ายรถจากคลังสำนักงานใหญ่ ไปยังสาขาชลบุรี',
                        changes: [
                          { field_name: 'warehouse_id', field_label: 'คลังสินค้า', old_value: 'คลังสำนักงานใหญ่ (W01)', new_value: 'สาขาชลบุรี (W05)' }
                        ]
                      },
                      {
                        log_id: '2',
                        action_type: 'TRANSFER_INT',
                        module_name: 'stock-transfer',
                        ref_no: vehicleInfo.chassis_no,
                        performed_by: 'สมชาย สายซ่อม (S001)',
                        performed_at: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
                        reason: 'โอนย้ายภายใน: ย้ายรถจากคลังหน้าร้าน เข้าคลังเก็บรถ (PDI)',
                        changes: [
                          { field_name: 'warehouse_id', field_label: 'คลังสินค้า', old_value: 'คลังหน้าร้าน', new_value: 'คลังเก็บรถ (PDI)' }
                        ]
                      },
                      {
                        log_id: '1',
                        action_type: 'RECEIVE',
                        module_name: 'stock-receive',
                        ref_no: vehicleInfo.chassis_no,
                        performed_by: 'SYSTEM AUTO',
                        performed_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
                        reason: 'รับเข้า: รับรถใหม่เข้าสต็อกครั้งแรก (RCV-2026-0002)'
                      }
                    ] as any[]} 
                  />
                </div>
              </div>

              {/* Vehicle Sidebar */}
              <aside className="xl:w-[350px] shrink-0">
                <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm relative overflow-hidden flex flex-col gap-6">
                  <div className="relative z-10 flex flex-col items-center text-center pb-6 border-b border-slate-100">
                    <div className="w-16 h-16 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 mb-4 border border-slate-200">
                      <TbArrowsTransferDown size={32} />
                    </div>
                    <BodyText as="p" className="text-xs font-medium text-slate-400 uppercase tracking-widest mb-1">{vehicleInfo.brand_name}</BodyText>
                    <SectionTitle as="h2" className="text-2xl font-bold text-slate-800 tracking-tight">{vehicleInfo.model_name}</SectionTitle>
                  </div>
                  <div className="relative z-10 space-y-4">
                    {[
                      { label: 'หมายเลขตัวถัง', value: vehicleInfo.chassis_no, highlight: false },
                      { label: 'เลขที่สัญญา', value: vehicleInfo.contract_no, highlight: true },
                      { label: 'ทะเบียนรถ', value: vehicleInfo.license_plate, highlight: false },
                    ].map((row, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <BodyText as="p" className="text-[11px] font-medium text-slate-400 uppercase tracking-widest">{row.label}</BodyText>
                        <BodyText as="p" className={`text-sm font-medium px-3 py-2 rounded-lg border ${row.highlight ? 'text-primary-600 bg-primary-50 border-primary-100' : 'text-slate-700 bg-slate-50 border-slate-200'}`}>{row.value || '-'}</BodyText>
                      </div>
                    ))}
                  </div>
                </section>
              </aside>
            </div>
          )}
        </div>
      </div>

      <LookupModal
        open={isLookupOpen}
        onClose={() => setIsLookupOpen(false)}
        onSelect={(item: any) => {
          const val = searchType === 'chassis_no' ? item.chassis_no : item.contract_no;
          setSearchValue(val);
          setIsLookupOpen(false);
          handleSearch(val);
        }}
        title={searchType === 'chassis_no' ? "เลือกหมายเลขตัวถัง" : "เลือกเลขที่สัญญา"}
        data={vehicles.map(v => ({ ...v, brand: `${v.brand_name} ${v.model_name}` }))}
        columns={searchType === 'chassis_no' ? [
          { label: 'เลขตัวถัง', key: 'chassis_no' },
          { label: 'เลขที่สัญญา', key: 'contract_no' },
          { label: 'ยี่ห้อ/รุ่น', key: 'brand' }
        ] : [
          { label: 'เลขที่สัญญา', key: 'contract_no' },
          { label: 'เลขตัวถัง', key: 'chassis_no' },
          { label: 'ยี่ห้อ/รุ่น', key: 'brand' }
        ]}
      />
    </div>
  );

};

export default TransferInquiryView;
