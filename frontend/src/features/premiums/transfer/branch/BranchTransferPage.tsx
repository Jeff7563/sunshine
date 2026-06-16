/**
 * หน้า "โอนย้ายระหว่างสาขา" (Branch Transfer Page)
 * ทำหน้าที่จัดการการโอนย้ายสินค้าพรีเมียมและอะไหล่ระหว่างสาขาต่างๆ ภายในโปรเจกต์
 * คุณสมบัติหลัก:
 * 1. ระบบแสดงประวัติการโอนย้าย (List View) พร้อมสถานะการโอน
 * 2. แบบฟอร์มบันทึกการโอน (Entry Form) พร้อมระบบ Tab ข้อมูลหลักและรายการสินค้า
 * 3. ระบบค้นหาใบโอน (Inquiry Modal)
 * 4. รองรับการจัดการยานพาหนะขนส่ง (Transfer Vehicle)
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowLeftRight, 
    TbPlus, 
    TbSearch, 
    TbHistory,
    TbPrinter,
    TbDownload,
    TbCalendar,
    TbUser,
    TbBox,
    TbX,
    TbTruckDelivery,
    TbCheck,
    TbTrash
} from 'react-icons/tb';
import type { TransferVehicle } from '@/features/stock/tf/stock-transfer/types';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

interface BranchTransferForm {
    transfer_code: string;
    transfer_date: string;
    from_branch_id: number;
    to_branch_id: number;
    approver: string;
    status: 'pending' | 'completed' | 'cancelled';
    note: string;
}

interface BranchOption {
    id: number;
    branch_name: string;
}

// ข้อมูลสำหรับสาธิต (ถ้าไม่ได้ส่งมาผ่าน Props)
const uiBranches: BranchOption[] = [
    { id: 1, branch_name: 'สำนักงานใหญ่' },
    { id: 2, branch_name: 'สาขาย่อย A' },
    { id: 3, branch_name: 'สาขาย่อย B' },
];

import { 
    PremiumsPageHeader, 
    SearchBar, 
    DashboardMainTable, 
    StickyFormHeader, 
    ScrollToTop,
    SectionTitle,
    BodyText
} from '@/features/premiums/components';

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
        from_branch_id: 0,
        to_branch_id: 0,
        approver: 'SP137',
        status: 'pending',
        note: ''
    });

    // Manual Entry State
    const [manualEntry, setManualEntry] = useState({
        code: '',
        name: '',
        price: ''
    });

    const [selectedItems, setSelectedItems] = useState<TransferVehicle[]>([]);
    const [availableItems] = useState<TransferVehicle[]>([
        { id: 101, chassis_no: 'PRM-BK-001', engine_no: 'ENG-001', brand: 'HONDA', model_name: 'หมวกกันน็อก', model: 'หมวกกันน็อก', color: 'ดำ', engine_size: '0', type_code: 'GIFT', condition: 'รถใหม่' },
        { id: 102, chassis_no: 'PRM-BK-002', engine_no: 'ENG-002', brand: 'HONDA', model_name: 'หมวกกันน็อก', model: 'หมวกกันน็อก', color: 'ขาว', engine_size: '0', type_code: 'GIFT', condition: 'รถใหม่' },
        { id: 201, chassis_no: 'SPR-CH-102', engine_no: 'ENG-102', brand: 'DID', model_name: 'โซ่ขับเคลื่อน', model: 'โซ่ขับเคลื่อน', color: 'ทอง', engine_size: '0', type_code: 'SPARE', condition: 'รถใหม่' },
    ]);

    const handleSelectVehicle = (v: TransferVehicle) => {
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

        const newItem: TransferVehicle = {
            id: Date.now(), // Generate a unique ID
            chassis_no: manualEntry.code,
            engine_no: 'MANUAL-' + Date.now(),
            brand: 'MANUAL',
            model_name: manualEntry.name,
            model: manualEntry.name,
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

    // Helper for entry form inputs
    const FieldLabel = ({ children }: any) => (
        <label className="text-sm font-medium text-gray-600 min-w-[140px] text-right">
            {children}
        </label>
    );

    const FormInputField = ({ value, onChange, icon: Icon, readOnly = false, type = "text", placeholder = "" }: any) => (
        <div className="flex-1 relative">
            <input 
                type={type} 
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange && onChange(e.target.value)}
                readOnly={readOnly}
                className={`w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm ${readOnly ? 'bg-slate-50' : ''}`}
            />
            {Icon && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                    <Icon size={18} />
                </div>
            )}
        </div>
    );

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <PremiumsPageHeader
                            icon={TbArrowLeftRight}
                            title="โอนย้ายสินค้าระหว่างสาขา"
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'โอนย้ายระหว่างสาขา', active: true }
                            ]}
                        >
                            <div className="flex gap-2">
                                <button onClick={() => setView('entry')} className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white rounded-xl font-bold text-sm hover:bg-primary-700 transition-all shadow-lg shadow-primary-100 active:scale-95">
                                    <TbPlus size={20} /> สร้างใบโอนใหม่
                                </button>
                            </div>
                        </PremiumsPageHeader>
                    </div>

                    <DashboardMainTable
                        title="ประวัติการโอนย้ายล่าสุด"
                        subtitle="RECENT BRANCH TRANSFERS"
                        icon={TbHistory}
                        data={records}
                        searchConfig={{
                            value: search,
                            onChange: (val) => setSearch(val),
                            placeholder: "ค้นหาเลขที่ใบโอน..."
                        }}
                        headerActions={
                            <button className="flex items-center gap-2 px-6 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95">
                                <TbDownload size={18} /> Export
                            </button>
                        }
                        columns={[
                            { 
                                header: 'เลขที่ใบโอน', 
                                render: (r: any) => (
                                    <div className="py-1">
                                        <div className="font-bold text-primary-600 text-base tracking-tight">{r.docNo}</div>
                                        <div className="text-[10px] text-gray-400 font-bold uppercase mt-0.5">{r.date}</div>
                                    </div>
                                ),
                                width: '180px'
                            },
                            { 
                                header: 'สาขาต้นทาง -> ปลายทาง', 
                                render: (r: any) => (
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-gray-700">{r.from}</span>
                                        <TbArrowLeftRight size={14} className="text-gray-300" />
                                        <span className="font-bold text-blue-600">{r.to}</span>
                                    </div>
                                )
                            },
                            { header: 'จำนวนรายการ', key: 'items', align: 'center', width: '120px', className: 'font-bold text-slate-800' },
                            { header: 'ผู้อนุมัติ', key: 'approver', width: '140px', className: 'font-semibold text-slate-600' },
                            { 
                                header: 'สถานะ', 
                                render: (r: any) => (
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${r.status === 'เรียบร้อย' ? 'bg-primary-50 text-primary-600 border-primary-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                                        {r.status}
                                    </span>
                                ),
                                align: 'center',
                                width: '140px'
                            },
                        ]}
                        onRowClick={() => setView('entry')}
                    />
                </div>
                <ScrollToTop />
            </div>
        );
    }

    // --- VIEW: ENTRY ---
    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans animate-in fade-in duration-700">
            <StickyFormHeader
                title="บันทึกโอนย้ายสินค้าระหว่างสาขา"
                icon={TbArrowLeftRight}
                onBack={() => setView('list')}
                onSave={submitRecord}
                onExit={() => setView('list')}
                onNew={() => {
                    setForm({
                        ...form,
                        transfer_code: 'TRF-' + Date.now().toString().slice(-6),
                        transfer_date: new Date().toISOString().split('T')[0] || '',
                        from_branch_id: 0,
                        to_branch_id: 0,
                        note: ''
                    });
                    setSelectedItems([]);
                }}
                recorderName="SP137 (แอดมิน)"
                recordDate={new Date().toLocaleDateString('th-TH')}
                docNo={form.transfer_code}
                docLabel="เลขที่ใบโอน"
                topOffset="top-[64px]"
            />

            {/* Tabs */}
            <div className="flex bg-white border-b border-slate-200 px-14 shrink-0">
                <button 
                    onClick={() => { setTab('info'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className={`px-8 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${tab === 'info' ? 'text-primary-600 border-primary-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    ข้อมูลการโอนย้าย
                </button>
                <button 
                    onClick={() => { setTab('items'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className={`px-8 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${tab === 'items' ? 'text-primary-600 border-primary-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    รายการสินค้าที่โอน ({selectedItems.length})
                </button>
            </div>

            {/* Body */}
            <main className="flex-1 p-10 overflow-auto">
                <div className="max-w-[1600px] mx-auto">
                    {tab === 'info' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-[2.5rem] p-12 shadow-sm relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                    <TbArrowLeftRight size={160} />
                                </div>
                                
                                <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                                    <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shrink-0 shadow-inner">
                                        <TbTruckDelivery size={32} />
                                    </div>
                                    <div>
                                        <SectionTitle className="text-2xl font-bold text-slate-800 tracking-tight">ข้อมูลการโอนย้าย</SectionTitle>
                                        <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-1 italic">Branch to Branch Transfer Details</BodyText>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 relative z-10">
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>เลขที่ใบโอนย้าย</FieldLabel>
                                        <FormInputField value={form.transfer_code} readOnly />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>วันที่โอนย้าย</FieldLabel>
                                        <FormInputField value={form.transfer_date} type="date" icon={TbCalendar} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>ผู้อนุมัติรายการ</FieldLabel>
                                        <FormInputField value={form.approver} onChange={(v:any) => setForm({...form, approver: v})} icon={TbUser} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>สาขาต้นทาง (FROM)</FieldLabel>
                                        <div className="flex-1">
                                            <select 
                                                value={form.from_branch_id}
                                                onChange={(e) => setForm({...form, from_branch_id: Number(e.target.value)})}
                                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm"
                                            >
                                                <option value={0}>กรุณาเลือกสาขาต้นทาง</option>
                                                {uiBranches.map(b => <option key={b.id} value={b.id}>{b.branch_name}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>สาขาปลายทาง (TO)</FieldLabel>
                                        <div className="flex-1">
                                            <select 
                                                value={form.to_branch_id}
                                                onChange={(e) => setForm({...form, to_branch_id: Number(e.target.value)})}
                                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-sm"
                                            >
                                                <option value={0}>กรุณาเลือกสาขาปลายทาง</option>
                                                {uiBranches.map(b => <option key={b.id} value={b.id}>{b.branch_name}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-4 space-y-6">
                                <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-48 h-48 bg-primary-500/10 rounded-full blur-[60px] opacity-10 -translate-y-1/2 translate-x-1/2 transition-opacity group-hover:opacity-20" />
                                    <div className="relative z-10 space-y-6">
                                        <SectionTitle as="h3" className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 mb-6 border-l-4 border-primary-500 pl-4">สรุปการโอนย้าย</SectionTitle>
                                        <div className="flex justify-between items-center py-2 border-b border-white/5">
                                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">รายการที่เลือก</span>
                                            <span className="text-2xl font-black text-primary-500">{selectedItems.length} <span className="text-xs text-slate-500 ml-1">รายการ</span></span>
                                        </div>
                                        <div className="space-y-4 pt-4">
                                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">หมายเหตุเพิ่มเติม</label>
                                            <textarea 
                                                className="w-full h-32 px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-slate-200 outline-none focus:bg-white/10 focus:border-primary-500 transition-all resize-none shadow-inner" 
                                                placeholder="ระบุเหตุผลการโอนย้าย..."
                                                value={form.note}
                                                onChange={(e) => setForm({...form, note: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                            {/* Manual Entry Form */}
                            <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-2xl flex flex-wrap items-end gap-6 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 text-white/5 pointer-events-none">
                                    <TbPlus size={100} />
                                </div>
                                <div className="flex-1 min-w-[240px] space-y-2 relative z-10">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">รหัสสินค้า / เลขตัวถัง</label>
                                    <div className="relative">
                                        <TbBox className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                                        <input 
                                            type="text"
                                            value={manualEntry.code}
                                            onChange={(e) => setManualEntry({ ...manualEntry, code: e.target.value })}
                                            className="w-full pl-11 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-white outline-none focus:bg-white/10 focus:border-primary-500 transition-all"
                                            placeholder="ระบุรหัสสินค้า..."
                                        />
                                    </div>
                                </div>
                                <div className="flex-[2] min-w-[300px] space-y-2 relative z-10">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">ชื่อรายการสินค้า</label>
                                    <input 
                                        type="text"
                                        value={manualEntry.name}
                                        onChange={(e) => setManualEntry({ ...manualEntry, name: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-white outline-none focus:bg-white/10 focus:border-primary-500 transition-all"
                                        placeholder="ระบุชื่อสินค้า..."
                                    />
                                </div>
                                <button 
                                    onClick={handleAddManualItem}
                                    className="px-8 py-3.5 bg-primary-600 text-white rounded-2xl font-black text-sm hover:bg-primary-700 transition-all active:scale-95 shadow-lg shadow-primary-900/20 relative z-10 flex items-center gap-2"
                                >
                                    <TbPlus size={20} /> เพิ่มเข้าใบโอน
                                </button>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 h-[500px]">
                                <div className="flex flex-col bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden h-full">
                                    <div className="px-8 py-5 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">สินค้าพร้อมโอนย้าย</span>
                                        <span className="bg-white px-3 py-1 rounded-lg border border-slate-200 text-[10px] font-black text-slate-500">{availableItems.length}</span>
                                    </div>
                                    <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
                                        {availableItems.map(v => (
                                            <button 
                                                key={v.id}
                                                onClick={() => handleSelectVehicle(v)}
                                                className="w-full px-8 py-6 text-left hover:bg-primary-50 group transition-all flex items-center justify-between"
                                            >
                                                <div className="flex items-center gap-5">
                                                    <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 group-hover:bg-white group-hover:text-primary-500 transition-all shadow-inner">
                                                        <TbBox size={24} />
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-800 text-base leading-none mb-1.5 group-hover:text-primary-600 transition-colors">{v.chassis_no}</div>
                                                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{v.brand} {v.model} • {v.color}</div>
                                                    </div>
                                                </div>
                                                <TbPlus className="text-slate-200 group-hover:text-primary-500 transition-all" size={24} />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex flex-col bg-white border-2 border-primary-100 rounded-[2.5rem] shadow-xl shadow-primary-900/5 overflow-hidden h-full">
                                    <div className="px-8 py-5 bg-primary-600 flex justify-between items-center text-white">
                                        <span className="text-[10px] font-black uppercase tracking-widest">รายการที่เลือกโอน</span>
                                        <span className="bg-white/20 px-3 py-1 rounded-lg text-[10px] font-black">{selectedItems.length}</span>
                                    </div>
                                    <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
                                        {selectedItems.length === 0 ? (
                                            <div className="h-full flex flex-col items-center justify-center text-slate-200 opacity-50 gap-4">
                                                <TbTruckDelivery size={80} strokeWidth={1} />
                                                <BodyText className="text-sm font-bold uppercase tracking-[0.2em]">ยังไม่มีรายการ</BodyText>
                                            </div>
                                        ) : (
                                            selectedItems.map(v => (
                                                <div key={v.id} className="px-8 py-6 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                                                    <div className="flex items-center gap-5">
                                                        <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shadow-sm">
                                                            <TbBox size={24} />
                                                        </div>
                                                        <div>
                                                            <div className="font-bold text-slate-800 text-base leading-none mb-1.5">{v.chassis_no}</div>
                                                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{v.brand} {v.model}</div>
                                                        </div>
                                                    </div>
                                                    <button onClick={() => handleRemoveVehicle(v.id)} className="p-3 text-slate-300 hover:text-rose-500 transition-all rounded-xl hover:bg-rose-50">
                                                        <TbTrash size={24} />
                                                    </button>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
            <ScrollToTop />
        </div>
    );
};

export default BranchTransferPage;