/**
 * หน้า "บันทึกต้นทุนสินค้ารับ" (Premiums Received Cost)
 * ระบบสำหรับจัดการบันทึกข้อมูลต้นทุนเพิ่มเติมสำหรับสินค้าที่รับเข้าคลังพรีเมียม
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbCurrencyDollar, TbPlus, TbFolder, TbFileText, 
    TbDownload 
} from 'react-icons/tb';
import * as XLSX from 'xlsx';
import { PageHeader, DashboardMainTable, ScrollToTop, SearchBar, StickyFormHeader } from '../../../stock/components';

const PremiumsReceivedCostPage = () => {
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [records] = useState<any[]>([
        { id: 1, date: '2026-04-12', invoiceNo: 'INV-7714-SS', supplier: 'บริษัท ไทยฮอนด้า จำกัด', productName: 'หมวกกันน็อกเต็มใบ', qty: 50, unit: 'ใบ', unitPrice: 850, totalPrice: 42500, extraCost: 500, recorder: 'แอดมิน (SP137)' },
        { id: 2, date: '2026-04-13', invoiceNo: 'INV-8820-AP', supplier: 'บริษัท เอ.พี. ฮอนด้า จำกัด', productName: 'ถุงมือขี่รถ', qty: 100, unit: 'คู่', unitPrice: 320, totalPrice: 32000, extraCost: 300, recorder: 'แอดมิน (SP137)' },
    ]);

    const [form, setForm] = useState({
        date: new Date().toISOString().split('T')[0],
        invoiceNo: '',
        supplier: '',
        productName: '',
        qty: 0,
        unit: 'ชิ้น',
        unitPrice: 0,
        totalPrice: 0,
        extraCost: 0,
        recorder: 'Z6'
    });

    const exportToExcel = () => {
        const rows = records.map(r => ({
            'วันที่รับสินค้า': r.date,
            'เลขที่ใบกำกับ/ใบส่งของ': r.invoiceNo,
            'ชื่อผู้ขาย/คู่ค้า': r.supplier,
            'รายละเอียดสินค้า': r.productName,
            'จำนวน': r.qty,
            'หน่วย': r.unit,
            'ราคาต่อหน่วย': r.unitPrice,
            'ราคารวม': r.totalPrice,
            'ค่าใช้จ่ายเพิ่มเติม': r.extraCost,
            'ผู้ตรวจรับ': r.recorder
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, `received-cost-history.xlsx`);
    };

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล',
            text: 'คุณต้องการบันทึกต้นทุนสินค้ารับใช่หรือไม่?',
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
                            icon={TbCurrencyDollar} 
                            title="บันทึกต้นทุนสินค้ารับ" 
                            breadcrumbs={[
                                { label: 'พรีเมียม / ของแถม' },
                                { label: 'จัดการต้นทุน', active: true }
                            ]} 
                        />
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <button 
                                onClick={() => setView('entry')} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3.5 bg-orange-600 text-white rounded-2xl text-sm font-bold hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 active:scale-95"
                            >
                                <TbPlus size={20} /> เพิ่มรายการใหม่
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
                        title="รายการประวัติต้นทุนสินค้ารับ"
                        subtitle="History of Received Product Costs"
                        icon={TbFileText}
                        data={records.filter(r => r.invoiceNo.toLowerCase().includes(search.toLowerCase()) || r.supplier.toLowerCase().includes(search.toLowerCase()))}
                        columns={[
                            { header: 'วันที่รับสินค้า', key: 'date', width: '140px' },
                            { header: 'เลขที่ใบกำกับ/ใบส่งของ', key: 'invoiceNo', className: 'text-orange-600 font-bold', width: '180px' },
                            { header: 'ชื่อผู้ขาย/คู่ค้า', key: 'supplier' },
                            { header: 'รายละเอียดสินค้า', key: 'productName' },
                            { header: 'จำนวนเงินรวม', key: 'totalPrice', align: 'right', className: 'font-bold' },
                            { 
                                header: 'สถานะ', 
                                render: (_: any) => (
                                    <span className="px-4 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-bold border border-emerald-100">
                                        เรียบร้อย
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
                                    placeholder="ค้นหาเลขที่ใบกำกับ, ชื่อผู้ขาย..."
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
                title="บันทึกต้นทุนสินค้ารับ"
                icon={TbCurrencyDollar}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'จัดการต้นทุน', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={handleSave}
                onExit={() => setView('list')}
                docNo={form.invoiceNo || '---'}
                docLabel="เลขที่ใบกำกับ/ใบส่งของ"
                recorderName={form.recorder}
                recordDate={form.date}
                topOffset="top-[64px]"
            />

            <div className="max-w-[1400px] mx-auto p-10 space-y-8">
                <div className="bg-white border border-slate-200 shadow-sm rounded-[32px] p-12 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                        <TbCurrencyDollar size={140} />
                    </div>

                    <div className="flex items-start gap-5 mb-10 pb-6 border-b border-slate-50 relative z-10">
                        <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0">
                            <TbCurrencyDollar size={32} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">ข้อมูลต้นทุนสินค้ารับ</h2>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1 italic leading-none">RECEIVED PRODUCT COST & SUPPLIER DETAILS</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-10 relative z-10">
                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">วันที่รับสินค้า</label>
                            <input 
                                type="date"
                                value={form.date}
                                onChange={(e) => setForm({...form, date: e.target.value})}
                                className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all"
                            />
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">เลขที่ใบกำกับ/ใบส่งของ</label>
                            <input 
                                type="text"
                                value={form.invoiceNo}
                                onChange={(e) => setForm({...form, invoiceNo: e.target.value})}
                                className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all"
                                placeholder="ระบุเลขที่เอกสาร..."
                            />
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">ชื่อผู้ขาย/คู่ค้า</label>
                            <div className="flex border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-orange-500/10 focus-within:border-orange-500 transition-all bg-white shadow-sm">
                                <input 
                                    type="text"
                                    value={form.supplier}
                                    onChange={(e) => setForm({...form, supplier: e.target.value})}
                                    className="flex-1 px-6 py-3.5 text-sm font-bold border-none outline-none bg-transparent text-slate-800 placeholder:text-slate-300"
                                    placeholder="เลือกคู่ค้า..."
                                />
                                <button className="w-14 flex items-center justify-center bg-orange-500 text-white hover:bg-orange-600 transition-all active:scale-95 shrink-0">
                                    <TbFolder size={22} />
                                </button>
                            </div>
                        </div>

                        <div className="lg:col-span-2 flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">รายละเอียดสินค้า (ชื่อสินค้า)</label>
                            <input 
                                type="text"
                                value={form.productName}
                                onChange={(e) => setForm({...form, productName: e.target.value})}
                                className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all"
                                placeholder="ระบุชื่อสินค้าหรือรายละเอียด..."
                            />
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">จำนวน / หน่วยนับ</label>
                            <div className="flex gap-3">
                                <input 
                                    type="number"
                                    value={form.qty}
                                    onChange={(e) => setForm({...form, qty: parseFloat(e.target.value) || 0})}
                                    className="w-28 px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                                />
                                <input 
                                    type="text"
                                    value={form.unit}
                                    onChange={(e) => setForm({...form, unit: e.target.value})}
                                    className="flex-1 px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all"
                                    placeholder="หน่วย (เช่น ใบ, ชิ้น)"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">ราคาต่อหน่วย</label>
                            <input 
                                type="number"
                                value={form.unitPrice}
                                onChange={(e) => setForm({...form, unitPrice: parseFloat(e.target.value) || 0})}
                                className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                            />
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">ราคารวม (สินค้า)</label>
                            <div className="w-full px-6 py-3.5 text-sm font-bold border border-slate-50 rounded-2xl bg-slate-50/50 text-orange-500 flex items-center">
                                {form.unitPrice * form.qty}
                            </div>
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1 font-italic underline decoration-orange-300">ค่าใช้จ่ายเพิ่มเติม (ขนส่ง/บริการ)</label>
                            <input 
                                type="number"
                                value={form.extraCost}
                                onChange={(e) => setForm({...form, extraCost: parseFloat(e.target.value) || 0})}
                                className="w-full px-6 py-3.5 text-sm font-bold border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 bg-white text-slate-800 shadow-sm transition-all [appearance:textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                            />
                        </div>

                        <div className="flex flex-col gap-2.5">
                            <label className="text-sm font-bold text-slate-700 ml-1">ผู้ตรวจรับ/ผู้บันทึก</label>
                            <div className="w-64 px-6 py-3.5 text-sm font-bold border border-slate-50 rounded-2xl bg-slate-50/50 text-slate-400 flex items-center">
                                {form.recorder}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PremiumsReceivedCostPage;
