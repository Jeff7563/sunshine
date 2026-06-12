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
    <div className="flex flex-col h-full bg-white">
      {/* Header Bar */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md px-8 py-5 border-b border-gray-100 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-2.5 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-orange-500 hover:border-orange-100 transition-all shadow-sm active:scale-95">
            <FaArrowLeft size={16} />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-1.5 h-8 bg-orange-500 rounded-full" />
            <SectionTitle as="h1" className="text-2xl font-bold text-gray-900 tracking-tight">สอบถามประวัติการโอนย้ายรายคัน</SectionTitle>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-gray-50/20 custom-scrollbar">
        <div className="p-10 max-w-[1800px] mx-auto space-y-10">

          {/* Search Panel */}
          <section className="bg-white rounded-[2.5rem] border border-gray-100 shadow-xl shadow-gray-200/5 p-8 relative overflow-hidden group/search">
            <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-[80px] opacity-20 -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-gray-50 text-gray-400 border border-gray-100 group-hover/search:text-orange-500 group-hover/search:bg-orange-50 transition-all">
                    <TbHistory size={20} />
                  </div>
                  <SectionTitle as="h3" className="text-xl font-bold text-gray-900 tracking-tight">ค้นหาประวัติการเคลื่อนย้ายรถ</SectionTitle>
                </div>

                <div className="bg-gray-50 p-1.5 rounded-2xl flex items-center gap-1 border border-gray-100 w-fit">
                  {['chassis_no', 'contract_no'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setSearchType(type as any)}
                      className={`px-6 py-2 rounded-xl text-sm font-semibold transition-all ${searchType === type ? 'bg-white text-orange-600 shadow-sm border border-orange-50' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      {type === 'chassis_no' ? 'เลขตัวถัง' : 'เลขที่สัญญา'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full lg:w-[500px] relative group/input">
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder={searchType === 'chassis_no' ? 'ระบุหมายเลขตัวถัง...' : 'ระบุเลขที่สัญญา...'}
                  className="w-full pl-6 pr-36 py-4 bg-gray-50 border border-gray-100 rounded-[1.5rem] text-lg font-semibold focus:bg-white focus:border-orange-500 outline-none transition-all shadow-inner placeholder:text-gray-300"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
                  <button onClick={() => setIsLookupOpen(true)} className="w-12 h-12 bg-white border border-gray-100 text-gray-400 rounded-xl flex items-center justify-center hover:text-orange-500 transition-all shadow-sm">
                    <FaListUl size={16} />
                  </button>
                  <button onClick={() => handleSearch()} disabled={isSearching} className="px-6 h-12 bg-orange-500 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-orange-600 shadow-lg shadow-orange-500/20 active:scale-95 disabled:opacity-50">
                    {isSearching ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <TbSearch size={20} />}
                    <BodyText as="span">ค้นหา</BodyText>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {hasResult && (
            <div className="flex flex-col xl:flex-row gap-10">
              {/* History Table */}
              <div className="flex-1 space-y-10 min-w-0">
                <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <SummaryCard label="จำนวนครั้งที่โอนย้าย" value={transferHistory.length} unit="ครั้ง" icon={TbArrowsTransferDown} color="orange" isActive />
                  <SummaryCard label="สถานะปัจจุบัน" value={vehicleInfo.status} unit="" icon={TbBuildingWarehouse} color="emerald" isActive />
                  <SummaryCard label="ตำแหน่งปัจจุบัน" value={vehicleInfo.warehouse_id} unit="" icon={TbUserCircle} color="blue" isActive />
                </section>

                <div className="bg-white rounded-[3rem] border border-gray-100 shadow-xl shadow-gray-200/10 overflow-hidden">
                  <DashboardMainTable
                    title="ประวัติการเคลื่อนย้ายรถ"
                    icon={TbHistory}
                    data={transferHistory as any[]}
                    columns={[
                      { header: 'วันที่', render: (item) => <BodyText as="span" className="font-semibold text-gray-500">{item.transfer_date}</BodyText> },
                      { header: 'เลขที่เอกสาร', render: (item) => <BodyText as="span" className="font-bold text-orange-600">{item.transfer_no}</BodyText> },
                      { 
                        header: 'ประเภท', 
                        render: (item) => (
                          <BodyText as="span" className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase border ${item.type === 'branch' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-purple-50 text-purple-600 border-purple-100'}`}>
                            {item.type === 'branch' ? 'โอนต่างสาขา' : 'โอนคลัง'}
                          </BodyText>
                        )
                      },
                      { header: 'จาก', render: (item) => <BodyText as="span" className="font-semibold text-gray-700">{item.from}</BodyText> },
                      { header: 'ไปยัง', render: (item) => <BodyText as="span" className="font-semibold text-gray-950 underline decoration-orange-500/30 underline-offset-4">{item.to}</BodyText> },
                      { header: 'ผู้บันทึก', render: (item) => <BodyText as="span" className="text-gray-400 font-semibold italic">{item.user}</BodyText> }
                    ]}
                  />
                </div>

                {/* Audit Trail Timeline - เพิ่มประวัติการแก้ไขข้อมูล */}
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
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
              <aside className="xl:w-[400px] shrink-0">
                <section className="bg-gray-950 rounded-[3rem] p-10 border border-orange-500/20 shadow-2xl relative overflow-hidden flex flex-col gap-8">
                  <div className="relative z-10 flex flex-col items-center text-center">
                    <div className="w-16 h-16 bg-white/5 rounded-[1.5rem] flex items-center justify-center text-orange-500 mb-6 border border-white/10 shadow-inner">
                      <TbArrowsTransferDown size={32} />
                    </div>
                    <BodyText as="p" className="text-base font-semibold text-white/60 uppercase tracking-[0.1em] mb-1">{vehicleInfo.brand_name}</BodyText>
                    <SectionTitle as="h2" className="text-4xl font-black text-white tracking-tighter mb-2">{vehicleInfo.model_name}</SectionTitle>
                    <div className="w-10 h-1 bg-orange-500 rounded-full" />
                  </div>
                  <div className="relative z-10 space-y-6">
                    {[
                      { label: 'หมายเลขตัวถัง', value: vehicleInfo.chassis_no, highlight: false },
                      { label: 'เลขที่สัญญา', value: vehicleInfo.contract_no, highlight: true },
                      { label: 'ทะเบียนรถ', value: vehicleInfo.license_plate, highlight: false },
                    ].map((row, idx) => (
                      <div key={idx} className="space-y-1">
                        <BodyText as="p" className="text-xs font-semibold text-white/30 uppercase">{row.label}</BodyText>
                        <BodyText as="p" className={`text-base font-semibold p-3 rounded-xl border ${row.highlight ? 'text-orange-400 bg-orange-500/5 border-orange-500/10' : 'text-white bg-white/5 border-white/5'}`}>{row.value}</BodyText>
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
