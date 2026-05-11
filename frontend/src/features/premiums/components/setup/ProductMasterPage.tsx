/**
 * หน้า "Setup แฟ้มสินค้าหลัก" (Product Master Setup Page)
 * ทำหน้าที่จัดการข้อมูลหลัก (Master Data) ของสินค้าพรีเมียมและอะไหล่ทั้งหมดในระบบ Sunshine
 * คุณสมบัติหลัก:
 * 1. กำหนดรหัสสินค้า (SKU) ชื่อสินค้า และหน่วยนับที่เป็นมาตรฐานเดียวกันทั้งระบบ
 * 2. ตั้งค่าระดับราคาขาย 1-4 และนโยบายต้นทุนสินค้า
 * 3. กำหนดนโยบายสต็อกส่วนกลาง (Min/Max Stock) และความเชื่อมโยงกับผู้ผลิต/คู่ค้า
 * 4. ควบคุมสถานะสินค้า (Consumable, Net Price, Discontinued)
 * 5. ระบบจะทำการสร้างข้อมูลสินค้าให้ทุกสาขาโดยอัตโนมัติเมื่อมีการบันทึกที่หน้านี้
 */
import { useState } from 'react';
import { 
    TbBox, 
    TbPlus, 
    TbTrash, 
    TbEdit, 
    TbLayoutGrid,
    TbTag,
    TbCurrencyBaht,
    TbArchive,
    TbBuildingWarehouse,
    TbNotes,
    TbCheck,
    TbSettings,
    TbHistory,
    TbDownload
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader, DashboardMainTable, SearchBar } from '../../../../components';

const ProductMasterPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');

    // Data State (Mock)
    const [products] = useState([
        { id: '010501200044', nameTh: 'สายไมล์', nameEn: '', group: 'PZ', brand: 'H', model: '', buyPrice: 44, sellPrice1: 0, minStock: 0, maxStock: 0, supplier: '', updatedUser: 'BA131' },
    ]);

    const [form, setForm] = useState({
        id: '',
        nameTh: '',
        nameEn: '',
        group: '',
        brand: '',
        model: '',
        unitTh: '',
        unitEn: '',
        substituteId: '',
        buyPrice: 0,
        urgentBuyPrice: 0,
        oldPartNo: '',
        sellPrice1: 0,
        sellPrice2: 0,
        sellPrice3: 0,
        sellPrice4: 0,
        minStock: 0,
        maxStock: 0,
        supplier: '',
        manufacturer: '',
        maxDiscount: 0,
        isConsumable: false,
        isNetPrice: true,
        isDiscontinued: false
    });

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'คุณต้องการบันทึกข้อมูลสินค้าหลักนี้ใช่หรือไม่',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'บันทึกข้อมูล',
            cancelButtonText: 'ยกเลิก',
            confirmButtonColor: '#ea580c'
        }).then(res => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลแฟ้มสินค้าหลักเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    // Helper: Form Field Row
    const FormField = ({ label, children, icon: Icon, required }: any) => (
        <div className="flex flex-col gap-2 group">
            <label className="text-xs font-black text-slate-500 uppercase tracking-wider flex items-center gap-2">
                {Icon && <Icon size={14} className="text-slate-300 group-focus-within:text-orange-500 transition-colors" />}
                {label} {required && <span className="text-rose-500">*</span>}
            </label>
            {children}
        </div>
    );

    const InputV4 = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
        <input 
            {...props}
            className={`w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-bold text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm ${props.className || ''}`}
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
                                <TbBox size={32} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-slate-800 tracking-tight">แฟ้มสินค้าหลัก</h1>
                                <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest italic">Central Product Master Repository</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                             <button className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all shadow-sm">
                                <TbDownload size={20} /> Export Excel
                            </button>
                            <button 
                                onClick={() => {
                                    setForm({ ...form, id: '' });
                                    setView('entry');
                                }}
                                className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-orange-600 transition-all shadow-xl active:scale-95"
                            >
                                <TbPlus size={20} /> เพิ่มสินค้าใหม่
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                        <DashboardMainTable 
                            title="รายการแฟ้มสินค้าหลัก"
                            icon={TbBox}
                            data={products.filter(p => p.nameTh.includes(search) || p.id.includes(search))}
                            columns={[
                                { header: 'รหัสสินค้า', key: 'id', width: '180px', className: 'font-black text-orange-600' },
                                { header: 'ชื่อสินค้า (ไทย)', key: 'nameTh', className: 'font-bold text-slate-800' },
                                { header: 'กลุ่ม', key: 'group', width: '100px', align: 'center', className: 'font-bold text-indigo-600' },
                                { header: 'ยี่ห้อ', key: 'brand', width: '100px', align: 'center', className: 'font-bold text-emerald-600' },
                                { header: 'ราคาซื้อ', key: 'buyPrice', width: '120px', align: 'right', render: (v:any) => `฿${v.toLocaleString()}` },
                                { header: 'สต็อกคงเหลือ', key: 'stock', width: '120px', align: 'right', render: () => '1,240' },
                                { 
                                    header: 'จัดการ', 
                                    key: 'actions', 
                                    width: '120px', 
                                    align: 'center',
                                    render: (item: any) => (
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => { setForm(item); setView('entry'); }} className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all">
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
                                        placeholder="ค้นหารหัสสินค้า หรือ ชื่อสินค้า..."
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
                title="แฟ้มสินค้าหลัก"
                icon={TbBox}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ตั้งค่าระบบ' },
                    { label: 'แฟ้มสินค้าหลัก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={handleSave}
                onExit={() => setView('list')}
                onNew={() => {}}
                onInquiry={() => setView('list')}
                topOffset="top-[64px]"
            />

            <main className="max-w-[1600px] mx-auto p-12 space-y-10">
                
                {/* 1. Header Information Section */}
                <div className="bg-white border border-slate-200 shadow-xl shadow-slate-100/50 rounded-[40px] p-12 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 text-slate-50 opacity-5 pointer-events-none">
                        <TbBox size={200} />
                    </div>

                    <div className="flex flex-col md:flex-row gap-12 items-start relative z-10">
                        {/* ID & Group/Brand */}
                        <div className="w-full md:w-1/3 space-y-8">
                             <div className="p-8 bg-orange-600 rounded-[32px] text-white shadow-xl shadow-orange-200 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-500">
                                    <TbTag size={80} />
                                </div>
                                <label className="text-[10px] font-black uppercase tracking-widest text-orange-100 opacity-80">รหัสสินค้า</label>
                                <input 
                                    className="bg-transparent border-none text-3xl font-black focus:outline-none w-full placeholder:text-orange-300"
                                    value={form.id}
                                    onChange={(e) => setForm({...form, id: e.target.value})}
                                    placeholder="ITEM-00000"
                                />
                             </div>

                             <div className="grid grid-cols-2 gap-4">
                                <FormField label="กลุ่มสินค้า" icon={TbLayoutGrid} required>
                                    <InputV4 value={form.group} onChange={(e) => setForm({...form, group: e.target.value})} placeholder="ค้นหากลุ่ม..." />
                                </FormField>
                                <FormField label="ยี่ห้อ" icon={TbTag} required>
                                    <InputV4 value={form.brand} onChange={(e) => setForm({...form, brand: e.target.value})} placeholder="ค้นหายี่ห้อ..." />
                                </FormField>
                             </div>

                             <FormField label="ใช้กับรุ่น" icon={TbBuildingWarehouse}>
                                <InputV4 value={form.model} onChange={(e) => setForm({...form, model: e.target.value})} placeholder="ระบุรุ่นรถ/สินค้า..." />
                             </FormField>
                        </div>

                        {/* Name & Units */}
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
                            <div className="md:col-span-2">
                                <FormField label="ชื่อสินค้า (ไทย)" icon={TbNotes} required>
                                    <InputV4 value={form.nameTh} onChange={(e) => setForm({...form, nameTh: e.target.value})} placeholder="ระบุชื่อภาษาไทย..." className="text-lg" />
                                </FormField>
                            </div>
                            <div className="md:col-span-2">
                                <FormField label="ชื่อสินค้า (Eng)" icon={TbNotes}>
                                    <InputV4 value={form.nameEn} onChange={(e) => setForm({...form, nameEn: e.target.value})} placeholder="ระบุชื่อภาษาอังกฤษ..." />
                                </FormField>
                            </div>
                            <FormField label="หน่วยนับ (ไทย)" icon={TbArchive}>
                                <InputV4 value={form.unitTh} onChange={(e) => setForm({...form, unitTh: e.target.value})} placeholder="เช่น ชิ้น, อัน..." />
                            </FormField>
                            <FormField label="หน่วยนับ (Eng)" icon={TbArchive}>
                                <InputV4 value={form.unitEn} onChange={(e) => setForm({...form, unitEn: e.target.value})} placeholder="Unit..." />
                            </FormField>
                            <FormField label="รหัสเบอร์แทน" icon={TbHistory}>
                                <InputV4 value={form.substituteId} onChange={(e) => setForm({...form, substituteId: e.target.value})} placeholder="ระบุรหัสเบอร์แทน..." />
                            </FormField>
                            <FormField label="เบอร์เดิม" icon={TbHistory}>
                                <InputV4 value={form.oldPartNo} onChange={(e) => setForm({...form, oldPartNo: e.target.value})} placeholder="ระบุเบอร์เดิม..." />
                            </FormField>
                        </div>
                    </div>
                </div>

                {/* 2. Pricing & Stock Levels */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    {/* Price Card */}
                    <div className="bg-white border border-slate-200 shadow-xl shadow-slate-100/50 rounded-[40px] p-10 space-y-8">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                                <TbCurrencyBaht size={24} />
                            </div>
                            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">การตั้งค่าราคาขาย</h3>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-8">
                             <FormField label="ราคาซื้อปกติ">
                                <InputV4 type="number" value={form.buyPrice} onChange={(e) => setForm({...form, buyPrice: parseFloat(e.target.value)})} className="text-right font-black" />
                             </FormField>
                             <FormField label="ราคาซื้อเร่งด่วน">
                                <InputV4 type="number" value={form.urgentBuyPrice} onChange={(e) => setForm({...form, urgentBuyPrice: parseFloat(e.target.value)})} className="text-right font-black text-rose-600" />
                             </FormField>

                             <FormField label="ราคาขายระดับ 1">
                                <InputV4 type="number" value={form.sellPrice1} className="text-right font-black text-orange-600 bg-orange-50/30" />
                             </FormField>
                             <FormField label="ราคาขายระดับ 2">
                                <InputV4 type="number" value={form.sellPrice2} className="text-right font-black text-orange-600 bg-orange-50/30" />
                             </FormField>
                             <FormField label="ราคาขายระดับ 3">
                                <InputV4 type="number" value={form.sellPrice3} className="text-right font-black text-orange-600 bg-orange-50/30" />
                             </FormField>
                             <FormField label="ราคาขายระดับ 4">
                                <InputV4 type="number" value={form.sellPrice4} className="text-right font-black text-orange-600 bg-orange-50/30" />
                             </FormField>
                        </div>
                    </div>

                    {/* Stock & Policy Card */}
                    <div className="bg-slate-900 border border-slate-800 shadow-2xl shadow-slate-200 rounded-[40px] p-10 text-white space-y-10">
                         <div className="flex items-center gap-4 mb-4">
                            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white">
                                <TbBuildingWarehouse size={24} />
                            </div>
                            <h3 className="text-lg font-black uppercase tracking-tight">นโยบายสต็อก & ผู้ผลิต</h3>
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                             <FormField label="สต็อกต่ำสุด">
                                <input type="number" value={form.minStock} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-white text-right outline-none focus:border-orange-500 transition-all" />
                             </FormField>
                             <FormField label="สต็อกสูงสุด">
                                <input type="number" value={form.maxStock} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-white text-right outline-none focus:border-orange-500 transition-all" />
                             </FormField>
                             <FormField label="รหัส Supplier">
                                <input type="text" value={form.supplier} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-white outline-none focus:border-orange-500 transition-all" />
                             </FormField>
                             <FormField label="ผู้ผลิต">
                                <input type="text" value={form.manufacturer} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-white outline-none focus:border-orange-500 transition-all" />
                             </FormField>
                        </div>

                        {/* Checkboxes Policy */}
                        <div className="space-y-4 pt-4 border-t border-white/5">
                             {[
                                { id: 'isConsumable', label: 'วัสดุสิ้นเปลือง / ค่าใช้จ่าย', checked: form.isConsumable },
                                { id: 'isNetPrice', label: 'เป็นราคาสุทธิ ลดไม่ได้', checked: form.isNetPrice },
                                { id: 'isDiscontinued', label: 'โรงงานเลิกผลิตแล้ว ห้ามสั่ง', checked: form.isDiscontinued },
                             ].map((p:any) => (
                                <button 
                                    key={p.id}
                                    onClick={() => setForm({...form, [p.id]: !p.checked})}
                                    className="flex items-center gap-4 group w-full text-left"
                                >
                                    <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${p.checked ? 'bg-orange-500 border-orange-500' : 'border-white/20 group-hover:border-white/40'}`}>
                                        {p.checked && <TbCheck size={14} className="text-white" />}
                                    </div>
                                    <span className={`text-sm font-bold ${p.checked ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`}>{p.label}</span>
                                </button>
                             ))}
                        </div>
                    </div>
                </div>

                {/* Footer Message */}
                <div className="bg-amber-50 border border-amber-100 rounded-3xl p-8 flex items-center justify-center gap-4">
                     <TbBuildingWarehouse className="text-amber-600 animate-bounce" size={24} />
                     <p className="text-sm font-black text-amber-700 italic">** การสร้างรหัสสินค้าในหน้านี้ จะมีการสร้างรหัสใหม่ให้ทุกสาขาโดยอัตโนมัติ **</p>
                </div>

                {/* Additional Actions */}
                <div className="flex justify-start gap-4">
                     <button className="flex items-center gap-3 px-8 py-4 bg-white border border-slate-200 text-slate-800 rounded-2xl font-bold text-sm hover:shadow-lg transition-all active:scale-95">
                        <TbBuildingWarehouse size={20} className="text-orange-500" /> ดูสต็อกสาขา
                     </button>
                     <button className="flex items-center gap-3 px-8 py-4 bg-white border border-slate-200 text-slate-800 rounded-2xl font-bold text-sm hover:shadow-lg transition-all active:scale-95">
                        <TbSettings size={20} className="text-blue-500" /> ตั้งค่ารหัสบัญชีแยกประเภท
                     </button>
                </div>
            </main>
        </div>
    );
};

export default ProductMasterPage;
