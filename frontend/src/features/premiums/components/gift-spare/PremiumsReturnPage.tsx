/**
 * หน้า "บันทึกคืนสินค้า / เปลี่ยนสินค้า" (Premiums Return & Exchange - Modern Edition)
 * จัดการการรับคืนสินค้าและการเปลี่ยนสินค้าพรีเมียม (Gifts/Spares)
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowBackUp, 
    TbPlus, 
    TbSearch, 
    TbHistory,
    TbPrinter,
    TbDownload,
    TbCalendar,
    TbClock,
    TbUser,
    TbBox,
    TbX,
    TbCheck,
    TbArrowLeft,
    TbTrash,
    TbTag,
    TbRefresh
} from 'react-icons/tb';

const PremiumsReturnPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    
    // Mock Data for History
    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: 'RTN-26040001', date: '2026-04-24', time: '10:30', itemCode: '61100-K2J-TH0ZB', itemName: 'บังโคลนหน้า แดง', invoiceNo: 'INV-00123', returnQty: 1, amount: 280.15, status: 'สำเร็จ' },
        { id: 2, docNo: 'RTN-26040002', date: '2026-04-23', time: '14:45', itemCode: '64330-K58-TC0ZD', itemName: 'ฝาครอบข้างขวา', invoiceNo: 'INV-00124', returnQty: 2, amount: 251.50, status: 'สำเร็จ' },
    ]);

    const [form, setForm] = useState({
        docNo: 'RTN-26040003',
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
        customerName: '',
        invoiceRef: '',
        reason: '',
        warehouse: '01 (สำนักงานใหญ่)',
        returnType: 'normal',
        status: 'รอดำเนินการ'
    });

    const submitRecord = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกรายการ?',
            text: 'ระบบจะทำการอัปเดตสต็อกและสถานะการคืนทันที',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยันบันทึก',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                setRecords(prev => [{ id: Date.now(), ...form, itemCode: 'GF-NEW', itemName: 'สินค้าใหม่', returnQty: 1, amount: 0, status: 'สำเร็จ' }, ...prev]);
                void Swal.fire('สำเร็จ', 'บันทึกรายการคืนสินค้าเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    // UI Helpers
    const FieldLabel = ({ children }: any) => (
        <label className="text-sm font-medium text-gray-600 min-w-[120px] text-right tracking-wide">
            {children}
        </label>
    );

    const FormInputField = ({ value, onChange, icon: Icon, readOnly = false, type = "text", placeholder = "" }: any) => (
        <div className="flex-1 relative">
            <input 
                type={type} 
                value={value}
                onChange={(e) => onChange && onChange(e.target.value)}
                readOnly={readOnly}
                placeholder={placeholder}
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
                            <TbArrowBackUp size={32} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800 tracking-normal">บันทึกรับคืน / เปลี่ยนสินค้า</h1>
                            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mt-0.5">Returns & Exchange Records</p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => {
                                setForm({
                                    ...form,
                                    docNo: `RTN-${Date.now().toString().slice(-8)}`,
                                    date: new Date().toISOString().split('T')[0],
                                    time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
                                });
                                setView('entry');
                            }}
                            className="flex items-center gap-3 px-8 py-3 bg-orange-600 text-white rounded font-bold shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all active:scale-95 group tracking-wide"
                        >
                            <TbPlus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                            สร้างใบรับคืนใหม่
                        </button>
                    </div>
                </div>

                {/* Statistics Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {[
                        { label: 'รับคืนทั้งหมด', value: '24', icon: TbArrowBackUp, color: 'text-orange-600', bg: 'bg-orange-50' },
                        { label: 'มูลค่ารับคืนเดือนนี้', value: '฿12,450', icon: TbTag, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                        { label: 'รอดำเนินการ', value: '3', icon: TbClock, color: 'text-amber-600', bg: 'bg-amber-50' },
                        { label: 'สถิติการเปลี่ยน', value: '15%', icon: TbRefresh, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    ].map((stat, i) => (
                        <div key={i} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
                            <div className={`p-3 ${stat.bg} ${stat.color} rounded-lg`}>
                                <stat.icon size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
                                <p className="text-xl font-bold text-gray-800 tracking-normal">{stat.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* History Table */}
                <section className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2">
                             <div className="w-1 h-5 bg-orange-500 rounded-full" />
                             รายการรับคืนและเปลี่ยนสินค้าล่าสุด
                        </h3>
                        <div className="flex items-center gap-3">
                            <div className="relative group w-80">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="ค้นหาเลขที่เอกสาร หรือ ชื่อลูกค้า..."
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all"
                                />
                            </div>
                            <button className="p-2.5 bg-white border border-gray-300 text-gray-400 hover:text-emerald-600 rounded transition-all shadow-sm">
                                <TbDownload size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">เลขที่เอกสาร</th>
                                    <th className="px-6 py-4 text-center">วันที่และเวลาที่ขอเปลี่ยน</th>
                                    <th className="px-6 py-4">รหัส / รายการสินค้า</th>
                                    <th className="px-6 py-4 text-center">ใบกำกับภาษี</th>
                                    <th className="px-6 py-4 text-right">มูลค่ารวม</th>
                                    <th className="px-6 py-4 text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {records.map((r) => (
                                    <tr key={r.id} className="hover:bg-orange-50/20 transition-colors group cursor-pointer" onClick={() => setView('entry')}>
                                        <td className="px-6 py-4 font-semibold text-orange-600 group-hover:underline tracking-wide">{r.docNo}</td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="font-semibold text-gray-700 tracking-wide">{r.date}</div>
                                            <div className="text-[10px] text-gray-400 font-semibold flex items-center justify-center gap-1 tracking-widest">
                                                <TbClock size={12} /> {r.time}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-800 tracking-wide">{r.itemCode}</div>
                                            <div className="text-xs text-gray-400 font-semibold tracking-wide">{r.itemName}</div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded text-[10px] font-bold border border-blue-100 tracking-widest">
                                                {r.invoiceNo}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right font-bold text-gray-800 tracking-wide">
                                            ฿{r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold border tracking-widest ${r.status === 'สำเร็จ' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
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
                        <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">บันทึกรับคืนสินค้า / เปลี่ยนสินค้าพรีเมียม</h2>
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
                        ข้อมูลการขอเปลี่ยนสินค้า
                    </button>
                    <button 
                        onClick={() => setEntryTab('items')}
                        className={`px-8 py-3 text-sm font-bold border-r border-gray-300 ${entryTab === 'items' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        รายการสินค้าคืน / สินค้าเปลี่ยน
                    </button>
                </div>

                {/* Body */}
                <div className="p-8 flex-1 overflow-y-auto min-h-[500px]">
                    {entryTab === 'info' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-16 gap-y-6">
                            {/* Left Column */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <FieldLabel>วันที่มาขอเปลี่ยน</FieldLabel>
                                    <FormInputField value={form.date} type="date" icon={TbCalendar} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เวลาที่ขอเปลี่ยน</FieldLabel>
                                    <FormInputField value={form.time} type="time" icon={TbClock} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>ชื่อลูกค้า</FieldLabel>
                                    <FormInputField value={form.customerName} onChange={(v:any) => setForm({...form, customerName: v})} icon={TbUser} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>อ้างอิงใบเสร็จ</FieldLabel>
                                    <FormInputField value={form.invoiceRef} onChange={(v:any) => setForm({...form, invoiceRef: v})} icon={TbSearch} placeholder="INV-XXXXX" />
                                </div>
                            </div>

                            {/* Middle Column */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <FieldLabel>คลังที่รับเข้า</FieldLabel>
                                    <FormInputField value={form.warehouse} icon={TbBox} />
                                </div>
                                <div className="flex items-center gap-3 pt-2">
                                    <FieldLabel>สาเหตุการเปลี่ยน</FieldLabel>
                                    <div className="flex gap-4 items-center">
                                         <label className="flex items-center gap-1.5 text-sm cursor-pointer font-bold text-gray-600"><input type="radio" checked /> ชำรุด/เสียหาย</label>
                                         <label className="flex items-center gap-1.5 text-sm cursor-pointer font-bold text-gray-400"><input type="radio" /> เปลี่ยนแบบสินค้า</label>
                                    </div>
                                </div>
                                <div className="pt-2">
                                    <p className="text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-widest ml-1">รายละเอียดเพิ่มเติม</p>
                                    <textarea className="w-full p-4 border border-gray-300 rounded-lg text-sm h-32 outline-none focus:border-orange-500 bg-gray-50/30" placeholder="ระบุเหตุผลการขอเปลี่ยนสินค้า..." value={form.reason} onChange={(e) => setForm({...form, reason: e.target.value})}></textarea>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เลขที่เอกสาร</FieldLabel>
                                    <input value={form.docNo} className="flex-1 px-3 py-2 border border-red-200 bg-red-50 text-red-600 rounded text-sm font-bold outline-none font-mono" readOnly />
                                </div>
                                <div className="border border-gray-200 p-6 rounded bg-gray-50 space-y-4">
                                    <div className="space-y-2 text-center">
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">สถานะปัจจุบัน</p>
                                        <div className="flex justify-center">
                                            <span className={`px-8 py-2 rounded-full text-xs font-black uppercase tracking-widest shadow-md ${form.status === 'สำเร็จ' ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white animate-pulse'}`}>
                                                {form.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg">
                                    <p className="text-[10px] font-black text-blue-600 uppercase mb-1">หมายเหตุระบบ</p>
                                    <p className="text-xs text-blue-700 font-bold leading-relaxed">
                                        กรุณาตรวจสอบสภาพสินค้าที่รับคืนให้ละเอียด หากชำรุดจากการใช้งานจริงให้ระบุประเภทการคืนเป็น "ชำรุด" เพื่อแยกสต็อก
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6 h-full flex flex-col">
                             <div className="flex justify-between items-center bg-slate-800 p-4 rounded text-white shadow-lg">
                                <div className="flex items-center gap-3 text-sm font-black uppercase tracking-wider">
                                    <TbBox size={20} className="text-orange-400" />
                                    รายการสินค้าที่ขอเปลี่ยน
                                </div>
                                <button className="px-6 py-2 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all active:scale-95 shadow-md">
                                    + เพิ่มรายการสินค้า
                                </button>
                            </div>

                            <div className="flex-1 border border-gray-200 rounded-lg overflow-hidden shadow-inner bg-white">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-700 text-white text-[11px] font-bold uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4 border-r border-slate-600">รหัสสินค้า / รายการคืน</th>
                                            <th className="px-6 py-4 border-r border-slate-600 text-center">จำนวน</th>
                                            <th className="px-6 py-4 border-r border-slate-600 text-center">สถานะสต็อก</th>
                                            <th className="px-6 py-4 border-r border-slate-600 text-right">ราคาประเมิน</th>
                                            <th className="px-6 py-4 text-right">มูลค่ารับคืน</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm divide-y divide-gray-100 font-bold">
                                        <tr className="bg-white">
                                            <td className="px-6 py-4 border-r border-gray-100">
                                                <div className="text-orange-600">61100-K2J-TH0ZB</div>
                                                <div className="text-[10px] text-gray-400 uppercase">บังโคลนหน้า แดง</div>
                                            </td>
                                            <td className="px-6 py-4 border-r border-gray-100 text-center text-lg">1.00</td>
                                            <td className="px-6 py-4 border-r border-gray-100 text-center">
                                                <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded text-[10px] font-black border border-rose-100 uppercase">ชำรุด</span>
                                            </td>
                                            <td className="px-6 py-4 border-r border-gray-100 text-right text-gray-400">280.15</td>
                                            <td className="px-6 py-4 text-right font-black text-gray-800">280.15</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            
                            <div className="flex justify-end gap-12 bg-gray-50 p-6 rounded-xl border border-gray-200">
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-gray-400 uppercase mb-1">รายการสินค้าคืน</p>
                                    <p className="text-2xl font-black text-gray-800">1.00 <span className="text-xs">QTY</span></p>
                                </div>
                                <div className="text-right border-l border-gray-200 pl-12">
                                    <p className="text-[10px] font-black text-orange-600 uppercase mb-1 tracking-widest">ยอดรวมรับคืนสุทธิ</p>
                                    <p className="text-4xl font-black text-orange-600 italic">฿280.15</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Buttons */}
                <div className="bg-[#0f172a] p-4 flex justify-between items-center shadow-2xl">
                    <div className="flex gap-2">
                        <button className="p-2.5 bg-slate-800 text-slate-400 rounded hover:text-white transition-all border border-slate-700 shadow-sm"><TbPrinter size={20} /></button>
                        <button className="p-2.5 bg-slate-800 text-slate-400 rounded hover:text-white transition-all border border-slate-700 shadow-sm"><TbHistory size={20} /></button>
                    </div>
                    <div className="flex gap-2.5">
                        <button onClick={() => setView('entry')} className="flex items-center gap-2.5 px-8 py-2.5 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-lg"><TbPlus size={18} /> เพิ่ม</button>
                        <button className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-slate-500 rounded font-bold cursor-not-allowed border border-slate-600"><TbTrash size={18} /> ลบ</button>
                        <button onClick={() => setShowInquiryModal(true)} className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-white rounded font-bold hover:bg-slate-600 border border-slate-600 shadow-sm"><TbSearch size={18} /> สอบถาม</button>
                        <button onClick={submitRecord} className="flex items-center gap-2.5 px-10 py-2.5 bg-emerald-600 text-white rounded font-bold hover:bg-emerald-700 shadow-lg"><TbCheck size={18} /> บันทึก</button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-white rounded font-bold hover:bg-slate-600 border border-slate-600 shadow-sm text-xs"><TbX size={18} /> ยกเลิก</button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2.5 px-8 py-2.5 bg-slate-700 text-white rounded font-bold hover:bg-slate-600 border border-slate-600 shadow-sm text-xs"><TbArrowLeft size={18} /> ออก</button>
                    </div>
                </div>

                {/* Inquiry Modal */}
                {showInquiryModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
                        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                        <div className="relative w-full max-w-5xl bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
                                <h3 className="text-base font-bold text-gray-800 tracking-tight flex items-center gap-2">
                                    <TbSearch className="text-orange-500" /> สอบถามรายการใบรับคืน
                                </h3>
                                <button onClick={() => setShowInquiryModal(false)} className="text-gray-400 hover:text-red-500 transition-all">
                                    <TbX size={20} />
                                </button>
                            </div>

                            <div className="p-6 space-y-5">
                                <div className="flex flex-wrap items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                    <div className="flex-1 relative">
                                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input 
                                            className="w-full pl-10 pr-4 py-2 bg-white border border-orange-200 rounded text-sm outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-bold" 
                                            placeholder="ค้นหาเลขที่ใบรับคืน หรือ ชื่อลูกค้า..." 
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
                                                <th className="px-4 py-3 border-r border-gray-200">เลขที่ใบรับคืน</th>
                                                <th className="px-4 py-3 border-r border-gray-200 text-center">วันที่และเวลา</th>
                                                <th className="px-4 py-3 border-r border-gray-200">ชื่อลูกค้า</th>
                                                <th className="px-4 py-3 border-r border-gray-200 text-right">ยอดเงินรวม</th>
                                                <th className="px-4 py-3 text-center">สถานะ</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {records.map((p, i) => (
                                                <tr key={i} className="hover:bg-orange-50/50 border-b border-gray-50 transition-colors cursor-pointer group" onDoubleClick={() => setShowInquiryModal(false)}>
                                                    <td className="px-4 py-3 font-bold text-orange-600 border-r border-gray-50">{p.docNo}</td>
                                                    <td className="px-4 py-3 text-center border-r border-gray-50 font-bold text-gray-500">
                                                        {p.date} <br/> <span className="text-[10px] text-gray-400 italic">{p.time}</span>
                                                    </td>
                                                    <td className="px-4 py-3 text-gray-700 border-r border-gray-50 font-black">สาวมข. ผมททอง</td>
                                                    <td className="px-4 py-3 text-right border-r border-gray-50 font-black">฿{p.amount.toLocaleString()}</td>
                                                    <td className="px-4 py-3 text-center">
                                                        <span className="px-3 py-1 rounded-full text-[10px] font-black border bg-emerald-50 text-emerald-600 border-emerald-100">
                                                            {p.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="flex justify-between items-center pt-2">
                                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{records.length} รายการ — ดับเบิลคลิกเพื่อเลือก</span>
                                    <button onClick={() => setShowInquiryModal(false)} className="px-10 py-2 bg-gray-100 text-gray-600 rounded font-bold hover:bg-gray-200 transition-all text-sm">ปิดหน้าต่าง</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PremiumsReturnPage;
