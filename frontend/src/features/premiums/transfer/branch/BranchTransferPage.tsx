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
                className={`w-full px-3 py-2 border ${readOnly ? 'bg-gray-100' : 'bg-white'} border-gray-300 rounded focus:border-primary-500 focus:ring-1 focus:ring-primary-200 outline-none transition-all text-sm font-normal`}
            />
            {Icon && (
                <div className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
                    <Icon size={16} />
                </div>
            )}
        </div>
    );

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="p-6 bg-gray-50 min-h-screen animate-in fade-in duration-500">
                <div className="max-w-full mx-auto space-y-6">
                    <div className="flex justify-between items-center bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-primary-600 text-white rounded shadow-lg">
                                <TbArrowLeftRight size={28} />
                            </div>
                            <div>
                                <PageTitle className="text-xl font-bold text-gray-800">โอนย้ายสินค้าระหว่างสาขา</PageTitle>
                                <BodyText className="text-xs text-gray-500 font-medium uppercase tracking-wider">จัดการรายการโอนย้ายสินค้าพรีเมียมและอะไหล่ภายในเครือข่าย</BodyText>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setView('entry')} className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded font-bold hover:bg-primary-700 transition-all shadow-sm active:scale-95">
                                <TbPlus size={18} /> สร้างใบโอนใหม่
                            </button>
                            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-600 rounded font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95">
                                <TbDownload size={18} /> Export
                            </button>
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                        <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                            <SectionTitle as="h3" className="font-bold text-gray-700">ประวัติการโอนย้ายล่าสุด</SectionTitle>
                            <div className="relative">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input 
                                    className="pl-10 pr-4 py-2 border border-gray-300 rounded text-sm focus:border-primary-500 outline-none w-64 font-normal"
                                    placeholder="ค้นหาเลขที่ใบโอน..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-100 text-gray-600 text-xs font-bold uppercase border-b border-gray-200">
                                    <th className="px-6 py-3 border-r border-gray-200">เลขที่ใบโอน</th>
                                    <th className="px-6 py-3 border-r border-gray-200">สาขาต้นทาง {'->'} ปลายทาง</th>
                                    <th className="px-6 py-3 border-r border-gray-200 text-center">จำนวนรายการ</th>
                                    <th className="px-6 py-3 border-r border-gray-200">ผู้อนุมัติ</th>
                                    <th className="px-6 py-3 text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 text-sm">
                                {records.map(r => (
                                    <tr key={r.id} className="hover:bg-primary-50 transition-colors cursor-pointer group" onClick={() => setView('entry')}>
                                        <td className="px-6 py-3 font-bold text-primary-600">
                                            <div>{r.docNo}</div>
                                            <div className="text-[10px] text-gray-400 font-bold">{r.date}</div>
                                        </td>
                                        <td className="px-6 py-3">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-gray-700">{r.from}</span>
                                                <TbArrowLeftRight size={14} className="text-gray-300" />
                                                <span className="font-bold text-blue-600">{r.to}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-3 text-center font-semibold text-gray-800">{r.items}</td>
                                        <td className="px-6 py-3 font-bold text-gray-600">{r.approver}</td>
                                        <td className="px-6 py-3 text-center">
                                            <span className={`px-3 py-1 rounded text-xs font-bold shadow-sm ${r.status === 'เรียบร้อย' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                {r.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        );
    }

    // --- VIEW: ENTRY ---
    return (
        <div className="p-6 bg-gray-50 min-h-screen animate-in slide-in-from-right-8 duration-500">
            <div className="max-w-full mx-auto bg-white border border-gray-300 rounded shadow-lg overflow-hidden flex flex-col min-h-[800px]">
                {/* Header Section */}
                <div className="bg-gray-200 px-4 py-2 border-b border-gray-300 flex justify-between items-center">
                    <SectionTitle className="text-sm font-bold text-gray-700 uppercase tracking-wide flex items-center gap-2">
                        <TbArrowLeftRight size={18} className="text-primary-600" />
                        บันทึกใบโอนย้ายสินค้าระหว่างสาขา
                    </SectionTitle>
                    <button onClick={() => setView('list')} className="text-gray-500 hover:text-red-600 transition-colors p-1">
                        <TbX size={20} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex bg-gray-50 border-b border-gray-300">
                    <button 
                        onClick={() => setTab('info')}
                        className={`px-8 py-3 text-sm font-bold border-r border-gray-300 transition-all ${tab === 'info' ? 'bg-white text-primary-600 border-b-2 border-b-primary-600 shadow-[0_-4px_0_inset_#ea580c]' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        ข้อมูลการโอนย้าย
                    </button>
                    <button 
                        onClick={() => setTab('items')}
                        className={`px-8 py-3 text-sm font-bold border-r border-gray-300 transition-all ${tab === 'items' ? 'bg-white text-primary-600 border-b-2 border-b-primary-600 shadow-[0_-4px_0_inset_#ea580c]' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        รายการสินค้าที่โอน ({selectedItems.length})
                    </button>
                </div>

                {/* Body */}
                <div className="p-8 flex-1 overflow-y-auto">
                    {tab === 'info' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-20 gap-y-8">
                            <div className="space-y-5">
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
                                            className="w-full px-3 py-2 border border-gray-300 rounded focus:border-primary-500 outline-none text-sm font-normal bg-white"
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
                                            className="w-full px-3 py-2 border border-gray-300 rounded focus:border-primary-500 outline-none text-sm font-normal bg-white"
                                        >
                                            <option value={0}>กรุณาเลือกสาขาปลายทาง</option>
                                            {uiBranches.map(b => <option key={b.id} value={b.id}>{b.branch_name}</option>)}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="border border-primary-100 p-8 rounded-xl bg-primary-50/30 space-y-4 shadow-inner">
                                    <BodyText className="text-xs font-medium text-primary-600 uppercase tracking-[0.2em] text-center mb-4 border-b border-primary-100 pb-2">สรุปรายการโอนย้าย</BodyText>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-bold text-gray-500">จำนวนรายการที่เลือก</span>
                                        <span className="text-2xl font-semibold text-primary-600">{selectedItems.length} <span className="text-xs">รายการ</span></span>
                                    </div>
                                    <div className="pt-4 border-t border-primary-100">
                                        <BodyText className="text-xs font-medium text-gray-500 mb-2">หมายเหตุเพิ่มเติม</BodyText>
                                        <textarea 
                                            className="w-full p-3 border border-gray-300 rounded text-sm h-32 outline-none focus:border-primary-500 font-normal" 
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
                                    <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1">รหัสสินค้า / เลขตัวถัง</label>
                                    <div className="relative group">
                                        <TbBox className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary-500 transition-colors" />
                                        <input 
                                            type="text"
                                            value={manualEntry.code}
                                            onChange={(e) => setManualEntry({ ...manualEntry, code: e.target.value })}
                                            className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-sm font-normal text-white outline-none focus:border-primary-500 transition-all"
                                            placeholder="ระบุรหัส..."
                                        />
                                    </div>
                                </div>
                                <div className="flex-[1.5] min-w-[250px] space-y-1.5">
                                    <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1">ชื่อรายการสินค้า</label>
                                    <input 
                                        type="text"
                                        value={manualEntry.name}
                                        onChange={(e) => setManualEntry({ ...manualEntry, name: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-sm font-normal text-white outline-none focus:border-primary-500 transition-all"
                                        placeholder="ระบุชื่อสินค้า..."
                                    />
                                </div>
                                <div className="flex-1 min-w-[150px] space-y-1.5">
                                    <label className="text-[10px] font-medium text-gray-400 uppercase tracking-widest ml-1">ราคาโอน</label>
                                    <input 
                                        type="number"
                                        value={manualEntry.price}
                                        onChange={(e) => setManualEntry({ ...manualEntry, price: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-sm font-normal text-primary-500 outline-none focus:border-primary-500 transition-all text-right"
                                        placeholder="0.00"
                                    />
                                </div>
                                <button 
                                    onClick={handleAddManualItem}
                                    className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 text-white rounded-lg font-semibold text-sm hover:bg-primary-700 transition-all active:scale-95 shadow-lg shadow-primary-600/20"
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
                                            className="w-full px-6 py-4 text-left hover:bg-primary-50 group transition-all flex items-center justify-between"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 bg-gray-50 text-gray-400 rounded-lg border border-gray-200 group-hover:bg-white group-hover:text-primary-500 group-hover:border-primary-200 transition-all">
                                                    <TbBox size={20} />
                                                </div>
                                                <div>
                                                    <BodyText className="text-sm font-medium text-gray-800 leading-none mb-1">{v.chassis_no}</BodyText>
                                                    <BodyText className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">{v.brand} {v.model}</BodyText>
                                                </div>
                                            </div>
                                            <TbPlus className="text-gray-300 group-hover:text-primary-500 transition-colors" size={20} />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Selected Items */}
                            <div className="flex flex-col border-2 border-primary-100 rounded-lg overflow-hidden bg-white shadow-md">
                                <div className="px-4 py-3 bg-primary-600 text-white flex justify-between items-center">
                                    <span className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                                        <TbTruckDelivery size={16} /> รายการที่เลือกโอน
                                    </span>
                                    <span className="px-2 py-0.5 bg-white/20 rounded text-[10px] font-bold">{selectedItems.length}</span>
                                </div>
                                                <div className="flex-1 overflow-y-auto divide-y divide-gray-100 min-h-[400px]">
                                                    {selectedItems.length === 0 ? (
                                                        <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-3 opacity-60 mt-10">
                                                            <TbTruckDelivery size={64} strokeWidth={1} />
                                                            <BodyText className="text-xs font-medium uppercase tracking-widest">ยังไม่ได้เลือกรายการสินค้า</BodyText>
                                                        </div>
                                                    ) : (
                                                        selectedItems.map((v) => (
                                                            <div key={v.id} className="px-6 py-4 flex flex-col gap-3 hover:bg-gray-50 transition-colors group">
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-center gap-4">
                                                                        <div className="p-2 bg-primary-50 text-primary-600 rounded-lg border border-primary-100">
                                                                            <TbBox size={20} />
                                                                        </div>
                                                                        <div>
                                                                            <BodyText className="text-sm font-medium text-gray-800 leading-none mb-1">{v.chassis_no}</BodyText>
                                                                            <BodyText className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">{v.brand} {v.model}</BodyText>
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
                                                                    <span className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">ราคาโอนย้าย:</span>
                                                                    <div className="relative flex-1 max-w-[180px]">
                                                                        <input 
                                                                            type="number" 
                                                                            className="w-full pl-3 pr-10 py-1.5 border border-gray-200 rounded-lg text-sm font-normal text-primary-600 focus:border-primary-500 outline-none text-right bg-primary-50/30"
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

                {/* Sticky Footer Actions */}
                <div className="p-6 bg-gray-50 border-t border-gray-300 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <button className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 text-gray-600 rounded font-bold hover:bg-gray-100 transition-all text-sm shadow-sm">
                            <TbPrinter size={18} /> พิมพ์ใบโอนย้าย (ร่าง)
                        </button>
                        <button className="flex items-center gap-2 px-6 py-3 bg-white border border-gray-300 text-gray-600 rounded font-bold hover:bg-gray-100 transition-all text-sm shadow-sm">
                            <TbHistory size={18} /> ดูประวัติย้อนหลัง
                        </button>
                    </div>
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setView('list')}
                            className="px-8 py-3 text-sm font-bold text-gray-500 hover:text-gray-700 transition-all"
                        >
                            ยกเลิก
                        </button>
                        <button 
                            onClick={submitRecord}
                            className="flex items-center gap-3 px-12 py-3 bg-primary-600 text-white rounded font-bold text-sm hover:bg-primary-700 transition-all shadow-lg active:scale-95 shadow-primary-200"
                        >
                            <TbCheck size={20} /> ยืนยันการบันทึกใบโอนย้าย
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BranchTransferPage;