/**
 * หน้า "Setup ยี่ห้อสินค้า" (Brand Setup Page)
 * ทำหน้าที่จัดการข้อมูลยี่ห้อ (Brand) ของสินค้าพรีเมียมและอะไหล่ในระบบ
 * คุณสมบัติหลัก:
 * 1. แสดงรายการยี่ห้อสินค้าทั้งหมดพร้อมข้อมูลผู้แก้ไขล่าสุด
 * 2. เพิ่มและแก้ไขข้อมูลยี่ห้อสินค้า (รหัสยี่ห้อ, ชื่อยี่ห้อ)
 * 3. ระบบค้นหาและกรองข้อมูลยี่ห้อ
 * 4. รองรับการเปลี่ยนรหัสยี่ห้อ (Brand Code)
 */
import { useState } from 'react';
import { 
    TbBookmark, 
    TbPlus, 
    TbTrash, 
    TbEdit, 
    TbRefresh
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader, DashboardMainTable, SearchBar } from '../../../../components';

const BrandSetupPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');

    // Data State (Mock)
    const [brands] = useState([
        { id: 'H', name: 'HONDA', updatedDate: '15 เม.ย. 2026', updatedUser: 'BA131' },
        { id: 'Y', name: 'YAMAHA', updatedDate: '10 เม.ย. 2026', updatedUser: 'BA131' },
        { id: 'S', name: 'SUZUKI', updatedDate: '05 เม.ย. 2026', updatedUser: 'SP137' },
    ]);

    const [form, setForm] = useState({
        id: '',
        name: ''
    });

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'คุณต้องการบันทึกข้อมูลยี่ห้อสินค้านี้ใช่หรือไม่',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'บันทึกข้อมูล',
            cancelButtonText: 'ยกเลิก',
            confirmButtonColor: '#ea580c'
        }).then(res => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลยี่ห้อสินค้าเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    const handleEdit = (brand: any) => {
        setForm(brand);
        setView('entry');
    };

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans animate-in fade-in duration-700">
                <div className="max-w-[1400px] mx-auto space-y-8">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-5">
                            <div className="w-16 h-16 bg-orange-600 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-orange-200">
                                <TbBookmark size={32} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-800 tracking-tight">Setup ยี่ห้อสินค้า</h1>
                                <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest italic">Product Brand Configuration</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => {
                                setForm({ id: '', name: '' });
                                setView('entry');
                            }}
                            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-orange-600 transition-all shadow-xl active:scale-95"
                        >
                            <TbPlus size={20} /> เพิ่มยี่ห้อใหม่
                        </button>
                    </div>

                    {/* Table Section */}
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                        <DashboardMainTable 
                            title="รายชื่อยี่ห้อสินค้า"
                            icon={TbBookmark}
                            data={brands.filter(b => b.name.toLowerCase().includes(search.toLowerCase()) || b.id.toLowerCase().includes(search.toLowerCase()))}
                            columns={[
                                { header: 'รหัสยี่ห้อ', key: 'id', width: '150px', className: 'font-black text-orange-600' },
                                { header: 'ชื่อยี่ห้อสินค้า', key: 'name', className: 'font-bold text-slate-700' },
                                { header: 'แก้ไขล่าสุดโดย', key: 'updatedUser', width: '200px', align: 'center' },
                                { header: 'วันที่แก้ไข', key: 'updatedDate', width: '200px', align: 'center' },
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
                                        placeholder="ค้นหารหัส หรือ ชื่อยี่ห้อ..."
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
                title="Setup ยี่ห้อสินค้า"
                icon={TbBookmark}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ตั้งค่าระบบ' },
                    { label: 'ยี่ห้อสินค้า', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={handleSave}
                onExit={() => setView('list')}
                onNew={() => setForm({ id: '', name: '' })}
                onInquiry={() => setView('list')}
                topOffset="top-[64px]"
            />

            <main className="max-w-[1400px] mx-auto p-12">
                <div className="max-w-3xl mx-auto">
                    <div className="bg-white border border-slate-200 shadow-2xl shadow-slate-200/50 rounded-[48px] p-16 relative overflow-hidden">
                        {/* Watermark */}
                        <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                            <TbBookmark size={200} />
                        </div>

                        {/* Top Banner (User Info from Image) */}
                        <div className="bg-rose-400 text-white px-8 py-3 rounded-2xl mb-12 flex items-center justify-between text-xs font-bold shadow-lg shadow-rose-100">
                            <div className="flex items-center gap-4">
                                <span className="opacity-80">วันที่แก้ไขล่าสุด:</span>
                                <span>15 เมษายน 2026, เวลา 03:09 PM</span>
                            </div>
                            <div className="flex items-center gap-4 border-l border-white/20 pl-4">
                                <span className="opacity-80">ผู้แก้ไข:</span>
                                <span>User : BA131</span>
                            </div>
                        </div>

                        <div className="flex items-start gap-6 mb-12 pb-8 border-b border-slate-50 relative z-10">
                            <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                                <TbEdit size={32} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">ระบุข้อมูลยี่ห้อสินค้า</h2>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1 italic">Brand Identification & Properties</p>
                            </div>
                        </div>

                        <div className="space-y-10 relative z-10">
                            {/* Brand Code Row */}
                            <div className="flex flex-col md:flex-row md:items-center gap-4">
                                <label className="text-sm font-bold text-slate-600 md:w-48 shrink-0">รหัสยี่ห้อ</label>
                                <div className="flex-1 flex gap-3">
                                    <input 
                                        type="text" 
                                        value={form.id}
                                        onChange={(e) => setForm({...form, id: e.target.value.toUpperCase()})}
                                        className="flex-1 px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-black text-orange-600 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all uppercase"
                                        placeholder="ระบุรหัสยี่ห้อ (เช่น H, Y, S)..."
                                    />
                                    <button className="px-6 py-3.5 bg-slate-900 text-white rounded-2xl text-xs font-bold hover:bg-slate-700 transition-all shadow-lg active:scale-95 flex items-center gap-2 whitespace-nowrap">
                                        <TbRefresh size={16} /> เปลี่ยนรหัสยี่ห้อ
                                    </button>
                                </div>
                            </div>

                            {/* Brand Name Row */}
                            <div className="flex flex-col md:flex-row md:items-center gap-4">
                                <label className="text-sm font-bold text-slate-600 md:w-48 shrink-0">ชื่อยี่ห้อสินค้า</label>
                                <div className="flex-1">
                                    <input 
                                        type="text" 
                                        value={form.name}
                                        onChange={(e) => setForm({...form, name: e.target.value})}
                                        className="w-full px-5 py-3.5 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm"
                                        placeholder="ระบุชื่อยี่ห้อสินค้า..."
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Bottom Actions Helper */}
                        <div className="mt-20 pt-8 border-t border-slate-50 text-center">
                            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] italic flex items-center justify-center gap-3">
                                <span className="w-8 h-[1px] bg-slate-100" />
                                Please press "Save" to apply changes
                                <span className="w-8 h-[1px] bg-slate-100" />
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default BrandSetupPage;
