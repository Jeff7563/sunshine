/**
 * หน้า "Setup แฟ้มสินค้าเฉพาะสาขา" (Branch-Specific Product Setup Page)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดสินค้าที่แยกตามรายสาขา (Multi-branch configuration)
 * คุณสมบัติหลัก:
 * 1. กำหนดตำแหน่งจัดเก็บ (Shelf) และนโยบายสต็อก (Min/Max Stock) รายสาขา
 * 2. จัดการราคาซื้อ-ขาย และต้นทุนเฉลี่ยเฉพาะของแต่ละสาขา
 * 3. ระบบ Tab สำหรับสลับระหว่างข้อมูลรายละเอียดและประวัติการทำรายการ
 * 4. รองรับการระบุเกรดสินค้าและคู่ค้า (Supplier/Vendor) รายสาขา
 */
import { useState } from 'react';
import { 
    TbBuildingWarehouse, 
    TbPlus, 
    TbTrash, 
    TbEdit, 
    TbLayoutGrid,
    TbTag,
    TbArchive,
    TbNotes,
    TbInfoCircle,
    TbHistory,
    TbMapPin,
    TbTruckDelivery,
    TbUser
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader, DashboardMainTable, SearchBar } from '../../../../components';

const ProductBranchSetupPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [activeTab, setActiveTab] = useState<'info' | 'history'>('info');
    const [search, setSearch] = useState('');

    // Data State (Mock)
    const [branchProducts] = useState([
        { branchId: '01', branchName: 'สำนักงานใหญ่', itemId: '010501200044', nameTh: 'สายไมล์', group: 'PZ', brand: 'H', avgCost: 42.50, buyPrice: 44, status: 'Active' },
    ]);

    const [form, setForm] = useState({
        branchId: '01',
        branchName: 'สำนักงานใหญ่',
        itemId: '',
        grade: '',
        nameTh: '',
        nameEn: '',
        group: '',
        brand: '',
        model: '',
        unitTh: '',
        unitEn: '',
        substituteId: '',
        shelf1: '',
        shelf2: '',
        avgCost: 0,
        buyPrice: 0,
        urgentBuyPrice: 0,
        sellPrice1: 0,
        sellPrice2: 0,
        sellPrice3: 0,
        sellPrice4: 0,
        minStock: 0,
        maxStock: 0,
        supplier: '',
        manufacturer: '',
        maxDiscount: 0
    });

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'ข้อมูลจะถูกอัปเดตเฉพาะสาขาที่ระบุเท่านั้น',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'บันทึกข้อมูลสาขา',
            cancelButtonText: 'ยกเลิก',
            confirmButtonColor: '#ea580c'
        }).then(res => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลสินค้าเฉพาะสาขาเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    // Helper: Form Field Row
    const FormField = ({ label, children, icon: Icon }: any) => (
        <div className="flex flex-col gap-2 group">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 group-focus-within:text-orange-500 transition-colors">
                {Icon && <Icon size={12} />}
                {label}
            </label>
            {children}
        </div>
    );

    const InputV4 = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
        <input 
            {...props}
            className={`w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm ${props.className || ''}`}
        />
    );

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans animate-in fade-in duration-700">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-5">
                            <div className="w-16 h-16 bg-orange-600 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-orange-200">
                                <TbMapPin size={32} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-800 tracking-tight">แฟ้มสินค้าเฉพาะสาขา</h1>
                                <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest italic">Branch-Specific Inventory Configuration</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => setView('entry')}
                            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-orange-600 transition-all shadow-xl active:scale-95"
                        >
                            <TbPlus size={20} /> ระบุสินค้าเข้าสาขา
                        </button>
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                        <DashboardMainTable 
                            title="รายการสินค้าเฉพาะสาขา"
                            icon={TbMapPin}
                            data={branchProducts.filter(p => p.nameTh.includes(search) || p.itemId.includes(search))}
                            columns={[
                                { header: 'สาขา', key: 'branchId', width: '100px', align: 'center', className: 'font-black text-slate-400' },
                                { header: 'รหัสสินค้า', key: 'itemId', width: '180px', className: 'font-black text-orange-600' },
                                { header: 'ชื่อสินค้า (ไทย)', key: 'nameTh', className: 'font-bold text-slate-800' },
                                { header: 'ต้นทุนเฉลี่ย', key: 'avgCost', width: '120px', align: 'right', render: (v:any) => `฿${v.toLocaleString()}` },
                                { header: 'ราคาซื้อ', key: 'buyPrice', width: '120px', align: 'right', render: (v:any) => `฿${v.toLocaleString()}` },
                                { header: 'สถานะ', key: 'status', width: '120px', align: 'center', render: (v:any) => (
                                    <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-100">{v}</span>
                                )},
                                { 
                                    header: 'จัดการ', 
                                    key: 'actions', 
                                    width: '120px', 
                                    align: 'center',
                                    render: (item: any) => (
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => { setForm({...form, ...item}); setView('entry'); }} className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all">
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
                                <div className="relative w-full md:w-[450px]">
                                    <SearchBar 
                                        value={search}
                                        onChange={(val) => setSearch(val)}
                                        placeholder="ค้นหาสาขา รหัสสินค้า หรือ ชื่อสินค้า..."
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
                title="แฟ้มสินค้าเฉพาะสาขา"
                icon={TbBuildingWarehouse}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ตั้งค่าระบบ' },
                    { label: 'เฉพาะสาขา', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={handleSave}
                onExit={() => setView('list')}
                onNew={() => {}}
                onInquiry={() => setView('list')}
                topOffset="top-[64px]"
            />

            {/* Tab Control */}
            <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm">
                <button 
                    onClick={() => setActiveTab('info')}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === 'info' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbInfoCircle size={20} /> รายละเอียดสินค้า
                </button>
                <button 
                    onClick={() => setActiveTab('history')}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === 'history' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbHistory size={20} /> ประวัติและ Option
                </button>
            </div>

            <main className="max-w-[1600px] mx-auto p-12">
                {activeTab === 'info' ? (
                    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
                        
                        {/* 1. Branch & Basic Identification */}
                        <div className="bg-white border border-slate-200 shadow-xl shadow-slate-100/50 rounded-[40px] p-10 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-5 pointer-events-none">
                                <TbBuildingWarehouse size={160} />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 relative z-10 items-end">
                                <div className="md:col-span-3">
                                    <FormField label="รหัสสาขา" icon={TbMapPin}>
                                        <div className="flex gap-2">
                                            <InputV4 value={form.branchId} onChange={(e) => setForm({...form, branchId: e.target.value})} className="w-24 font-black" />
                                            <InputV4 value={form.branchName} readOnly className="bg-slate-50 border-dashed" />
                                        </div>
                                    </FormField>
                                </div>
                                <div className="md:col-span-3">
                                    <FormField label="รหัสสินค้า" icon={TbTag}>
                                        <InputV4 value={form.itemId} onChange={(e) => setForm({...form, itemId: e.target.value})} className="font-black text-orange-600" />
                                    </FormField>
                                </div>
                                <div className="md:col-span-4">
                                    <FormField label="ชื่อสินค้า (ไทย)" icon={TbNotes}>
                                        <InputV4 value={form.nameTh} readOnly className="bg-slate-50 border-dashed" />
                                    </FormField>
                                </div>
                                <div className="md:col-span-2">
                                    <FormField label="เกรดสินค้า" icon={TbTag}>
                                        <InputV4 value={form.grade} onChange={(e) => setForm({...form, grade: e.target.value})} className="bg-rose-50 border-rose-100 text-rose-600 text-center" />
                                    </FormField>
                                </div>
                            </div>
                        </div>

                        {/* 2. Group / Brand / Units / Shelf */}
                        <div className="bg-white border border-slate-200 shadow-xl shadow-slate-100/50 rounded-[40px] p-10 grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-8 relative overflow-hidden">
                            <FormField label="กลุ่มสินค้า" icon={TbLayoutGrid}>
                                <InputV4 value={form.group} readOnly className="bg-slate-50 border-dashed" />
                            </FormField>
                            <FormField label="ยี่ห้อ" icon={TbTag}>
                                <InputV4 value={form.brand} readOnly className="bg-slate-50 border-dashed" />
                            </FormField>
                            <FormField label="ใช้กับรุ่น" icon={TbTruckDelivery}>
                                <InputV4 value={form.model} readOnly className="bg-slate-50 border-dashed" />
                            </FormField>

                            <FormField label="หน่วยนับ (ไทย)" icon={TbArchive}>
                                <InputV4 value={form.unitTh} readOnly className="bg-slate-50 border-dashed" />
                            </FormField>
                            <FormField label="หน่วยนับ (Eng)" icon={TbArchive}>
                                <InputV4 value={form.unitEn} readOnly className="bg-slate-50 border-dashed" />
                            </FormField>
                            <FormField label="รหัสเบอร์แทน" icon={TbHistory}>
                                <InputV4 value={form.substituteId} readOnly className="bg-slate-50 border-dashed" />
                            </FormField>

                            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-50">
                                <FormField label="ชั้นเก็บสินค้า 1" icon={TbBuildingWarehouse}>
                                    <InputV4 value={form.shelf1} onChange={(e) => setForm({...form, shelf1: e.target.value})} placeholder="ระบุตำแหน่งจัดเก็บ 1..." />
                                </FormField>
                                <FormField label="ชั้นเก็บสินค้า 2" icon={TbBuildingWarehouse}>
                                    <InputV4 value={form.shelf2} onChange={(e) => setForm({...form, shelf2: e.target.value})} placeholder="ระบุตำแหน่งจัดเก็บ 2..." />
                                </FormField>
                            </div>
                        </div>

                        {/* 3. Financial & Inventory Level */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                             {/* Cost & Purchase */}
                             <div className="lg:col-span-1 bg-slate-900 rounded-[40px] p-10 text-white space-y-8 shadow-2xl shadow-slate-200">
                                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-4 border-l-4 border-orange-500 pl-4">ต้นทุนและราคาซื้อ</h3>
                                <FormField label="ต้นทุนเฉลี่ย">
                                    <input value={form.avgCost} readOnly className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-right font-black text-xl text-emerald-400 outline-none" />
                                </FormField>
                                <FormField label="ราคาซื้อปกติ">
                                    <input value={form.buyPrice} onChange={(e:any) => setForm({...form, buyPrice: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-right font-black text-xl outline-none focus:border-orange-500 transition-all" />
                                </FormField>
                                <FormField label="ราคาซื้อเร่งด่วน">
                                    <input value={form.urgentBuyPrice} onChange={(e:any) => setForm({...form, urgentBuyPrice: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-right font-black text-xl text-rose-400 outline-none focus:border-rose-500 transition-all" />
                                </FormField>
                             </div>

                             {/* Sales Price */}
                             <div className="lg:col-span-1 bg-white border border-slate-200 rounded-[40px] p-10 space-y-8 shadow-xl">
                                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-4 border-l-4 border-indigo-500 pl-4">การตั้งค่าราคาขาย (สาขา)</h3>
                                <div className="grid grid-cols-2 gap-x-6 gap-y-6">
                                    <FormField label="ราคาขาย 1">
                                        <InputV4 type="number" value={form.sellPrice1} className="text-right font-black text-indigo-600 bg-indigo-50/20" />
                                    </FormField>
                                    <FormField label="ราคาขาย 2">
                                        <InputV4 type="number" value={form.sellPrice2} className="text-right font-black text-indigo-600 bg-indigo-50/20" />
                                    </FormField>
                                    <FormField label="ราคาขาย 3">
                                        <InputV4 type="number" value={form.sellPrice3} className="text-right font-black text-indigo-600 bg-indigo-50/20" />
                                    </FormField>
                                    <FormField label="ราคาขาย 4">
                                        <InputV4 type="number" value={form.sellPrice4} className="text-right font-black text-indigo-600 bg-indigo-50/20" />
                                    </FormField>
                                </div>
                             </div>

                             {/* Min/Max & Supplier */}
                             <div className="lg:col-span-1 bg-white border border-slate-200 rounded-[40px] p-10 space-y-8 shadow-xl">
                                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 mb-4 border-l-4 border-emerald-500 pl-4">นโยบายสต็อก & คู่ค้า</h3>
                                <div className="grid grid-cols-2 gap-6">
                                    <FormField label="สต็อกต่ำสุด">
                                        <InputV4 type="number" value={form.minStock} className="text-right" />
                                    </FormField>
                                    <FormField label="สต็อกสูงสุด">
                                        <InputV4 type="number" value={form.maxStock} className="text-right" />
                                    </FormField>
                                </div>
                                <FormField label="รหัส Supplier" icon={TbTruckDelivery}>
                                    <InputV4 value={form.supplier} />
                                </FormField>
                                <FormField label="ผู้ผลิต" icon={TbUser}>
                                    <InputV4 value={form.manufacturer} />
                                </FormField>
                             </div>
                        </div>

                        {/* Footer Notification */}
                        <div className="bg-rose-50 border border-rose-100 rounded-3xl p-8 flex items-center justify-center gap-4 text-center">
                            <p className="text-sm font-black text-rose-700 italic">** การสร้างรหัสสินค้าในหน้านี้จะสร้างรหัสใหม่เฉพาะสาขาที่ระบุเท่านั้น **</p>
                        </div>

                        {/* Quick Actions */}
                        <div className="flex flex-wrap gap-4 pt-6">
                             <button className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-xs hover:shadow-lg transition-all active:scale-95">
                                <TbBuildingWarehouse size={20} className="text-orange-500" /> ดูสต็อกคงเหลือ
                             </button>
                             <button className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-xs hover:shadow-lg transition-all active:scale-95">
                                <TbMapPin size={20} className="text-blue-500" /> ที่เก็บ
                             </button>
                             <button className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold text-xs hover:shadow-lg transition-all active:scale-95">
                                <TbTruckDelivery size={20} className="text-emerald-500" /> Vendor
                             </button>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-[48px] border border-slate-200 p-32 text-center shadow-sm flex flex-col items-center justify-center animate-in zoom-in-95 duration-500">
                        <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mb-8 border border-slate-100 shadow-inner">
                            <TbHistory size={48} />
                        </div>
                        <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">ประวัติและ Option</h3>
                        <p className="text-sm font-bold text-slate-400 max-w-sm mx-auto italic">ส่วนข้อมูลประวัติการทำรายการและตั้งค่าตัวเลือกเสริมของสินค้าในสาขานี้</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default ProductBranchSetupPage;
