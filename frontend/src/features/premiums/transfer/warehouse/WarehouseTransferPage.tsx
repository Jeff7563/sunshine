/**
 * หน้า "โอนย้ายของแถมระหว่างคลัง" (Warehouse Transfer Page)
 * ทำหน้าที่จัดการการโอนย้ายสินค้าพรีเมียมและอะไหล่ระหว่างคลังภายในสาขาเดียวกันหรือต่างสาขา
 * คุณสมบัติหลัก:
 * 1. ระบบแสดงประวัติการโอนย้ายระหว่างคลัง (List View)
 * 2. แบบฟอร์มบันทึกการโอน (Entry Form) พร้อมระบบ Tab เลือกสินค้าและระบุราคาโอนภายใน
 * 3. ระบบแสดงสถานะ "ระหว่างทาง" (In-Transit) สำหรับสินค้าที่โอนแล้วแต่ยังไม่ได้รับ
 * 4. รองรับการระบุหมายเหตุและพนักงานผู้โอนเพื่อความโปร่งใสของข้อมูล
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowsLeftRight, TbPlus, TbSearch, TbFileText, 
    TbCalendar, TbUser, TbBox, TbTruckDelivery, 
    TbCheck, TbX, TbHistory, TbPrinter, TbTrash,
    TbBuildingWarehouse, TbInfoCircle, TbArrowLeft,
    TbShoppingCart
} from 'react-icons/tb';

interface BranchOption {
    id: number;
    branch_name: string;
}

interface WarehouseOption {
    id: number;
    warehouse_name: string;
}

interface TransferVehicleItem {
    id: number;
    chassis_no: string;
    brand: string;
    model: string;
    color: string;
    price?: number;
}

const TRANSFER_RECORDS_UI_ONLY: any[] = [];
const PREMIUM_STOCK_UI_ONLY: TransferVehicleItem[] = [];

const WarehouseTransferPage = () => {
    
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'info' | 'items'>('info');

    // Data State
    const [form, setForm] = useState({
        transfer_no: 'TR-' + Date.now().toString().slice(-6),
        transfer_date: new Date().toISOString().split('T')[0] ?? '',
        from_branch_id: 1,
        from_warehouse_id: 1,
        to_branch_id: 1,
        to_warehouse_id: 0,
        transfer_staff_id: 'SP137',
        remark: '',
    });

    const [selectedVehicles, setSelectedVehicles] = useState<TransferVehicleItem[]>([]);

    // ui Options
    const activeBranches: BranchOption[] = [
        { id: 1, branch_name: 'สำนักงานใหญ่' },
        { id: 2, branch_name: 'สาขาย่อย A' },
    ];

    const fromWarehouses: WarehouseOption[] = [
        { id: 1, warehouse_name: 'คลังสินค้าหลัก' },
        { id: 2, warehouse_name: 'คลังของแถม' },
    ];

    const toWarehouses: WarehouseOption[] = [
        { id: 3, warehouse_name: 'คลังหน้าร้าน' },
        { id: 4, warehouse_name: 'คลังอะไหล่' },
    ];

    const availableVehicles: TransferVehicleItem[] = PREMIUM_STOCK_UI_ONLY;

    const handleSelect = (v: TransferVehicleItem) => {
        if (!selectedVehicles.find(item => item.id === v.id)) {
            setSelectedVehicles([...selectedVehicles, { ...v, price: 0 }]);
        }
    };

    const handleRemove = (id: number) => {
        setSelectedVehicles(selectedVehicles.filter(v => v.id !== id));
    };

    const handleSubmit = () => {
        if (selectedVehicles.length === 0) {
            void Swal.fire({ 
                title: 'ข้อมูลไม่ครบ', 
                text: 'กรุณาเลือกรายการที่ต้องการโอนย้ายอย่างน้อย 1 รายการ', 
                icon: 'warning', 
                confirmButtonColor: '#ea580c' 
            });
            return;
        }

        void Swal.fire({
            title: 'ยืนยันการโอนย้าย',
            text: `ต้องการบันทึกใบโอนย้ายเลขที่ ${form.transfer_no} ใช่หรือไม่?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกใบโอนย้ายเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: '#ea580c'
                });
                setView('list');
                setSelectedVehicles([]);
            }
        });
    };

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="space-y-8 animate-in fade-in duration-700">
                {/* Header Section */}
                <section className="bg-white rounded-3xl border border-gray-200 p-8 shadow-sm relative overflow-hidden">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div className="flex items-center gap-5">
                            <div className="p-4 bg-[#0f172a] text-orange-500 rounded-2xl shadow-xl">
                                <TbArrowsLeftRight size={32} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-gray-900 tracking-tight">โอนย้ายของแถมระหว่างคลัง</h1>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mt-1">จัดการและบันทึกรายการโอนย้ายสินค้าภายใน (Internal Transfer Management)</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button onClick={() => setView('entry')} className="flex items-center gap-2 px-6 py-3 bg-orange-600 text-white rounded-xl font-black text-sm hover:bg-orange-700 transition-all shadow-lg active:scale-95">
                                <TbPlus size={20} /> บันทึกโอนย้ายใหม่
                            </button>
                        </div>
                    </div>

                    <div className="mt-8 flex flex-col md:flex-row gap-6 items-end justify-between border-t border-gray-100 pt-8">
                        <div className="flex flex-col gap-2 w-full md:w-80">
                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">ค้นหาเลขที่ใบโอน</span>
                            <div className="relative group">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={18} />
                                <input 
                                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-50 outline-none text-sm font-bold shadow-sm transition-all"
                                    placeholder="พิมพ์เลขที่ใบโอน..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-8">
                            <div className="flex flex-col items-end gap-1">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">รายการโอนวันนี้</span>
                                <span className="text-xl font-black text-orange-600">{TRANSFER_RECORDS_UI_ONLY.length} <span className="text-[10px] text-gray-300">ใบ</span></span>
                            </div>
                            <div className="w-px h-8 bg-gray-100" />
                            <div className="flex flex-col items-end gap-1">
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">สินค้าระหว่างทาง</span>
                                <span className="text-xl font-black text-blue-500">24 <span className="text-[10px] text-gray-300">รายการ</span></span>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="mt-4 pb-12">
                    <div className="bg-white border border-gray-300 rounded-lg shadow-sm overflow-hidden">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-gray-200">
                                    <th className="px-8 py-4">วันที่โอน / เลขที่ใบโอน</th>
                                    <th className="px-8 py-4">คลังสินค้า ต้นทาง {'->'} ปลายทาง</th>
                                    <th className="px-8 py-4 text-right">จำนวนรายการ</th>
                                    <th className="px-8 py-4 text-center">สถานะ</th>
                                    <th className="px-8 py-4 text-center">จัดการ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {TRANSFER_RECORDS_UI_ONLY.map((record) => (
                                    <tr key={record.id} className="hover:bg-orange-50/50 transition-all group border-b border-gray-50 last:border-0">
                                        <td className="px-8 py-6">
                                            <div className="flex flex-col">
                                                <span className="font-black text-gray-800 text-base tracking-tight leading-none mb-1.5 group-hover:text-orange-600 transition-colors">{record.docNo}</span>
                                                <div className="flex items-center gap-2 text-gray-400">
                                                    <TbCalendar size={12} />
                                                    <span className="text-[10px] font-bold uppercase tracking-tight">{record.date}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <span className="font-black text-gray-800">{record.from}</span>
                                                <TbArrowsLeftRight size={14} className="text-gray-300" />
                                                <span className="font-black text-blue-600">{record.to}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="text-base font-black text-gray-900">{record.items} รายการ</span>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                                                record.status === 'เรียบร้อย' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'
                                            }`}>
                                                {record.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:bg-orange-600 hover:text-white transition-all shadow-inner">
                                                    <TbFileText size={20} />
                                                </button>
                                                <button className="p-3 bg-gray-50 rounded-xl text-gray-400 hover:bg-emerald-600 hover:text-white transition-all shadow-inner">
                                                    <TbPrinter size={20} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Dark Footer Summary */}
                    <div className="bg-[#0f172a] rounded-3xl px-10 py-6 flex items-center justify-between text-white border-t border-slate-800 shadow-xl mt-8">
                        <div className="flex items-center gap-12">
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">จำนวนใบโอนทั้งหมด</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-black tracking-tighter text-orange-400">124</span>
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-0.5">ใบ</span>
                                </div>
                            </div>
                            <div className="w-px h-10 bg-slate-800" />
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">จำนวนสินค้าที่โอน</span>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-black tracking-tighter text-blue-400">842</span>
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-0.5">ชิ้น</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">สถานะระบบการโอนย้าย</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-black text-emerald-400 tracking-tighter uppercase">ระบบทำงานปกติ (Active)</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // --- VIEW: ENTRY (FORM) ---
    return (
        <div className="min-h-screen bg-gray-100/50 -mt-6 -mx-6 p-4 animate-in slide-in-from-bottom-8 duration-700">
            {/* Modal Container Style */}
            <div className="bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-w-[1600px] mx-auto min-h-[85vh]">
                
                {/* Header Section */}
                <header className="bg-slate-100/80 px-8 py-3 border-b border-gray-200 flex justify-between items-center">
                    <div className="flex flex-col">
                        <h1 className="text-sm font-black text-slate-800 uppercase tracking-tight">บันทึกโอนย้ายของแถม (Internal Transfer Record)</h1>
                    </div>
                    <button onClick={() => setView('list')} className="p-1 hover:bg-white rounded transition-colors text-slate-400">
                        <TbX size={20} />
                    </button>
                </header>

                {/* Tabs Section */}
                <div className="bg-white border-b border-gray-100 flex items-end">
                    <button 
                        onClick={() => setActiveTab('info')}
                        className={`px-10 py-3 text-xs font-black uppercase tracking-widest transition-all border-r border-gray-50 ${activeTab === 'info' ? 'bg-white text-orange-600 border-t-2 border-t-orange-500' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        ข้อมูลการโอนย้าย
                    </button>
                    <button 
                        onClick={() => setActiveTab('items')}
                        className={`px-10 py-3 text-xs font-black uppercase tracking-widest transition-all border-r border-gray-50 ${activeTab === 'items' ? 'bg-white text-orange-600 border-t-2 border-t-orange-500' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        เลือกสินค้าที่โอน ({selectedVehicles.length})
                    </button>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 p-8 overflow-y-auto bg-slate-50/30">
                    {activeTab === 'info' ? (
                        <div className="grid grid-cols-12 gap-8">
                            {/* Left & Middle Columns (Form Fields) */}
                            <div className="col-span-8 bg-white border border-gray-200 rounded-lg p-10 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                                
                                <div className="flex items-center gap-4">
                                    <label className="w-40 text-[12px] font-black text-gray-500 text-right shrink-0">เลขที่ใบโอนย้าย</label>
                                    <div className="relative flex-1 group">
                                        <input 
                                            readOnly 
                                            value={form.transfer_no}
                                            className="w-full px-4 py-2 bg-slate-50 border border-gray-200 rounded text-sm font-bold text-gray-400 outline-none" 
                                        />
                                        <TbFileText className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-40 text-[12px] font-black text-gray-500 text-right shrink-0">วันที่โอนย้าย</label>
                                    <div className="relative flex-1">
                                        <input 
                                            type="date"
                                            value={form.transfer_date}
                                            onChange={(e) => setForm({ ...form, transfer_date: e.target.value })}
                                            className="w-full px-4 py-2 bg-white border border-gray-300 rounded text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all" 
                                        />
                                        <TbCalendar className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-40 text-[12px] font-black text-gray-500 text-right shrink-0">สาขาที่ดำเนินการ</label>
                                    <select 
                                        value={form.from_branch_id}
                                        onChange={(e) => setForm({ ...form, from_branch_id: Number(e.target.value) })}
                                        className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all"
                                    >
                                        {activeBranches.map(b => <option key={b.id} value={b.id}>{b.branch_name}</option>)}
                                    </select>
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-40 text-[12px] font-black text-gray-500 text-right shrink-0">พนักงานผู้โอน</label>
                                    <div className="relative flex-1 group">
                                        <input 
                                            value={form.transfer_staff_id}
                                            onChange={(e) => setForm({ ...form, transfer_staff_id: e.target.value })}
                                            className="w-full px-4 py-2 bg-white border border-gray-300 rounded text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all" 
                                            placeholder="รหัสพนักงาน..."
                                        />
                                        <TbUser className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300" size={16} />
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-40 text-[12px] font-black text-right shrink-0 text-orange-600">คลังสินค้าต้นทาง</label>
                                    <select 
                                        value={form.from_warehouse_id}
                                        onChange={(e) => setForm({ ...form, from_warehouse_id: Number(e.target.value) })}
                                        className="flex-1 px-4 py-2 bg-orange-50/50 border border-orange-200 rounded text-sm font-black text-gray-700 outline-none focus:border-orange-500 transition-all"
                                    >
                                        {fromWarehouses.map(w => <option key={w.id} value={w.id}>{w.warehouse_name}</option>)}
                                    </select>
                                </div>

                                <div className="flex items-center gap-4">
                                    <label className="w-40 text-[12px] font-black text-right shrink-0 text-blue-600">คลังสินค้าปลายทาง</label>
                                    <select 
                                        value={form.to_warehouse_id}
                                        onChange={(e) => setForm({ ...form, to_warehouse_id: Number(e.target.value) })}
                                        className="flex-1 px-4 py-2 bg-blue-50/50 border border-blue-200 rounded text-sm font-black text-gray-700 outline-none focus:border-blue-500 transition-all"
                                    >
                                        <option value={0}>เลือกคลังปลายทาง...</option>
                                        {toWarehouses.map(w => <option key={w.id} value={w.id}>{w.warehouse_name}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Right Side Panel (Status & Remarks) */}
                            <div className="col-span-4 space-y-4">
                                <div className="bg-white border-2 border-orange-500 rounded-lg p-6 flex flex-col items-center gap-1 shadow-sm">
                                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">สถานะใบโอนย้าย (ฉบับร่าง)</span>
                                    <span className="text-xl font-black text-orange-600 tracking-tight">ฉบับร่าง (DRAFT)</span>
                                </div>

                                <div className="bg-white rounded-lg border border-gray-200 p-8 space-y-6 shadow-sm">
                                    <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-start gap-3">
                                        <TbInfoCircle className="text-blue-500 shrink-0 mt-0.5" size={20} />
                                        <p className="text-[11px] font-bold text-blue-700 leading-relaxed">
                                            ระบบจะทำการตัดสต๊อกทันทีเมื่อกดยืนยันการโอนย้าย และสินค้าจะอยู่ในสถานะ "ระหว่างทาง" (In-Transit) จนกว่าปลายทางจะกดรับ
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-wider ml-1">หมายเหตุ (Remarks)</label>
                                        <textarea 
                                            className="w-full h-32 px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 outline-none focus:border-orange-500 transition-all resize-none shadow-sm"
                                            placeholder="ระบุรายละเอียดการโอนย้าย..."
                                            value={form.remark}
                                            onChange={(e) => setForm({ ...form, remark: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-500 flex flex-col h-full gap-8">
                            {/* Summary Banner */}
                            <div className="bg-slate-900 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl relative overflow-hidden group">
                                <div className="flex flex-col md:flex-row items-center gap-8 w-full md:w-auto relative z-10">
                                    <div className="p-4 bg-white/5 border border-white/10 text-orange-500 rounded-2xl shadow-inner backdrop-blur-sm">
                                        <TbBox size={28} />
                                    </div>
                                    <div className="flex flex-col gap-3">
                                        <h3 className="text-lg font-black text-white uppercase tracking-tight leading-none">เลือกสินค้าจากคลังต้นทาง</h3>
                                        <div className="relative group/search w-full md:w-80">
                                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                            <input className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-black text-white placeholder:text-slate-600 outline-none focus:bg-white/10 focus:border-orange-500 transition-all shadow-inner" placeholder="ค้นหาเลขตัวถัง / ชื่อสินค้า..." />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-1">เลือกแล้วทั้งหมด</span>
                                        <span className="text-2xl font-black text-white">{selectedVehicles.length} <span className="text-xs text-slate-400">รายการ</span></span>
                                    </div>
                                    <div className="w-px h-10 bg-white/10" />
                                    <button className="flex items-center gap-2 px-8 py-4 bg-orange-600 text-white rounded-xl font-black text-sm hover:bg-orange-700 transition-all active:scale-95 shadow-lg relative z-10">
                                        <TbCheck size={20} /> เสร็จสิ้น
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1">
                                {/* Available Items Column */}
                                <div className="flex flex-col border border-gray-300 rounded-xl bg-white shadow-sm overflow-hidden">
                                    <div className="px-6 py-4 bg-slate-50 border-b border-gray-200 flex justify-between items-center">
                                        <span className="text-xs font-black text-slate-500 uppercase tracking-widest">สินค้าในคลังต้นทาง</span>
                                        <span className="px-2 py-1 bg-white border border-gray-200 rounded text-[10px] font-black text-gray-400">{availableVehicles.length}</span>
                                    </div>
                                    <div className="flex-1 overflow-y-auto divide-y divide-gray-50 min-h-[450px]">
                                        {availableVehicles.map(v => (
                                            <button 
                                                key={v.id}
                                                onClick={() => handleSelect(v)}
                                                className="w-full px-8 py-6 text-left hover:bg-orange-50/50 group transition-all flex items-center justify-between"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 bg-gray-50 text-gray-300 rounded-xl group-hover:bg-white group-hover:text-orange-500 group-hover:border-orange-200 border border-transparent transition-all">
                                                        <TbBox size={24} />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-gray-800 text-base leading-none mb-1 group-hover:text-orange-600 transition-colors">{v.chassis_no}</p>
                                                        <p className="text-xs font-bold text-gray-400">{v.brand} {v.model} • <span className="text-[10px] uppercase tracking-wider">{v.color}</span></p>
                                                    </div>
                                                </div>
                                                <TbPlus className="text-gray-300 group-hover:text-orange-600 transition-all" size={24} />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Selected Items Column */}
                                <div className="flex flex-col border-2 border-orange-100 rounded-xl bg-white shadow-xl shadow-orange-950/5 overflow-hidden">
                                    <div className="px-6 py-4 bg-orange-600 flex justify-between items-center text-white">
                                        <span className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                                            <TbShoppingCart size={18} /> รายการที่เลือกโอน
                                        </span>
                                        <span className="px-2 py-1 bg-white/20 rounded text-[10px] font-black">{selectedVehicles.length}</span>
                                    </div>
                                    <div className="flex-1 overflow-y-auto divide-y divide-gray-50 min-h-[450px]">
                                        {selectedVehicles.length === 0 ? (
                                            <div className="h-full flex flex-col items-center justify-center text-orange-200 opacity-40 gap-4">
                                                <TbTruckDelivery size={80} strokeWidth={1} />
                                                <p className="text-xs font-black uppercase tracking-[0.2em]">ยังไม่ได้เลือกสินค้า</p>
                                            </div>
                                        ) : (
                                            selectedVehicles.map(v => (
                                                <div key={v.id} className="px-8 py-6 flex flex-col gap-4 hover:bg-gray-50 transition-colors">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-4">
                                                            <div className="p-3 bg-orange-50 text-orange-600 rounded-xl border border-orange-100">
                                                                <TbBox size={24} />
                                                            </div>
                                                            <div>
                                                                <p className="font-black text-gray-800 text-base leading-none mb-1">{v.chassis_no}</p>
                                                                <p className="text-xs font-bold text-gray-400">{v.brand} {v.model}</p>
                                                            </div>
                                                        </div>
                                                        <button onClick={() => handleRemove(v.id)} className="p-3 text-gray-300 hover:text-rose-600 transition-all rounded-xl hover:bg-rose-50">
                                                            <TbTrash size={24} />
                                                        </button>
                                                    </div>
                                                    
                                                    {/* Price Edit Area */}
                                                    <div className="flex items-center gap-4 pl-16">
                                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ราคาโอนภายใน:</span>
                                                        <div className="relative flex-1 max-w-[200px]">
                                                            <input 
                                                                type="number" 
                                                                className="w-full pl-4 pr-12 py-2 bg-orange-50/50 border border-orange-200 rounded-lg text-sm font-black text-orange-700 outline-none focus:bg-white focus:border-orange-500 transition-all text-right"
                                                                placeholder="0.00"
                                                                defaultValue={0}
                                                            />
                                                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-orange-300">THB</span>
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

                {/* Footer Action Bar Section */}
                <footer className="bg-slate-800 p-3 flex justify-between items-center shadow-inner">
                    <div className="flex gap-2 ml-4">
                        <button className="p-2.5 bg-slate-700 text-slate-400 hover:text-white rounded-lg transition-all shadow-sm">
                            <TbPrinter size={18} />
                        </button>
                        <button className="p-2.5 bg-slate-700 text-slate-400 hover:text-white rounded-lg transition-all shadow-sm">
                            <TbHistory size={18} />
                        </button>
                    </div>

                    <div className="flex gap-2">
                        <button onClick={() => setView('entry')} className="flex items-center gap-2 px-6 py-2.5 bg-orange-600 text-white rounded-lg font-black text-xs hover:bg-orange-700 transition-all shadow-lg active:scale-95">
                            <TbPlus size={16} /> <span>เพิ่ม</span>
                        </button>
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-700 text-slate-300 rounded-lg font-black text-xs hover:bg-slate-600 transition-all active:scale-95 shadow-sm">
                            <TbTrash size={16} /> <span>ลบ</span>
                        </button>
                        <button onClick={handleSubmit} className="flex items-center gap-2 px-8 py-2.5 bg-emerald-600 text-white rounded-lg font-black text-xs hover:bg-emerald-700 transition-all shadow-lg active:scale-95">
                            <TbCheck size={16} /> <span>บันทึกโอนย้าย</span>
                        </button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-2.5 bg-slate-700 text-slate-300 rounded-lg font-black text-xs hover:bg-slate-600 transition-all active:scale-95 shadow-sm">
                            <TbX size={16} /> <span>ยกเลิก</span>
                        </button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-2.5 bg-slate-700 text-slate-300 rounded-lg font-black text-xs hover:bg-slate-600 transition-all active:scale-95 shadow-sm">
                            <TbArrowLeft size={16} /> <span>ออก</span>
                        </button>
                    </div>
                </footer>
            </div>

            {/* Footer Tag */}
            <div className="max-w-7xl mx-auto mt-8 flex items-center justify-center gap-3 opacity-30">
                <TbBuildingWarehouse className="text-gray-400" />
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">โมดูลโอนย้ายของแถมภายใน • ระบบ Sunshine</p>
            </div>
        </div>
    );
};

export default WarehouseTransferPage;
