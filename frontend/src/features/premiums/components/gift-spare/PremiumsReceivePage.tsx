/**
 * หน้า "บันทึกรับสินค้าของแถม" (Premiums Receiving)
 * ปรับปรุงระบบ Typography ให้อ้างอิงตาม ProductSalesPage
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbTruckDelivery, TbPlus, TbSearch, TbX, TbDownload,
    TbFolder, TbFileText, TbUser, TbCalendar
} from 'react-icons/tb';
import { FaQuestionCircle, FaSave } from 'react-icons/fa';
import * as XLSX from 'xlsx';

const PremiumsReceivePage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [showSupplierModal, setShowSupplierModal] = useState(false);
    const [supplierSearch, setSupplierSearch] = useState('');

    // Mock ข้อมูลเจ้าหนี้
    const MOCK_SUPPLIERS = [
        { code: 'P089', name: 'บริษัท ไทยฮอนด้า จำกัด', branch: 'สาขาที่ 0000', tel: '02-648-3000', credit: 30, taxId: '0105536071049' },
        { code: 'P045', name: 'บริษัท เอ.พี. ฮอนด้า จำกัด', branch: 'สำนักงานใหญ่', tel: '02-726-7100', credit: 45, taxId: '0105523000556' },
        { code: 'P112', name: 'บริษัท ฮอนด้า ออโตโมบิล (ประเทศไทย) จำกัด', branch: 'สาขาที่ 0001', tel: '038-490-999', credit: 60, taxId: '0107537002127' },
        { code: 'P033', name: 'บริษัท ไทยซูซูกิ มอเตอร์ จำกัด', branch: 'สำนักงานใหญ่', tel: '02-680-6000', credit: 30, taxId: '0105525001234' },
        { code: 'P077', name: 'บริษัท ยามาฮ่า มอเตอร์ เอเชีย จำกัด', branch: 'สาขาที่ 0000', tel: '02-674-0990', credit: 45, taxId: '0105531007890' },
        { code: 'P155', name: 'ห้างหุ้นส่วนจำกัด พีเอส อะไหล่ยนต์', branch: 'สำนักงานใหญ่', tel: '053-123-456', credit: 15, taxId: '0573542000321' },
    ];

    const filteredSuppliers = MOCK_SUPPLIERS.filter(s =>
        s.code.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        s.name.toLowerCase().includes(supplierSearch.toLowerCase()) ||
        s.taxId.includes(supplierSearch)
    );

    const [records] = useState<any[]>([
        { id: 1, docNo: '99IP-260400042', receiveDate: '11/04/2026', supplier: 'บริษัท ไทยฮอนด้า จำกัด', productCode: '61100-K2J-TH0ZB', qty: 20, warehouse: 'RT', status: 'เรียบร้อย' },
        { id: 2, docNo: '99IP-260400041', receiveDate: '10/04/2026', supplier: 'บริษัท เอ.พี. ฮอนด้า จำกัด', productCode: '64330-K58-TC0ZD', qty: 30, warehouse: 'WH1', status: 'เรียบร้อย' },
    ]);
    const [search, setSearch] = useState('');
    const [receiveTab, setReceiveTab] = useState<'receive' | 'items'>('receive');

    // Entry Form States
    const [form, setForm] = useState({
        branch: 'RT',
        poNo: '',
        employee: 'SP137',
        deliveryNote: '2604027714',
        invoiceNo: '2604027714-SS',
        credit: 0,
        discountPercent: 0,
        receiveDate: '2026-04-11',
        supplierCode: 'P089',
        supplierName: 'บริษัท ไทยฮอนด้า จำกัด (สาขาที่ 0000)',
        refDoc: '',
        deliveryDate: '2026-04-11',
        invoiceDate: '2026-04-09',
        invoiceReceivedDate: '2026-04-11',
        dueDate: '2026-04-11',
        vatRate: 7.00,
        receiveNo: '99IP-260400042',
        paymentType: 'credit', // cash | credit
        vatType: 'exclude', // include | exclude
        discountItemBaht: true,
        remark: ''
    });

    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่ใบรับ': r.docNo,
            'วันที่รับ': r.receiveDate,
            'ผู้จำหน่าย': r.supplier,
            'รหัสสินค้า': r.productCode,
            'จำนวน': r.qty,
            'คลัง': r.warehouse
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, `receive-history.xlsx`);
    };

    const handleNewTransaction = () => {
        setForm({
            branch: '', poNo: '', employee: '', deliveryNote: '', invoiceNo: '', credit: 0,
            discountPercent: 0, receiveDate: new Date().toISOString().split('T')[0] || '',
            supplierCode: '', supplierName: '', refDoc: '', deliveryDate: '', invoiceDate: '',
            invoiceReceivedDate: '', dueDate: '', vatRate: 7.00,
            receiveNo: `RCV-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
            paymentType: 'credit', vatType: 'exclude', discountItemBaht: false, remark: ''
        });
        setView('entry');
    };

    const submitReceive = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล', icon: 'question', showCancelButton: true,
            confirmButtonColor: '#ea580c', confirmButtonText: 'ยืนยัน', cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกรายการเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
                <div className="max-w-[1600px] mx-auto space-y-8">
                    {/* Header Section */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-5">
                            <div className="w-12 h-12 bg-orange-600 flex items-center justify-center rounded-2xl shadow-lg shadow-orange-200">
                                <TbTruckDelivery className="text-white" size={28} />
                            </div>
                            <div className="flex flex-col">
                                <h1 className="text-2xl font-black text-slate-800 tracking-tight">บันทึกรับสินค้าเข้าสต็อก</h1>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Manage Premiums & Spare Parts Receiving</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            <button 
                                onClick={() => setView('entry')} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3 bg-orange-600 text-white rounded-2xl text-sm font-black hover:bg-orange-700 transition-all shadow-lg shadow-orange-200 active:scale-95"
                            >
                                <TbPlus size={18} /> รับสินค้าใหม่
                            </button>
                            <button 
                                onClick={exportToExcel} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl text-sm font-black hover:bg-slate-50 transition-all shadow-sm active:scale-95"
                            >
                                <TbDownload size={18} /> Export
                            </button>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-[32px] shadow-sm overflow-hidden">
                        <div className="px-10 py-6 flex flex-col md:flex-row justify-between items-center gap-6 border-b border-slate-50">
                            <h3 className="font-black text-slate-800 text-lg uppercase tracking-tight">รายการล่าสุด</h3>
                            <div className="relative w-full md:w-96">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                <input 
                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-slate-700 focus:bg-white focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 outline-none transition-all placeholder:text-slate-300"
                                    placeholder="ค้นหาเลขที่ใบรับ..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-100">
                                    <tr>
                                        <th className="px-10 py-5">เลขที่ใบรับ</th>
                                        <th className="px-6 py-5">วันที่รับ</th>
                                        <th className="px-6 py-5">ผู้จำหน่าย</th>
                                        <th className="px-6 py-5 text-right">จำนวน</th>
                                        <th className="px-6 py-5 text-center">คลัง</th>
                                        <th className="px-6 py-5 text-center">สถานะ</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 text-sm font-bold">
                                    {records.map(r => (
                                        <tr key={r.id} className="hover:bg-orange-50/20 transition-all cursor-pointer group" onClick={() => setView('entry')}>
                                            <td className="px-10 py-5 font-black text-orange-600 group-hover:underline">{r.docNo}</td>
                                            <td className="px-6 py-5 text-slate-500">{r.receiveDate}</td>
                                            <td className="px-6 py-5 text-slate-700">{r.supplier}</td>
                                            <td className="px-6 py-5 text-right font-black text-slate-900">{r.qty}</td>
                                            <td className="px-6 py-5 text-center">
                                                <span className="px-3 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-black border border-slate-200 uppercase">
                                                    {r.warehouse}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className="px-4 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black border border-emerald-100 uppercase">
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
            </div>
        );
    }

    // --- VIEW: ENTRY ---
    return (
        <div className="bg-[#f8fafc] min-h-screen pb-20 font-sans">
            {/* Top Action Header */}
            <div className="flex flex-wrap lg:flex-nowrap justify-between items-center px-10 py-6 bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm gap-6">
                <div className="flex items-center gap-10">
                    {/* Title area */}
                    <div className="flex items-center gap-4 pr-10 border-r border-slate-100">
                        <div className="p-3 bg-orange-100 text-orange-600 rounded-2xl">
                            <TbTruckDelivery size={28} />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-800 tracking-tight">บันทึกรับสินค้าเข้าสต็อก</h1>
                            <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest mt-1">
                                Receiving Goods / <span className="text-slate-400">Entry Form</span>
                            </p>
                        </div>
                    </div>

                    {/* Info Cards */}
                    <div className="flex items-center gap-10">
                        <div className="flex items-center gap-3 hidden xl:flex">
                            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100 text-slate-400">
                                <TbUser size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">ผู้บันทึก</p>
                                <p className="text-sm font-black text-slate-700">ไม่ระบุ</p>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-3 hidden xl:flex">
                            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100 text-slate-400">
                                <TbCalendar size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">วันที่บันทึก</p>
                                <p className="text-sm font-black text-slate-700 tracking-tight">30 เม.ย. 2569 07:00</p>
                            </div>
                        </div>

                        <div className="pl-10 border-l border-slate-100">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-0.5">เลขที่เอกสารรับ</p>
                            <p className="text-xl font-black text-orange-600 leading-none">{form.receiveNo}</p>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3">
                    <button onClick={() => setShowInquiryModal(true)} className="flex items-center gap-2 px-5 py-3 text-slate-500 text-sm font-black hover:text-orange-600 transition-colors">
                        <FaQuestionCircle size={16} /> สอบถาม
                    </button>
                    <button onClick={handleNewTransaction} className="flex items-center gap-2 px-6 py-3 bg-orange-50 text-orange-600 text-sm font-black rounded-2xl hover:bg-orange-100 transition-all border border-orange-100/50">
                        <TbPlus size={20} /> เริ่มรายการใหม่
                    </button>
                    <div className="w-px h-10 bg-slate-100 mx-2" />
                    <button onClick={() => setView('list')} className="px-8 py-3 bg-rose-500 text-white text-sm font-black rounded-2xl hover:bg-rose-600 transition-all shadow-lg shadow-rose-200">
                        ยกเลิกรายการ
                    </button>
                    <button onClick={submitReceive} className="flex items-center gap-2 px-10 py-3 bg-orange-600 text-white text-sm font-black rounded-2xl hover:bg-orange-700 transition-all shadow-lg shadow-orange-200">
                        <FaSave size={18} /> บันทึกข้อมูล
                    </button>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm">
                <button 
                    onClick={() => setReceiveTab('receive')}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-black border-b-[3px] transition-all ${receiveTab === 'receive' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbTruckDelivery size={20} /> รับสินค้าเข้าสต็อก
                </button>
                <button 
                    onClick={() => setReceiveTab('items')}
                    className={`flex items-center gap-3 px-4 py-5 text-sm font-black border-b-[3px] transition-all ${receiveTab === 'items' ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                >
                    <TbFileText size={20} /> รายการสินค้า
                </button>
            </div>

            <div className="max-w-[1600px] mx-auto px-10 mt-10">
                {receiveTab === 'receive' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        
                        {/* Left & Middle Column (Card 1) */}
                        <div className="lg:col-span-8 bg-white border border-slate-200 shadow-sm rounded-[32px] p-12 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-10 text-slate-50 opacity-10 pointer-events-none">
                                <TbTruckDelivery size={140} />
                            </div>

                            <div className="flex items-start gap-5 mb-12 pb-8 border-b border-slate-50 relative z-10">
                                <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500 shrink-0 shadow-inner">
                                    <TbTruckDelivery size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-slate-800 tracking-tight">บันทึกข้อมูลเอกสารรับสินค้า</h2>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1 italic">Header Information & Vendor Data</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-6 relative z-10">
                                {/* Form Row Helper Pattern */}
                                {[
                                    { label: 'สาขาที่รับสินค้า', val: form.branch, key: 'branch', icon: TbFolder, readonly: false },
                                    { label: 'เลขที่ P/O', val: form.poNo, key: 'poNo', icon: TbFolder, readonly: false },
                                    { label: 'พนักงานรับ', val: form.employee, key: 'employee', icon: TbFolder, readonly: false },
                                    { label: 'เลขที่ใบส่งของ', val: form.deliveryNote, key: 'deliveryNote', icon: null, readonly: false },
                                    { label: 'เลขที่ใบกำกับ', val: form.invoiceNo, key: 'invoiceNo', icon: null, readonly: false },
                                    { label: 'เครดิต (วัน)', val: form.credit, key: 'credit', icon: null, readonly: false, type: 'number' },
                                    { label: '% ส่วนลด', val: form.discountPercent, key: 'discountPercent', icon: null, readonly: false, type: 'number' },
                                    { label: 'วันที่รับสินค้า', val: form.receiveDate, key: 'receiveDate', icon: null, readonly: false, type: 'date' },
                                    { label: 'รหัสเจ้าหนี้', val: form.supplierCode, key: 'supplierCode', icon: TbSearch, readonly: false, action: true },
                                    { label: 'บริษัท', val: form.supplierName, key: 'supplierName', icon: null, readonly: true },
                                    { label: 'เอกสารอ้างอิง', val: form.refDoc, key: 'refDoc', icon: null, readonly: false },
                                    { label: 'วันที่ส่งของ', val: form.deliveryDate, key: 'deliveryDate', icon: null, readonly: false, type: 'date' },
                                    { label: 'วันที่ใบกำกับ', val: form.invoiceDate, key: 'invoiceDate', icon: null, readonly: false, type: 'date' },
                                    { label: 'วันที่รับใบกำกับ', val: form.invoiceReceivedDate, key: 'invoiceReceivedDate', icon: null, readonly: false, type: 'date' },
                                    { label: 'วัน DUE', val: form.dueDate, key: 'dueDate', icon: null, readonly: false, type: 'date' },
                                    { label: 'อัตราภาษี', val: form.vatRate, key: 'vatRate', icon: null, readonly: false, type: 'number' },
                                ].map((field, i) => (
                                    <div key={i} className="flex flex-col md:flex-row md:items-center gap-3 group">
                                        <label className="text-sm font-bold text-slate-600 md:w-36 shrink-0">{field.label}</label>
                                        <div className="flex-1 flex gap-2 relative">
                                            <input 
                                                type={field.type || 'text'}
                                                value={field.val} 
                                                readOnly={field.readonly}
                                                onChange={(e) => setForm({...form, [field.key]: e.target.value})} 
                                                className={`w-full px-4 py-2.5 rounded-xl text-sm font-black outline-none transition-all ${field.readonly ? 'bg-slate-50 text-slate-500 border border-slate-100 border-dashed' : 'bg-white border border-slate-200 focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 text-slate-800 shadow-sm'}`}
                                            />
                                            {field.icon && (
                                                <button 
                                                    onClick={field.action ? () => { setSupplierSearch(''); setShowSupplierModal(true); } : undefined}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-300 hover:text-orange-500 transition-colors"
                                                >
                                                    <field.icon size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Column (Card 2) */}
                        <div className="lg:col-span-4 flex flex-col gap-8">
                            <div className="bg-orange-600 border border-orange-500 shadow-xl shadow-orange-200/50 rounded-[32px] p-10 flex flex-col space-y-10 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-6 text-white/10 pointer-events-none">
                                    <TbFileText size={100} />
                                </div>

                                <div className="space-y-2 pb-6 border-b border-orange-500/30 relative z-10">
                                    <p className="text-[10px] font-black text-orange-100 uppercase tracking-widest">เลขที่เอกสารรับ</p>
                                    <p className="text-3xl font-black text-white tracking-tight leading-none">{form.receiveNo}</p>
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <p className="text-[10px] font-black text-orange-100 uppercase tracking-widest block flex items-center gap-2">
                                        <TbUser size={14} /> ประเภทการชำระ
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-md">
                                        <button 
                                            onClick={() => setForm({...form, paymentType: 'cash'})}
                                            className={`py-3 rounded-xl text-xs font-black transition-all ${form.paymentType === 'cash' ? 'bg-white text-orange-600 shadow-lg' : 'text-orange-100 hover:text-white'}`}
                                        >
                                            เงินสด
                                        </button>
                                        <button 
                                            onClick={() => setForm({...form, paymentType: 'credit'})}
                                            className={`py-3 rounded-xl text-xs font-black transition-all ${form.paymentType === 'credit' ? 'bg-white text-orange-600 shadow-lg' : 'text-orange-100 hover:text-white'}`}
                                        >
                                            เครดิต
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-4 relative z-10">
                                    <p className="text-[10px] font-black text-orange-100 uppercase tracking-widest block flex items-center gap-2">
                                        <TbCalendar size={14} /> ป้อนจำนวนเงินแบบ
                                    </p>
                                    <div className="grid grid-cols-2 gap-2 p-1.5 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-md">
                                        <button 
                                            onClick={() => setForm({...form, vatType: 'include'})}
                                            className={`py-3 rounded-xl text-[11px] font-black transition-all ${form.vatType === 'include' ? 'bg-white text-orange-600 shadow-md' : 'text-orange-100 hover:text-white'}`}
                                        >
                                            รวม VAT
                                        </button>
                                        <button 
                                            onClick={() => setForm({...form, vatType: 'exclude'})}
                                            className={`py-3 rounded-xl text-[11px] font-black transition-all ${form.vatType === 'exclude' ? 'bg-white text-orange-600 shadow-md' : 'text-orange-100 hover:text-white'}`}
                                        >
                                            แยก VAT
                                        </button>
                                    </div>
                                </div>


                                <div className="space-y-3 relative z-10">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block flex items-center gap-2">
                                        <TbFileText size={14} /> หมายเหตุเพิ่มเติม
                                    </label>
                                    <textarea 
                                        value={form.remark} 
                                        onChange={(e) => setForm({...form, remark: e.target.value})} 
                                        className="w-full h-36 px-5 py-4 bg-slate-50 border border-slate-100 rounded-3xl text-sm font-bold text-slate-600 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-200 transition-all resize-none shadow-inner"
                                        placeholder="ระบุข้อความ..."
                                    />
                                </div>
                                
                                <button onClick={() => { setSupplierSearch(''); setShowSupplierModal(true); }} className="w-full py-4 bg-amber-100 text-amber-700 border border-amber-200 rounded-2xl text-sm font-black hover:bg-amber-200 transition-all shadow-sm flex items-center justify-center gap-3 active:scale-95 relative z-10">
                                    <TbFolder size={20} /> ค้นหาเจ้าหนี้ / ผู้จำหน่าย
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-[40px] border border-slate-200 p-24 text-center shadow-sm">
                        <TbFileText size={100} className="mx-auto text-slate-100 mb-6" />
                        <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">รายการสินค้าในใบรับ</h3>
                        <p className="text-sm font-bold text-slate-400 max-w-sm mx-auto italic">ระบบจัดการรายการสินค้าอะไหล่และของแถมที่รับเข้าคลังสินค้า</p>
                    </div>
                )}
            </div>

            {/* Modal Components (Typography Update) */}
            {showInquiryModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                    <div className="relative w-full max-w-6xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                            <div>
                                <h3 className="text-2xl font-black text-slate-800 tracking-tight">สอบถามใบรับรถเข้าสต็อก</h3>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Stock Receiving Query System</p>
                            </div>
                            <button onClick={() => setShowInquiryModal(false)} className="p-3 bg-white text-slate-400 hover:text-rose-500 rounded-2xl transition-all shadow-sm border border-slate-200">
                                <TbX size={24} />
                            </button>
                        </div>

                        <div className="p-10 bg-white space-y-8">
                            <div className="flex flex-col md:flex-row items-center gap-6 bg-slate-50/50 p-6 rounded-3xl border border-slate-100">
                                <div className="flex items-center gap-4">
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest shrink-0">ค้นหาจาก</span>
                                    <select className="h-12 px-5 bg-white border border-slate-200 rounded-2xl text-sm font-black text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm min-w-[180px]">
                                        <option>เลขที่ใบรับ</option>
                                        <option>วันที่รับ</option>
                                        <option>ผู้จำหน่าย</option>
                                        <option>เลขตัวถัง</option>
                                    </select>
                                </div>
                                <div className="flex-1 relative">
                                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                    <input 
                                        className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-2xl text-sm font-bold outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 shadow-sm transition-all" 
                                        placeholder="พิมพ์คำค้นหา..." 
                                    />
                                </div>
                                <button className="h-12 px-10 bg-slate-900 text-white rounded-2xl text-sm font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center gap-3">
                                    <TbSearch size={20} /> ค้นหา
                                </button>
                            </div>

                            <div className="border border-slate-100 rounded-[32px] overflow-hidden shadow-sm">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                                        <tr>
                                            <th className="px-6 py-5">เลขที่ใบรับ</th>
                                            <th className="px-6 py-5">วันที่รับ</th>
                                            <th className="px-6 py-5">ผู้จำหน่าย</th>
                                            <th className="px-6 py-5 text-right">จำนวน</th>
                                            <th className="px-6 py-5 text-center">สถานะ</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-700">
                                        {records.map((r, index) => (
                                            <tr key={index} className="hover:bg-orange-50/50 border-b border-slate-50 transition-colors cursor-pointer group" onDoubleClick={() => setShowInquiryModal(false)}>
                                                <td className="px-6 py-5 font-black text-orange-600 group-hover:underline">{r.receiveNo || r.docNo}</td>
                                                <td className="px-6 py-5 text-slate-500">{r.receiveDate}</td>
                                                <td className="px-6 py-5 text-slate-800">{r.supplier || r.supplierName}</td>
                                                <td className="px-6 py-5 text-right font-black text-slate-900">{r.qty}</td>
                                                <td className="px-6 py-5 text-center">
                                                    <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase border ${r.status === 'เรียบร้อย' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                                        {r.status || 'รอดำเนินการ'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex justify-between items-center pt-4">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                    {records.length} รายการ — <span className="text-orange-500 italic underline">Double Click เพื่อเลือก</span>
                                </span>
                                <div className="flex gap-4">
                                    <button onClick={() => setShowInquiryModal(false)} className="px-8 py-3 text-sm font-black text-slate-400 hover:text-slate-800 transition-all uppercase tracking-widest">ยกเลิก</button>
                                    <button disabled className="px-12 py-3 bg-slate-100 text-slate-300 rounded-2xl text-sm font-black cursor-not-allowed uppercase tracking-widest">ตกลงเลือก</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Supplier Search Modal (Restored & Typography Updated) */}
            {showSupplierModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-8">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowSupplierModal(false)} />
                    <div className="relative w-full max-w-4xl bg-white rounded-[40px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-300">
                        <div className="flex items-center justify-between px-10 py-8 border-b border-slate-100 bg-orange-600">
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-orange-500 rounded-xl">
                                    <TbFolder size={24} className="text-white" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-white tracking-tight">ค้นหาเจ้าหนี้ / ผู้จำหน่าย</h3>
                                    <p className="text-[10px] font-black text-orange-200 uppercase tracking-widest mt-1">Vendor & Supplier Database</p>
                                </div>
                            </div>
                            <button onClick={() => setShowSupplierModal(false)} className="p-3 bg-orange-500 text-orange-200 hover:text-white rounded-2xl transition-all border border-orange-400">
                                <TbX size={24} />
                            </button>
                        </div>

                        <div className="px-10 py-8 bg-slate-50/50 border-b border-slate-100">
                            <div className="relative">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                                <input
                                    autoFocus
                                    type="text"
                                    value={supplierSearch}
                                    onChange={(e) => setSupplierSearch(e.target.value)}
                                    placeholder="ค้นหารหัส, ชื่อบริษัท, เลขประจำตัวผู้เสียภาษี..."
                                    className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-black text-slate-700 outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all shadow-sm placeholder:text-slate-300"
                                />
                            </div>
                        </div>

                        <div className="overflow-auto max-h-[450px] px-10 pt-4">
                            <table className="w-full text-left">
                                <thead className="bg-white text-[10px] font-black text-slate-400 uppercase tracking-widest sticky top-0 z-10 border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-4">รหัส</th>
                                        <th className="px-6 py-4">ชื่อบริษัท / สาขา</th>
                                        <th className="px-6 py-4 text-center">เครดิต (วัน)</th>
                                        <th className="px-6 py-4">เบอร์โทร</th>
                                        <th className="px-6 py-4">เลขประจำตัวผู้เสียภาษี</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 text-sm font-bold text-slate-700">
                                    {filteredSuppliers.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-20 text-center text-slate-300 italic">ไม่พบข้อมูลเจ้าหนี้</td>
                                        </tr>
                                    ) : filteredSuppliers.map((s) => (
                                        <tr
                                            key={s.code}
                                            className="hover:bg-orange-50/50 cursor-pointer transition-all group"
                                            onDoubleClick={() => {
                                                setForm(f => ({ ...f, supplierCode: s.code, supplierName: `${s.name} (${s.branch})` }));
                                                setShowSupplierModal(false);
                                            }}
                                        >
                                            <td className="px-6 py-5 font-black text-orange-600 group-hover:underline">{s.code}</td>
                                            <td className="px-6 py-5">
                                                <p className="font-black text-slate-800">{s.name}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{s.branch}</p>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-black border border-blue-100 uppercase">{s.credit} วัน</span>
                                            </td>
                                            <td className="px-6 py-5 text-slate-500 font-bold tracking-tight">{s.tel}</td>
                                            <td className="px-6 py-5 text-slate-400 font-mono text-[11px]">{s.taxId}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex justify-between items-center px-10 py-8 border-t border-slate-100 bg-slate-50/50">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{filteredSuppliers.length} รายการ — <span className="text-orange-500 underline italic">Double Click เพื่อเลือก</span></span>
                            <button
                                onClick={() => setShowSupplierModal(false)}
                                className="px-8 py-3 bg-white border border-slate-200 text-slate-500 rounded-2xl text-sm font-black hover:bg-slate-100 transition-all uppercase tracking-widest"
                            >
                                ปิดหน้าต่าง
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PremiumsReceivePage;
