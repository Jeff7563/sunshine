/**
 * หน้า "บันทึกต้นทุนค่าซ่อมรถ" (Premiums Repair Cost)
 * ระบบสำหรับจัดการบันทึกข้อมูลค่าใช้จ่ายในการซ่อมแซมหรือบำรุงรักษารถในคลังพรีเมียม
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbTools, TbPlus, TbFolder, TbFileText, 
    TbDownload 
} from 'react-icons/tb';
import * as XLSX from 'xlsx';
import { PageHeader, DashboardMainTable, ScrollToTop, SearchBar, StickyFormHeader } from '../../../stock/components';

const PremiumsRepairCostPage = () => {
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [records] = useState<any[]>([
        { id: 1, docNo: 'REP-26040001', date: '2026-04-12', provider: 'ศูนย์ซ่อมฮอนด้า สาขาใหญ่', detail: 'เปลี่ยนแบตเตอรี่และเช็กสภาพ', amount: 3500.00, payment: 'เงินสด', status: 'เรียบร้อย' },
        { id: 2, docNo: 'REP-26040002', date: '2026-04-14', provider: 'อู่วิชัยยนต์', detail: 'ทำสีกันชนหน้าและเก็บรอยขีดข่วน', amount: 1200.00, payment: 'โอนเงิน', status: 'เรียบร้อย' },
    ]);

    const [form, setForm] = useState({
        docNo: `REP-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().split('T')[0],
        provider: '',
        detail: '',
        amount: 0,
        paymentMethod: 'cash', // cash | transfer | cheque
        recorder: 'Z6'
    });

    const exportToExcel = () => {
        const rows = records.map(r => ({
            'วันที่ซ่อม': r.date,
            'เลขที่เอกสาร/ใบเสร็จ': r.docNo,
            'รายละเอียดการซ่อม': r.detail,
            'ผู้ให้บริการ/อู่ซ่อม': r.provider,
            'จำนวนเงินรวม': r.amount,
            'การชำระเงิน': r.payment,
            'สถานะ': r.status
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, `repair-cost-history.xlsx`);
    };

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล',
            text: 'คุณต้องการบันทึกต้นทุนค่าซ่อมรถใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <PageHeader 
                            icon={TbTools} 
                            title="บันทึกต้นทุนค่าซ่อมรถ" 
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'จัดการค่าซ่อม', active: true }
                            ]} 
                        />
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <button 
                                onClick={() => setView('entry')} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3.5 bg-orange-600 text-white rounded-2xl text-sm font-bold hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95"
                            >
                                <TbPlus size={20} /> เพิ่มรายการซ่อม
                            </button>
                            <button 
                                onClick={exportToExcel} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3.5 bg-white border border-slate-200 text-slate-600 rounded-2xl text-sm font-bold hover:bg-slate-50 transition-all shadow-sm active:scale-95"
                            >
                                <TbDownload size={20} /> Export
                            </button>
                        </div>
                    </div>

                    <DashboardMainTable 
                        title="รายการประวัติค่าซ่อมรถ"
                        subtitle="History of Vehicle Repair Costs"
                        icon={TbFileText}
                        data={records.filter(r => r.docNo.toLowerCase().includes(search.toLowerCase()) || r.provider.toLowerCase().includes(search.toLowerCase()))}
                        columns={[
                            { header: 'วันที่ซ่อม', key: 'date', width: '140px' },
                            { header: 'เลขที่เอกสาร', key: 'docNo', className: 'text-orange-600 font-bold', width: '180px' },
                            { header: 'ผู้ให้บริการ/อู่ซ่อม', key: 'provider' },
                            { header: 'ค่าใช้จ่าย', key: 'amount', align: 'right', className: 'font-bold' },
                            { header: 'การชำระเงิน', key: 'payment', width: '120px', align: 'center' },
                            { 
                                header: 'สถานะ', 
                                render: (item: any) => (
                                    <span className="px-4 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold border border-emerald-100">
                                        {item.status}
                                    </span>
                                ),
                                align: 'center'
                            }
                        ]}
                        headerActions={
                            <div className="relative w-full md:w-96">
                                <SearchBar 
                                    value={search}
                                    onChange={(val) => setSearch(val)}
                                    placeholder="ค้นหาเลขที่เอกสาร, ชื่ออู่ซ่อม..."
                                />
                            </div>
                        }
                    />
                </div>
                <ScrollToTop />
            </div>
        );
    }

    return (
        <div className="bg-[#f8fafc] min-h-screen pb-20 font-sans">
            <StickyFormHeader 
                title="บันทึกต้นทุนค่าซ่อมรถ"
                icon={TbTools}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'จัดการค่าซ่อม', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={handleSave}
                onExit={() => setView('list')}
                docNo={form.docNo}
                docLabel="เลขที่เอกสาร/ใบเสร็จ"
                recorderName={form.recorder}
                recordDate={form.date}
                topOffset="top-[64px]"
            />

            <div className="max-w-[1200px] mx-auto p-10 space-y-8">
                <div className="bg-white border border-slate-200 shadow-sm rounded-[32px] p-12 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                        <TbTools size={140} />
                    </div>

                    <div className="flex items-start gap-5 mb-10 pb-6 border-b border-slate-50 relative z-10">
                        <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0">
                            <TbTools size={32} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">ข้อมูลต้นทุนค่าซ่อมรถ</h2>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1 italic leading-none">REPAIR COST & SERVICE PROVIDER DETAILS</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 relative z-10">
                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-bold text-slate-700 ml-1">วันที่ซ่อม</label>
                            <input 
                                type="date"
                                value={form.date}
                                onChange={(e) => setForm({...form, date: e.target.value})}
                                className="w-full px-5 py-3 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-bold text-slate-600 ml-1">เลขที่เอกสาร/ใบเสร็จ</label>
                            <input 
                                type="text"
                                value={form.docNo}
                                onChange={(e) => setForm({...form, docNo: e.target.value})}
                                className="w-full px-5 py-3 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all"
                            />
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">ชื่อผู้ให้บริการ/อู่ซ่อม</label>
                            <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                                <input 
                                    type="text"
                                    value={form.provider}
                                    onChange={(e) => setForm({...form, provider: e.target.value})}
                                    className="flex-1 px-6 py-3.5 text-sm font-bold border-none outline-none bg-transparent text-slate-800 placeholder:text-slate-300"
                                    placeholder="ค้นหาหรือระบุชื่ออู่..."
                                />
                                <button className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0">
                                    <TbFolder size={22} />
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-bold text-slate-600 ml-1">จำนวนเงินรวม (บาท)</label>
                            <input 
                                type="number"
                                value={form.amount}
                                onChange={(e) => setForm({...form, amount: parseFloat(e.target.value) || 0})}
                                className="w-full px-5 py-3 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-sm font-bold text-slate-600 ml-1">การชำระเงิน</label>
                            <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
                                {[
                                    { id: 'cash', label: 'เงินสด' },
                                    { id: 'transfer', label: 'โอนเงิน' },
                                    { id: 'cheque', label: 'เช็ค' }
                                ].map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setForm({...form, paymentMethod: item.id})}
                                        className={`py-2.5 rounded-xl text-xs font-bold transition-all ${form.paymentMethod === item.id ? 'bg-orange-600 text-white shadow-lg shadow-orange-200' : 'text-slate-400 hover:text-slate-600'}`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">ผู้อนุมัติ/ผู้บันทึก</label>
                            <div className="flex border border-slate-100 rounded-2xl overflow-hidden bg-slate-50/50 shadow-sm w-64">
                                <div className="flex-1 px-6 py-3.5 text-sm font-bold text-slate-400 flex items-center">
                                    {form.recorder}
                                </div>
                                <button className="w-12 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0">
                                    <TbFolder size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="md:col-span-2 flex flex-col gap-2">
                            <label className="text-sm font-bold text-slate-600 ml-1">รายละเอียดการซ่อม (เช่น เปลี่ยนอะไหล่, ค่าแรง)</label>
                            <textarea 
                                value={form.detail}
                                onChange={(e) => setForm({...form, detail: e.target.value})}
                                className="w-full px-6 py-5 bg-white border border-slate-200 rounded-[2rem] text-sm font-bold text-slate-800 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-400 transition-all resize-none h-36 shadow-inner"
                                placeholder="ระบุรายการซ่อม..."
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PremiumsRepairCostPage;
