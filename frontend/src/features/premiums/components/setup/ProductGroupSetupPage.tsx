/**
 * หน้า "Setup กลุ่มสินค้า" (Product Group Setup Page)
 * ทำหน้าที่จัดการข้อมูลกลุ่มสินค้า (Category) และการเชื่อมโยงทางบัญชีสำหรับสินค้าพรีเมียมและอะไหล่
 * คุณสมบัติหลัก:
 * 1. แสดงรายการกลุ่มสินค้าทั้งหมดพร้อมรหัสบัญชีที่เชื่อมโยง
 * 2. กำหนดนโยบายส่วนลด (Discount Limit) และส่วนลดในการสั่งซื้อรายกลุ่ม
 * 3. ระบบเชื่อมโยงรหัสบัญชี (Account ID) สำหรับการลงบันทึกบัญชีอัตโนมัติ
 * 4. ระบบค้นหาและแก้ไขข้อมูลกลุ่มสินค้า พร้อมฟังก์ชันเปลี่ยนรหัสกลุ่ม (Group Code)
 */
import { useState } from 'react';
import { 
    TbLayoutGrid, 
    TbSearch, 
    TbPlus, 
    TbTrash, 
    TbEdit, 
    TbPercentage,
    TbSettings,
    TbRefresh
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader, DashboardMainTable, SearchBar } from '../../../../components';

const ProductGroupSetupPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');

    // Data State (Mock)
    const [groups] = useState([
        { id: 'GP', name: 'วัสดุสิ้นเปลืองเกี่ยวกับคอมพิวเต', accountId: '535402', limitDiscount: 0, orderDiscount: 0, updatedUser: 'BA131' },
        { id: 'OL', name: 'กลุ่มน้ำมัน', accountId: '535403', limitDiscount: 10, orderDiscount: 5, updatedUser: 'BA131' },
    ]);

    const [form, setForm] = useState({
        id: '',
        name: '',
        accountId: '',
        limitDiscount: 0,
        orderDiscount: 0
    });

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'คุณต้องการบันทึกข้อมูลกลุ่มสินค้านี้ใช่หรือไม่',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'บันทึกข้อมูล',
            cancelButtonText: 'ยกเลิก',
            confirmButtonColor: '#ea580c'
        }).then(res => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลกลุ่มสินค้าเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    const handleEdit = (group: any) => {
        setForm(group);
        setView('entry');
    };

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans animate-in fade-in duration-700">
                <div className="max-w-[1500px] mx-auto space-y-8">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-5">
                            <div className="w-16 h-16 bg-orange-600 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-orange-200">
                                <TbLayoutGrid size={32} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-800 tracking-tight">Setup กลุ่มสินค้า</h1>
                                <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest italic">Product Categories & Account Links</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => {
                                setForm({ id: '', name: '', accountId: '', limitDiscount: 0, orderDiscount: 0 });
                                setView('entry');
                            }}
                            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-orange-600 transition-all shadow-xl active:scale-95"
                        >
                            <TbPlus size={20} /> เพิ่มกลุ่มใหม่
                        </button>
                    </div>

                    {/* Table Section */}
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                        <DashboardMainTable 
                            title="รายชื่อกลุ่มสินค้า"
                            icon={TbLayoutGrid}
                            data={groups.filter(g => g.name.toLowerCase().includes(search.toLowerCase()) || g.id.toLowerCase().includes(search.toLowerCase()))}
                            columns={[
                                { header: 'รหัสกลุ่ม', key: 'id', width: '120px', className: 'font-black text-orange-600' },
                                { header: 'ชื่อกลุ่มสินค้า', key: 'name', className: 'font-bold text-slate-700' },
                                { header: 'รหัสบัญชี', key: 'accountId', width: '150px', align: 'center', className: 'font-mono text-slate-500' },
                                { header: 'Limit ส่วนลด', key: 'limitDiscount', width: '120px', align: 'right', render: (v: any) => `${v}%` },
                                { header: 'ส่วนลดสั่งซื้อ', key: 'orderDiscount', width: '120px', align: 'right', render: (v: any) => `${v}%` },
                                { 
                                    header: 'จัดการ', 
                                    key: 'actions', 
                                    width: '120px', 
                                    align: 'center',
                                    render: (item: any) => (
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => handleEdit(item)} className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all">
                                                <TbEdit size={18} />
                                            </button>
                                            <button className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all">
                                                <TbTrash size={18} />
                                            </button>
                                        </div>
                                    )
                                }
                            ]}
                            headerActions={
                                <div className="relative w-full md:w-96">
                                    <SearchBar 
                                        value={search}
                                        onChange={(val) => setSearch(val)}
                                        placeholder="ค้นหารหัส หรือ ชื่อกลุ่มสินค้า..."
                                    />
                                </div>
                            }
                        />
                    </div>
                </div>
            </div>
        );
    }

    // --- VIEW: ENTRY ---
    return (
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            <StickyFormHeader 
                title="Setup กลุ่มสินค้า"
                icon={TbLayoutGrid}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ตั้งค่าระบบ' },
                    { label: 'กลุ่มสินค้า', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={handleSave}
                onExit={() => setView('list')}
                onNew={() => setForm({ id: '', name: '', accountId: '', limitDiscount: 0, orderDiscount: 0 })}
                onInquiry={() => setView('list')}
                topOffset="top-[64px]"
            />

            <main className="max-w-[1400px] mx-auto p-12">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white border border-slate-200 shadow-2xl shadow-slate-200/50 rounded-[48px] p-16 relative overflow-hidden">
                        {/* Watermark */}
                        <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                            <TbLayoutGrid size={240} />
                        </div>

                        {/* Top Banner (User Info from Image) */}
                        <div className="bg-blue-500 text-white px-8 py-3 rounded-2xl mb-12 flex items-center justify-between text-xs font-bold shadow-lg shadow-blue-100">
                            <div className="flex items-center gap-4">
                                <span className="opacity-80">วันที่แก้ไขล่าสุด:</span>
                                <span>15 เมษายน 2026, เวลา 03:57 PM</span>
                            </div>
                            <div className="flex items-center gap-4 border-l border-white/20 pl-4">
                                <span className="opacity-80">ผู้แก้ไข:</span>
                                <span>User : BA131</span>
                            </div>
                        </div>

                        <div className="flex items-start gap-6 mb-12 pb-8 border-b border-slate-50 relative z-10">
                            <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                                <TbSettings size={32} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">รายละเอียดกลุ่มสินค้า</h2>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1 italic">Category Configuration & Policy</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10 relative z-10">
                            {/* Group ID */}
                            <div className="flex flex-col gap-3">
                                <label className="text-sm font-bold text-slate-600">รหัสกลุ่มสินค้า</label>
                                <div className="flex gap-2">
                                    <input 
                                        type="text" 
                                        value={form.id}
                                        onChange={(e) => setForm({...form, id: e.target.value.toUpperCase()})}
                                        className="flex-1 px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-black text-orange-600 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all uppercase"
                                        placeholder="เช่น GP, OL..."
                                    />
                                    <button className="px-4 py-3.5 bg-slate-100 text-slate-600 rounded-2xl text-xs font-bold hover:bg-slate-200 transition-all">
                                        <TbRefresh size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Account ID */}
                            <div className="flex flex-col gap-3">
                                <label className="text-sm font-bold text-slate-600">รหัสบัญชี</label>
                                <input 
                                    type="text" 
                                    value={form.accountId}
                                    onChange={(e) => setForm({...form, accountId: e.target.value})}
                                    className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm font-mono"
                                    placeholder="ระบุรหัสบัญชี..."
                                />
                            </div>

                            {/* Group Name */}
                            <div className="md:col-span-2 flex flex-col gap-3">
                                <label className="text-sm font-bold text-slate-600">ชื่อกลุ่มสินค้า</label>
                                <input 
                                    type="text" 
                                    value={form.name}
                                    onChange={(e) => setForm({...form, name: e.target.value})}
                                    className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm"
                                    placeholder="ระบุชื่อกลุ่มสินค้า..."
                                />
                            </div>

                            {/* Discounts Section */}
                            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-10 mt-4 p-10 bg-slate-50/50 rounded-[32px] border border-slate-100 shadow-inner">
                                <div className="flex flex-col gap-4">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-orange-500 shadow-sm border border-slate-100">
                                            <TbPercentage size={16} />
                                        </div>
                                        <label className="text-sm font-black text-slate-700 uppercase tracking-tight">Limit ส่วนลดไม่เกิน</label>
                                    </div>
                                    <div className="relative">
                                        <input 
                                            type="number" 
                                            value={form.limitDiscount}
                                            onChange={(e) => setForm({...form, limitDiscount: parseFloat(e.target.value)})}
                                            className="w-full pl-6 pr-12 py-4 bg-white border border-slate-200 rounded-2xl text-xl font-black text-slate-800 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm"
                                        />
                                        <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-black text-xl">%</span>
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-400 pl-2">จำกัดเปอร์เซ็นต์ส่วนลดในการขายหน้าร้าน</p>
                                </div>

                                <div className="flex flex-col gap-4">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-blue-500 shadow-sm border border-slate-100">
                                            <TbSearch size={16} />
                                        </div>
                                        <label className="text-sm font-black text-slate-700 uppercase tracking-tight">ส่วนลดในการสั่งซื้อ</label>
                                    </div>
                                    <div className="relative">
                                        <input 
                                            type="number" 
                                            value={form.orderDiscount}
                                            onChange={(e) => setForm({...form, orderDiscount: parseFloat(e.target.value)})}
                                            className="w-full pl-6 pr-12 py-4 bg-white border border-slate-200 rounded-2xl text-xl font-black text-slate-800 outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all shadow-sm"
                                        />
                                        <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-black text-xl">%</span>
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-400 pl-2 italic text-blue-600">Link กับระบบการสั่งซื้ออัตโนมัติ</p>
                                </div>
                            </div>
                        </div>

                        {/* Special Actions */}
                        <div className="mt-12 flex justify-end gap-3 relative z-10">
                            <button className="px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl text-xs font-bold hover:bg-slate-50 transition-all flex items-center gap-2">
                                <TbRefresh size={18} /> เปลี่ยนรหัสกลุ่ม
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ProductGroupSetupPage;
