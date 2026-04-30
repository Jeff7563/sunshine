import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import { 
    TbTrendingDown, 
    TbSearch, 
    TbPlus, 
    TbTrash, 
    TbHistory,
    TbArrowLeft,
    TbCheck,
    TbX,
    TbPrinter,
    TbDownload
} from 'react-icons/tb';

const InventoryDepreciationPage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');
    
    // Mock Data for History
    const [records] = useState<any[]>([
        { id: 1, docNo: 'DP-26040001', date: '28/04/2026', staff: 'SP137', branch: 'RT', totalValue: 4520.00, itemsCount: 3, status: 'สำเร็จ' },
        { id: 2, docNo: 'DP-26040002', date: '27/04/2026', staff: 'SP130', branch: 'WH1', totalValue: 1250.00, itemsCount: 1, status: 'สำเร็จ' },
    ]);

    // Mock Data for Products (For Search Preview & Inquiry)
    const mockProducts = [
        { code: 'GF-0001', name: 'หมวกกันน็อกเต็มใบ (RED)', category: 'ของแถม', stock: 4, unitPrice: 950, lastMove: '28/04/2026' },
        { code: 'GF-0002', name: 'เสื้อกันฝน (BLUE)', category: 'ของแถม', stock: 30, unitPrice: 180, lastMove: '25/04/2026' },
        { code: 'SP-1201', name: 'ผ้าเบรกหน้า HONDA', category: 'อะไหล่', stock: 10, unitPrice: 420, lastMove: '15/12/2023' },
        { code: 'SP-9999', name: 'โช้คอัพหลัง (ตกรุ่น)', category: 'อะไหล่', stock: 15, unitPrice: 2450, lastMove: '20/05/2023' },
        { code: 'GF-5555', name: 'พวงกุญแจ Sunshine', category: 'ของแถม', stock: 100, unitPrice: 25, lastMove: '29/04/2026' },
        { code: 'SP-7777', name: 'น้ำมันเครื่องกึ่งสังเคราะห์', category: 'อะไหล่', stock: 50, unitPrice: 150, lastMove: '29/04/2026' },
    ];

    const [selectedItemCode, setSelectedItemCode] = useState('');
    const selectedProduct = useMemo(() => {
        return mockProducts.find(p => p.code === selectedItemCode);
    }, [selectedItemCode]);

    const [form, setForm] = useState({
        branch: 'RT',
        employee: 'SP137',
        depDate: '2026-04-29',
        docNo: 'DP-260400042',
        warehouse: '01 (สำนักงานใหญ่)',
        remark: '',
        refDoc: '',
        depType: 'normal'
    });

    const submitDepreciation = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกค่าเสื่อม?',
            text: 'ระบบจะทำการปรับลดมูลค่าสินค้าและบันทึกประวัติทันที',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยันบันทึก',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({ title: 'สำเร็จ!', text: 'บันทึกรายการค่าเสื่อมสภาพเรียบร้อยแล้ว', icon: 'success', confirmButtonColor: '#ea580c' });
                setView('list');
            }
        });
    };

    // Helper for Form Inputs (Matching Screenshot Style)
    const FieldLabel = ({ children }: any) => (
        <label className="text-sm font-bold text-gray-600 min-w-[120px] text-right">
            {children}
        </label>
    );

    const FormInputField = ({ value, onChange, icon: Icon, readOnly = false, type = "text" }: any) => (
        <div className="flex-1 relative">
            <input 
                type={type} 
                value={value}
                onChange={(e) => onChange && onChange(e.target.value)}
                readOnly={readOnly}
                className={`w-full px-3 py-2 border ${readOnly ? 'bg-gray-100' : 'bg-white'} border-gray-300 rounded focus:border-orange-500 focus:ring-1 focus:ring-orange-200 outline-none transition-all text-sm`}
            />
            {Icon && (
                <div className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
                    <Icon size={16} />
                </div>
            )}
        </div>
    );

    // --- VIEW: LIST (HISTORY) ---
    if (view === 'list') {
        return (
            <div className="min-h-screen bg-gray-50/50 -mt-6 -mx-6 px-8 py-8 animate-in fade-in duration-500 space-y-8">
                {/* Header Section */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                        <div className="p-4 bg-orange-600 text-white rounded-lg shadow-xl shadow-orange-600/10">
                            <TbTrendingDown size={32} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800 tracking-normal">บันทึกค่าเสื่อมสภาพสินค้า</h1>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mt-0.5">Inventory Depreciation Record</p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => setView('entry')}
                            className="flex items-center gap-3 px-8 py-3 bg-orange-600 text-white rounded font-bold shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all active:scale-95 group tracking-wide"
                        >
                            <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                            บันทึกค่าเสื่อมสภาพใหม่
                        </button>
                    </div>
                </div>

                {/* History Table */}
                <section className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                             <div className="w-1 h-5 bg-orange-500 rounded-full" />
                             รายการล่าสุด
                        </h3>
                        <div className="flex items-center gap-3">
                            <div className="relative group w-80">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหาเลขที่เอกสาร..."
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all"
                                />
                            </div>
                            <button className="p-2.5 bg-white border border-gray-300 text-gray-400 hover:text-emerald-600 rounded transition-all shadow-sm active:scale-95">
                                <TbDownload size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">เลขที่เอกสาร</th>
                                    <th className="px-6 py-4 text-center">วันที่บันทึก</th>
                                    <th className="px-6 py-4 text-center">คลัง/สาขา</th>
                                    <th className="px-6 py-4 text-center">จำนวนรายการ</th>
                                    <th className="px-6 py-4 text-right">มูลค่ารวมที่ลดลง</th>
                                    <th className="px-6 py-4 text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {records.map((r) => (
                                    <tr key={r.id} className="hover:bg-orange-50/20 transition-colors group cursor-pointer" onClick={() => setView('entry')}>
                                        <td className="px-6 py-4 font-bold text-orange-600 group-hover:underline tracking-wide">{r.docNo}</td>
                                        <td className="px-6 py-4 text-gray-500 text-center tracking-wide">{r.date}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="px-2.5 py-1 bg-gray-100 text-gray-500 rounded text-[10px] font-bold border border-gray-200 uppercase tracking-widest">
                                                {r.branch}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center font-semibold text-gray-800 tracking-wide">{r.itemsCount}</td>
                                        <td className="px-6 py-4 text-right font-bold text-rose-600 tracking-normal">
                                            - {r.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[11px] font-bold border border-emerald-100 tracking-widest">
                                                {r.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        );
    }

    // --- VIEW: ENTRY (FORM) ---
    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <div className="max-w-full mx-auto bg-white border border-gray-300 rounded shadow-md overflow-hidden flex flex-col">
                {/* Header Section */}
                <div className="bg-gray-200 px-4 py-2 border-b border-gray-300 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">บันทึกค่าเสื่อมสภาพสินค้าพรีเมียม</h2>
                    </div>
                    <button onClick={() => setView('list')} className="text-gray-500 hover:text-red-600 transition-colors">
                        <TbX size={18} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex bg-gray-50 border-b border-gray-300">
                    <button 
                        onClick={() => setEntryTab('info')}
                        className={`px-8 py-3 text-sm font-bold border-r border-gray-300 ${entryTab === 'info' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        บันทึกค่าเสื่อมสภาพ
                    </button>
                    <button 
                        onClick={() => setEntryTab('items')}
                        className={`px-8 py-3 text-sm font-bold border-r border-gray-300 ${entryTab === 'items' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        รายการสินค้า
                    </button>
                </div>

                {/* Body */}
                <div className="p-8 flex-1 overflow-y-auto min-h-[500px]">
                    {entryTab === 'info' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-16 gap-y-6">
                            {/* Left Column */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <FieldLabel>สาขาที่บันทึก</FieldLabel>
                                    <FormInputField value={form.branch} onChange={(v:any) => setForm({...form, branch: v})} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>พนักงานรับ</FieldLabel>
                                    <FormInputField value={form.employee} readOnly />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>วันที่บันทึก</FieldLabel>
                                    <FormInputField value={form.depDate} type="date" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>คลัง/โกดัง</FieldLabel>
                                    <FormInputField value={form.warehouse} icon={TbSearch} />
                                </div>
                                <div className="flex items-center gap-3 pt-2">
                                    <FieldLabel>ประเภทรายการ</FieldLabel>
                                    <div className="flex gap-4 items-center">
                                         <label className="flex items-center gap-1.5 text-sm cursor-pointer font-medium text-gray-600"><input type="radio" checked /> ปกติ</label>
                                         <label className="flex items-center gap-1.5 text-sm cursor-pointer font-medium text-gray-400"><input type="radio" /> อื่นๆ</label>
                                    </div>
                                </div>
                            </div>

                            {/* Middle Column */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เอกสารอ้างอิง</FieldLabel>
                                    <FormInputField value={form.refDoc} placeholder="ถ้ามี..." />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>รหัสพรีเมียม</FieldLabel>
                                    <FormInputField value={selectedItemCode} onChange={(v:any) => setSelectedItemCode(v)} icon={TbSearch} />
                                </div>
                                {selectedProduct && (
                                    <div className="p-4 bg-orange-50 border border-orange-100 rounded-lg space-y-2 ml-[120px] animate-in fade-in duration-300">
                                        <p className="text-xs font-bold text-orange-600 uppercase tracking-widest">ข้อมูลพรีวิวสินค้า</p>
                                        <p className="text-sm font-bold text-gray-800 tracking-normal">{selectedProduct.name}</p>
                                        <div className="flex justify-between text-xs font-bold pt-1">
                                            <span className="text-gray-400">คงเหลือ: <span className="text-gray-800">{selectedProduct.stock}</span></span>
                                            <span className="text-gray-400">ต้นทุน: <span className="text-gray-800">฿{selectedProduct.unitPrice}</span></span>
                                        </div>
                                    </div>
                                )}
                                <div className="flex items-center gap-3">
                                    <FieldLabel>จำนวนที่บันทึก</FieldLabel>
                                    <FormInputField type="number" defaultValue="1" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>อัตราลด (%)</FieldLabel>
                                    <FormInputField type="number" defaultValue="10" />
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เลขที่เอกสาร</FieldLabel>
                                    <input value={form.docNo} className="flex-1 px-3 py-2 border border-red-200 bg-red-50 text-red-600 rounded text-sm font-bold outline-none" readOnly />
                                </div>
                                <div className="border border-gray-200 p-4 rounded bg-gray-50 space-y-4">
                                    <div className="space-y-2">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase text-center tracking-widest">สถานะการบันทึก</p>
                                        <div className="flex justify-center gap-4">
                                            <span className="px-6 py-1.5 bg-orange-600 text-white rounded-full text-[10px] font-bold uppercase tracking-widest shadow-sm">รอดำเนินการ</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-2">
                                    <p className="text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-widest ml-1">หมายเหตุ / เหตุผลการบันทึก</p>
                                    <textarea className="w-full p-4 border border-gray-300 rounded-lg text-sm h-32 outline-none focus:border-orange-500 bg-gray-50/30" placeholder="ระบุเหตุผล เช่น สินค้าชำรุด, ตกรุ่น..." value={form.remark} onChange={(e) => setForm({...form, remark: e.target.value})}></textarea>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6 h-full flex flex-col">
                            <div className="flex-1 border border-gray-200 rounded-lg overflow-hidden shadow-inner">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-700 text-white text-[11px] font-bold uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-3 border-r border-gray-600">รหัสสินค้า / รายการ</th>
                                            <th className="px-6 py-3 border-r border-gray-600 text-center">ประเภท</th>
                                            <th className="px-6 py-3 border-r border-gray-600 text-right">จำนวน</th>
                                            <th className="px-6 py-3 border-r border-gray-600 text-right">ราคาทุน</th>
                                            <th className="px-6 py-3 border-r border-gray-600 text-center">อัตราลด (%)</th>
                                            <th className="px-6 py-3 text-right">มูลค่ารวมที่ลด</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm divide-y divide-gray-100">
                                        <tr className="bg-white">
                                            <td className="px-6 py-4 border-r border-gray-100 font-bold text-orange-600 tracking-wide">GF-0001 <span className="text-gray-400 font-semibold ml-2 tracking-normal">- หมวกกันน็อกเต็มใบ (RED)</span></td>
                                            <td className="px-6 py-4 border-r border-gray-100 text-center tracking-wide">ของแถม</td>
                                            <td className="px-6 py-4 border-r border-gray-100 text-right font-bold tracking-wide">1.00</td>
                                            <td className="px-6 py-4 border-r border-gray-100 text-right tracking-wide">950.00</td>
                                            <td className="px-6 py-4 border-r border-gray-100 text-center">
                                                <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded text-xs font-bold border border-rose-100 tracking-widest">10%</span>
                                            </td>
                                            <td className="px-6 py-4 text-right font-bold text-gray-800 tracking-normal">95.00</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex justify-end gap-10 bg-gray-50 p-6 rounded-lg border border-gray-200">
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1 tracking-widest">จำนวนรวม</p>
                                    <p className="text-xl font-bold text-gray-800 tracking-normal">1.00</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1 tracking-widest">มูลค่าเดิมรวม</p>
                                    <p className="text-xl font-bold text-gray-400 tracking-normal">฿950.00</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-bold text-orange-600 uppercase mb-1 tracking-widest">รวมลดสภาพสุทธิ</p>
                                    <p className="text-3xl font-bold text-orange-600 tracking-normal">฿95.00</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Buttons (Matching Screenshot) */}
                <div className="bg-[#0f172a] p-4 flex justify-between items-center">
                    <div className="flex gap-2">
                        <button className="p-2.5 bg-slate-800 text-slate-400 rounded hover:text-white transition-all border border-slate-700 shadow-sm"><TbPrinter size={20} /></button>
                        <button className="p-2.5 bg-slate-800 text-slate-400 rounded hover:text-white transition-all border border-slate-700 shadow-sm"><TbPrinter size={20} /></button>
                        <button className="p-2.5 bg-slate-800 text-slate-400 rounded hover:text-white transition-all border border-slate-700 shadow-sm"><TbHistory size={20} /></button>
                    </div>
                    <div className="flex gap-2.5">
                        <button onClick={() => setView('entry')} className="flex items-center gap-2.5 px-8 py-2.5 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-lg active:scale-95"><TbPlus size={18} /> เพิ่ม</button>
                        <button className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-slate-500 rounded font-bold cursor-not-allowed border border-slate-600"><TbTrash size={18} /> ลบ</button>
                        <button onClick={() => setShowInquiryModal(true)} className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-white rounded font-bold hover:bg-slate-600 border border-slate-600 shadow-sm active:scale-95"><TbSearch size={18} /> สอบถาม</button>
                        <button onClick={submitDepreciation} className="flex items-center gap-2.5 px-10 py-2.5 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 shadow-lg active:scale-95"><TbCheck size={18} /> บันทึก</button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-white rounded font-bold hover:bg-slate-600 border border-slate-600 shadow-sm active:scale-95"><TbX size={18} /> ยกเลิก</button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-white rounded font-bold hover:bg-slate-600 border border-slate-600 shadow-sm active:scale-95 text-xs"><TbArrowLeft size={18} /> ออก</button>
                    </div>
                </div>

                {/* Inquiry Modal (Styled like Receive Page) */}
                {showInquiryModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                        <div className="relative w-full max-w-5xl bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
                                <h3 className="text-base font-bold text-gray-800 tracking-normal flex items-center gap-2">
                                    <TbSearch className="text-orange-500" /> สอบถามข้อมูลของแถมและอะไหล่
                                </h3>
                                <button onClick={() => setShowInquiryModal(false)} className="text-gray-400 hover:text-red-500 transition-all">
                                    <TbX size={20} />
                                </button>
                            </div>

                            <div className="p-6 space-y-5">
                                <div className="flex flex-wrap items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-bold text-gray-600">ค้นหาตาม</span>
                                        <select className="px-3 py-2 bg-white border border-gray-300 rounded text-sm outline-none focus:border-orange-500 min-w-[150px]">
                                            <option>รหัสสินค้า</option>
                                            <option>ชื่อสินค้า</option>
                                            <option>ประเภท</option>
                                        </select>
                                    </div>
                                    <div className="flex-1 relative">
                                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input 
                                            className="w-full pl-10 pr-4 py-2 bg-white border border-orange-200 rounded text-sm outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all" 
                                            placeholder="พิมพ์รหัส หรือ ชื่อพรีเมียม..." 
                                        />
                                    </div>
                                    <button className="flex items-center gap-2 px-8 py-2 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-sm">
                                        ค้นหา
                                    </button>
                                </div>

                                <div className="border border-gray-200 rounded-lg overflow-hidden min-h-[350px]">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-100 border-b border-gray-200 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                                            <tr>
                                                <th className="px-4 py-3 border-r border-gray-200">รหัสพรีเมียม</th>
                                                <th className="px-4 py-3 border-r border-gray-200">ชื่อรายการของแถม/อะไหล่</th>
                                                <th className="px-4 py-3 border-r border-gray-200 text-center">ประเภท</th>
                                                <th className="px-4 py-3 border-r border-gray-200 text-right">คงเหลือ</th>
                                                <th className="px-4 py-3 text-right">ต้นทุน</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {mockProducts.map((p, i) => (
                                                <tr key={i} className="hover:bg-orange-50/50 border-b border-gray-50 transition-colors cursor-pointer group" onDoubleClick={() => { setSelectedItemCode(p.code); setShowInquiryModal(false); }}>
                                                    <td className="px-4 py-3 font-bold text-orange-600 border-r border-gray-50 tracking-wide">{p.code}</td>
                                                    <td className="px-4 py-3 text-gray-700 border-r border-gray-50 font-semibold tracking-wide">{p.name}</td>
                                                    <td className="px-4 py-3 text-center border-r border-gray-50">
                                                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border tracking-widest ${p.category === 'ของแถม' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-emerald-50 text-emerald-600 border-emerald-100'}`}>
                                                            {p.category}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-right border-r border-gray-50 font-bold tracking-wide">{p.stock}</td>
                                                    <td className="px-4 py-3 text-right font-bold text-gray-800 tracking-wide">฿{p.unitPrice.toLocaleString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="flex justify-between items-center pt-2">
                                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{mockProducts.length} รายการพรีเมียม — ดับเบิลคลิกเพื่อเลือก</span>
                                    <button onClick={() => setShowInquiryModal(false)} className="px-10 py-2 bg-gray-100 text-gray-600 rounded font-bold hover:bg-gray-200 transition-all">ปิดหน้าต่าง</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};


export default InventoryDepreciationPage;
