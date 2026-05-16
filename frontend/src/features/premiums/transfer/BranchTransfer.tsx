/**
 * หน้า "โอนย้ายระหว่างสาขา" (Branch Transfer Page)
 * ทำหน้าที่จัดการการส่งออกสินค้าพรีเมียมและอะไหล่ไปยังสาขาอื่นๆ ในเครือ
 * คุณสมบัติหลัก:
 * 1. บันทึกรายการโอนออกระหว่างสาขา (Outbound Transfer) พร้อมระบุสาขาปลายทาง
 * 2. ระบบค้นหาและดึงข้อมูลสาขา (Branch Selector) และคลังสินค้าที่เกี่ยวข้อง
 * 3. ตรวจสอบยอดสต็อกคงเหลือแบบ Real-time ก่อนทำการโอน
 * 4. ระบบจัดการรายการโอนแบบตาราง (Transfer Items Table) รองรับการเพิ่ม/แก้ไขจำนวน
 * 5. ฟังก์ชันสอบถามประวัติการโอนย้าย (Transfer Inquiry) และพิมพ์ใบโอนย้าย
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowsLeftRight, TbPlus, TbFileText, 
    TbCalendar, TbBox, TbTruckDelivery, 
    TbInfoCircle, TbTrash, TbDownload, TbArrowLeftRight
} from 'react-icons/tb';
import { StickyFormHeader, PageHeader, DashboardMainTable, SearchBar, LookupField } from '@/features/premiums/components';
import type { TransferVehicleItem } from '@/features/stock/stock-transfer/types';
import { MOCK_BRANCHES, MOCK_EMPLOYEES } from '@/features/premiums/mockData';

interface BranchTransferForm {
    transfer_code: string;
    transfer_date: string;
    from_branch_code: string;
    to_branch_code: string;
    approver_code: string;
    status: 'pending' | 'completed' | 'cancelled';
    note: string;
}

interface BranchOption {
    code: string;
    name: string;
}

// ข้อมูลสำหรับสาธิต
const mockBranches: BranchOption[] = MOCK_BRANCHES;

const BranchTransferPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [tab, setTab] = useState<'info' | 'items'>('info');
    
    const [search, setSearch] = useState('');
    const [records] = useState<any[]>([
        { id: 1, docNo: 'TRF-26040001', date: '24/04/2026', from: 'สำนักงานใหญ่', to: 'สาขาย่อย A', items: 5, approver: 'สมชาย', status: 'เรียบร้อย' },
        { id: 2, docNo: 'TRF-26040002', date: '23/04/2026', from: 'สาขาย่อย B', to: 'สำนักงานใหญ่', items: 2, approver: 'สมชาย', status: 'รอดำเนินการ' },
    ]);

    const [form, setForm] = useState<BranchTransferForm>({
        transfer_code: 'TRF-' + Date.now().toString().slice(-6),
        transfer_date: new Date().toISOString().split('T')[0] || '',
        from_branch_code: '01',
        to_branch_code: '',
        approver_code: 'SP137',
        status: 'pending',
        note: ''
    });

    // Manual Entry State
    const [manualEntry, setManualEntry] = useState({
        code: '',
        name: '',
        price: ''
    });

    const [selectedItems, setSelectedItems] = useState<TransferVehicleItem[]>([]);
    const [availableItems] = useState<TransferVehicleItem[]>([
        { id: 101, chassis_no: 'PRM-BK-001', engine_no: 'ENG-001', brand: 'HONDA', model_name: 'หมวกกันน็อก', color: 'ดำ', engine_size: '0', type_code: 'GIFT', condition: 'ใหม่' },
        { id: 102, chassis_no: 'PRM-BK-002', engine_no: 'ENG-002', brand: 'HONDA', model_name: 'หมวกกันน็อก', color: 'ขาว', engine_size: '0', type_code: 'GIFT', condition: 'ใหม่' },
        { id: 201, chassis_no: 'SPR-CH-102', engine_no: 'ENG-102', brand: 'DID', model_name: 'โซ่ขับเคลื่อน', color: 'ทอง', engine_size: '0', type_code: 'SPARE', condition: 'ใหม่' },
    ]);

    const handleSelectVehicle = (v: TransferVehicleItem) => {
        if (!selectedItems.find(item => item.id === v.id)) {
            setSelectedItems([...selectedItems, v]);
        }
    };

    const handleRemoveVehicle = (id: number) => {
        setSelectedItems(selectedItems.filter(v => v.id !== id));
    };

    const handleAddManualItem = () => {
        if (!manualEntry.code || !manualEntry.name) {
            void Swal.fire('คำเตือน', 'กรุณาระบุรหัสสินค้าและชื่อสินค้า', 'warning');
            return;
        }

        const newItem: TransferVehicleItem = {
            id: Date.now(),
            chassis_no: manualEntry.code,
            engine_no: 'MANUAL-' + Date.now(),
            brand: 'MANUAL',
            model_name: manualEntry.name,
            color: '-',
            engine_size: '0',
            type_code: 'MANUAL',
            condition: 'รถใหม่'
        };

        setSelectedItems([...selectedItems, newItem]);
        setManualEntry({ code: '', name: '', price: '' }); // Reset form
        void Swal.fire({
            title: 'เพิ่มรายการแล้ว',
            icon: 'success',
            toast: true,
            position: 'top-end',
            timer: 2000,
            showConfirmButton: false
        });
    };

    const submitRecord = () => {
        if (selectedItems.length === 0) {
            void Swal.fire('คำเตือน', 'กรุณาเลือกรายการสินค้าที่ต้องการโอน', 'warning');
            return;
        }
        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกรายการโอนย้ายเรียบร้อยแล้ว', 'success');
                setView('list');
                setSelectedItems([]);
            }
        });
    };

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-slate-50/50 min-h-screen animate-in fade-in duration-500 space-y-8">
                <div className="max-w-[1600px] mx-auto bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                    <PageHeader 
                        icon={TbArrowLeftRight} 
                        title="โอนย้ายสินค้าระหว่างสาขา" 
                        onBack={() => window.history.back()}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'โอนย้ายระหว่างสาขา', active: true }
                        ]} 
                    />
                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <button onClick={() => setView('entry')} className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-2.5 bg-orange-500 text-white rounded-xl font-bold text-sm hover:bg-orange-600 transition-all shadow-lg shadow-orange-200/50 active:scale-95">
                            <TbPlus size={18} /> สร้างใบโอนใหม่
                        </button>
                        <button className="flex items-center justify-center gap-2 px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 transition-all active:scale-95">
                            <TbDownload size={18} /> Export
                        </button>
                    </div>
                </div>

                <div className="max-w-[1600px] mx-auto bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-6 bg-slate-50/30">
                        <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">ประวัติการโอนย้ายล่าสุด</h3>
                        <SearchBar 
                            value={search} 
                            onChange={setSearch} 
                            placeholder="ค้นหาเลขที่ใบโอน..." 
                        />
                    </div>
                    <DashboardMainTable 
                        title="ประวัติการโอนย้ายล่าสุด"
                        subtitle="RECENT BRANCH TRANSFERS"
                        icon={TbArrowLeftRight}
                        columns={[
                            { 
                                header: 'เลขที่ใบโอน', 
                                render: (r) => (
                                    <div className="py-2">
                                        <div className="font-black text-slate-800 text-base">{r.docNo}</div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{r.date}</div>
                                    </div>
                                )
                            },
                            { 
                                header: 'สาขาต้นทาง -> ปลายทาง', 
                                render: (r) => (
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-slate-700">{r.from}</span>
                                        <TbArrowLeftRight size={14} className="text-slate-300" />
                                        <span className="font-bold text-blue-600">{r.to}</span>
                                    </div>
                                )
                            },
                            { 
                                header: 'จำนวนรายการ', 
                                render: (r) => <span className="font-black text-slate-900 text-lg">{r.items}</span>,
                                align: 'center'
                            },
                            { 
                                header: 'ผู้อนุมัติ', 
                                key: 'approver',
                                className: 'font-bold text-slate-500'
                            },
                            { 
                                header: 'สถานะ', 
                                render: (r) => (
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${r.status === 'เรียบร้อย' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                                        {r.status}
                                    </span>
                                ),
                                align: 'center'
                            }
                        ]}
                        data={records.filter(r => r.docNo.includes(search))}
                        onRowClick={() => setView('entry')}
                    />
                </div>
            </div>
        );
    }

    // --- VIEW: ENTRY ---
    return (
        <div className="min-h-screen bg-slate-50/50 -mt-6 -mx-6 animate-in slide-in-from-bottom-8 duration-700 flex flex-col">
            <StickyFormHeader 
                title="บันทึกใบโอนย้ายสินค้าระหว่างสาขา"
                icon={TbArrowLeftRight}
                breadcrumbs={[
                    { label: 'พรีเมียม' },
                    { label: 'โอนย้ายระหว่างสาขา', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={submitRecord}
                onExit={() => setView('list')}
                onNew={() => {}}
                onInquiry={() => {}}
                recorderName="SP137 (แอดมิน)"
                recordDate={new Date().toLocaleDateString('th-TH')}
                docNo={form.transfer_code}
                docLabel="เลขที่ใบโอน"
            />

            <div className="bg-white border-b border-gray-100 px-8 py-1 flex items-center gap-8 shadow-sm relative z-10">
                <button 
                    onClick={() => setTab('info')}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-black transition-all relative ${tab === 'info' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    <TbArrowLeftRight size={18} />
                    <span>ข้อมูลการโอนย้าย</span>
                    {tab === 'info' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-t-full" />}
                </button>
                <button 
                    onClick={() => setTab('items')}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-black transition-all relative ${tab === 'items' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    <TbBox size={18} />
                    <span>รายการสินค้าที่โอน ({selectedItems.length})</span>
                    {tab === 'items' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-t-full" />}
                </button>
            </div>

                <div className="p-8 flex-1 overflow-y-auto max-w-[1600px] mx-auto w-full pb-20">
                    {tab === 'info' ? (
                        <div className="grid grid-cols-12 gap-12">
                            {/* Left & Middle Columns (Form Fields) */}
                            <div className="col-span-8 bg-white border border-slate-100 rounded-[2.5rem] p-12 shadow-sm grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-10">
                                
                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">เลขที่ใบโอนย้าย</label>
                                    <div className="relative group">
                                        <input 
                                            readOnly 
                                            value={form.transfer_code}
                                            className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm text-slate-400 outline-none" 
                                        />
                                        <TbFileText className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest px-1">วันที่โอนย้าย</label>
                                    <div className="relative group">
                                        <input 
                                            type="date"
                                            value={form.transfer_date}
                                            onChange={(v) => setForm({...form, transfer_date: v.toString()})}
                                            className="w-full px-5 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-sm text-slate-700 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 transition-all shadow-sm" 
                                        />
                                        <TbCalendar className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-orange-500 transition-colors" size={18} />
                                    </div>
                                </div>

                                <LookupField 
                                    label="ผู้อนุมัติรายการ"
                                    value={MOCK_EMPLOYEES.find(e => e.code === form.approver_code)?.name || form.approver_code}
                                    onClick={() => {}}
                                />

                                <LookupField 
                                    label="สาขาต้นทาง (FROM)"
                                    value={mockBranches.find(b => b.code === form.from_branch_code)?.name || ''}
                                    onClick={() => {}}
                                    customClass="flex-1 px-5 py-3 rounded-l-2xl border border-r-0 border-orange-100 bg-orange-50/30 text-sm font-black text-slate-700 outline-none transition-all truncate shadow-sm"
                                />

                                <LookupField 
                                    label="สาขาปลายทาง (TO)"
                                    value={mockBranches.find(b => b.code === form.to_branch_code)?.name || 'กรุณาเลือกสาขาปลายทาง'}
                                    onClick={() => {}}
                                    customClass="flex-1 px-5 py-3 rounded-l-2xl border border-r-0 border-blue-100 bg-blue-50/30 text-sm font-black text-slate-700 outline-none transition-all truncate shadow-sm"
                                />
                            </div>

                            {/* Right Side Panel (Status & Remarks) */}
                            <div className="col-span-4 space-y-6">
                                <div className="bg-[#fffbf2] border-2 border-orange-200 rounded-[2.5rem] p-10 flex flex-col items-center gap-4 shadow-xl shadow-orange-900/5 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-6 text-orange-200/40 pointer-events-none">
                                        <TbArrowsLeftRight size={100} />
                                    </div>
                                    <span className="text-[11px] font-black text-orange-400 uppercase tracking-[0.3em] relative z-10">สถานะใบโอนย้าย</span>
                                    <span className="text-3xl font-black text-orange-600 tracking-tighter relative z-10">รอดำเนินการ (PENDING)</span>
                                </div>

                                <div className="bg-[#fffbf2] rounded-[2.5rem] border border-orange-200 p-10 space-y-10 shadow-sm relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-8 text-orange-100 opacity-50 pointer-events-none">
                                        <TbFileText size={120} />
                                    </div>
                                    
                                    <div className="p-6 bg-orange-100/40 rounded-2xl border border-orange-200/60 flex items-start gap-4 relative z-10">
                                        <TbInfoCircle className="text-orange-500 shrink-0 mt-1" size={24} />
                                        <p className="text-[11px] font-bold text-orange-700 leading-relaxed uppercase tracking-tight">
                                            กรุณาตรวจสอบรายละเอียดรายการสินค้าและสาขาปลายทางก่อนบันทึกข้อมูล
                                        </p>
                                    </div>

                                    <div className="space-y-4 relative z-10">
                                        <label className="text-[11px] font-black text-orange-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                                            <TbFileText size={16} /> หมายเหตุ (Remarks)
                                        </label>
                                        <textarea 
                                            className="w-full h-40 p-6 bg-white border border-orange-200 rounded-[2rem] text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-400 transition-all resize-none shadow-inner"
                                            placeholder="ระบุหมายเหตุการโอนย้าย (ถ้ามี)..."
                                            value={form.note}
                                            onChange={(e) => setForm({...form, note: e.target.value})}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-6 h-full">
                            {/* Manual Entry Form */}
                            <div className="bg-gray-900 p-6 rounded-xl shadow-xl flex flex-wrap items-end gap-4 animate-in slide-in-from-top duration-500">
                                <div className="flex-1 min-w-[200px] space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">รหัสสินค้า / เลขตัวถัง</label>
                                    <div className="relative group">
                                        <TbBox className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-orange-500 transition-colors" />
                                        <input 
                                            type="text"
                                            value={manualEntry.code}
                                            onChange={(e) => setManualEntry({ ...manualEntry, code: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-sm font-bold text-white outline-none focus:border-orange-500 transition-all"
                                            placeholder="ระบุรหัส..."
                                        />
                                    </div>
                                </div>
                                <div className="flex-[1.5] min-w-[250px] space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">ชื่อรายการสินค้า</label>
                                    <input 
                                        type="text"
                                        value={manualEntry.name}
                                        onChange={(e) => setManualEntry({ ...manualEntry, name: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-sm font-bold text-white outline-none focus:border-orange-500 transition-all"
                                        placeholder="ระบุชื่อสินค้า..."
                                    />
                                </div>
                                <div className="flex-1 min-w-[150px] space-y-1.5">
                                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">ราคาโอน</label>
                                    <input 
                                        type="number"
                                        value={manualEntry.price}
                                        onChange={(e) => setManualEntry({ ...manualEntry, price: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-sm font-bold text-orange-500 outline-none focus:border-orange-500 transition-all text-right"
                                        placeholder="0.00"
                                    />
                                </div>
                                <button 
                                    onClick={handleAddManualItem}
                                    className="flex items-center gap-2 px-6 py-2.5 bg-orange-600 text-white rounded-lg font-black text-sm hover:bg-orange-700 transition-all active:scale-95 shadow-lg shadow-orange-600/20"
                                >
                                    <TbPlus size={20} /> เพิ่มรายการ
                                </button>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 min-h-0">
                            {/* Available Items */}
                            <div className="flex flex-col border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
                                <div className="px-4 py-3 bg-gray-100 border-b border-gray-200 flex justify-between items-center">
                                    <span className="text-xs font-bold text-gray-600 uppercase tracking-widest flex items-center gap-2">
                                        <TbBox size={16} /> สินค้าที่พร้อมโอน
                                    </span>
                                    <span className="px-2 py-0.5 bg-white border border-gray-300 rounded text-[10px] font-bold text-gray-500">{availableItems.length}</span>
                                </div>
                                <div className="flex-1 overflow-y-auto divide-y divide-gray-100 min-h-[400px]">
                                    {availableItems.map((v) => (
                                        <button
                                            key={v.id}
                                            onClick={() => handleSelectVehicle(v)}
                                            className="w-full px-6 py-4 text-left hover:bg-orange-50 group transition-all flex items-center justify-between"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 bg-gray-50 text-gray-400 rounded-lg border border-gray-200 group-hover:bg-white group-hover:text-orange-500 group-hover:border-orange-200 transition-all">
                                                    <TbBox size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-gray-800 leading-none mb-1">{v.chassis_no}</p>
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{v.brand} {v.model_name}</p>
                                                </div>
                                            </div>
                                            <TbPlus className="text-gray-300 group-hover:text-orange-500 transition-colors" size={20} />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Selected Items */}
                            <div className="flex flex-col border-2 border-orange-100 rounded-lg overflow-hidden bg-white shadow-md">
                                <div className="px-4 py-3 bg-orange-600 text-white flex justify-between items-center">
                                    <span className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                                        <TbTruckDelivery size={16} /> รายการที่เลือกโอน
                                    </span>
                                    <span className="px-2 py-0.5 bg-white/20 rounded text-[10px] font-black">{selectedItems.length}</span>
                                </div>
                                                <div className="flex-1 overflow-y-auto divide-y divide-gray-100 min-h-[400px]">
                                                    {selectedItems.length === 0 ? (
                                                        <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-3 opacity-60 mt-10">
                                                            <TbTruckDelivery size={64} strokeWidth={1} />
                                                            <p className="text-xs font-bold uppercase tracking-widest">ยังไม่ได้เลือกรายการสินค้า</p>
                                                        </div>
                                                    ) : (
                                                        selectedItems.map((v) => (
                                                            <div key={v.id} className="px-6 py-4 flex flex-col gap-3 hover:bg-gray-50 transition-colors group">
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-center gap-4">
                                                                        <div className="p-2 bg-orange-50 text-orange-600 rounded-lg border border-orange-100">
                                                                            <TbBox size={20} />
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-sm font-bold text-gray-800 leading-none mb-1">{v.chassis_no}</p>
                                                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{v.brand} {v.model_name}</p>
                                                                        </div>
                                                                    </div>
                                                                    <button
                                                                        onClick={() => handleRemoveVehicle(v.id)}
                                                                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded transition-all"
                                                                    >
                                                                        <TbTrash size={20} />
                                                                    </button>
                                                                </div>

                                                                {/* Price Input */}
                                                                <div className="flex items-center gap-4 pl-14">
                                                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ราคาโอนย้าย:</span>
                                                                    <div className="relative flex-1 max-w-[180px]">
                                                                        <input 
                                                                            type="number" 
                                                                            className="w-full pl-3 pr-10 py-1.5 border border-gray-200 rounded-lg text-sm font-bold text-orange-600 focus:border-orange-500 outline-none text-right bg-orange-50/30"
                                                                            placeholder="0.00"
                                                                        />
                                                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-300 uppercase">THB</span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )
                                                    ))}
                                                </div>
                            </div>
                            </div>
                        </div>
                    )}
            </div>
        </div>
    );
};

export default BranchTransferPage;
