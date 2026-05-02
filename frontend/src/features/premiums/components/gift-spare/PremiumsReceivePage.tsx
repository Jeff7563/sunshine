/**
 * หน้า "บันทึกรับสินค้าของแถม" (Premiums Receiving)
 * ทำหน้าที่:
 * 1. บันทึกการรับสินค้าของแถม/อะไหล่ เข้าสู่สต๊อกของแต่ละสาขา
 * 2. รองรับการรับสินค้าทั้งแบบมี P/O และไม่มี P/O
 * 3. คำนวณภาษีมูลค่าเพิ่ม (VAT) และส่วนลดรายการสินค้าอัตโนมัติ
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbTruckDelivery, 
    TbPlus, 
    TbSearch, 
    TbX, 
    TbDownload,
    TbFolder,
    TbFileText,
    TbUser,
    TbCalendar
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
            branch: '',
            poNo: '',
            employee: '',
            deliveryNote: '',
            invoiceNo: '',
            credit: 0,
            discountPercent: 0,
            receiveDate: new Date().toISOString().split('T')[0] || '',
            supplierCode: '',
            supplierName: '',
            refDoc: '',
            deliveryDate: '',
            invoiceDate: '',
            invoiceReceivedDate: '',
            dueDate: '',
            vatRate: 7.00,
            receiveNo: `RCV-${new Date().toISOString().slice(0, 7).replace('-', '')}-${Math.floor(1000 + Math.random() * 9000)}`,
            paymentType: 'credit',
            vatType: 'exclude',
            discountItemBaht: false,
            remark: ''
        });
        setView('entry');
    };

    const submitReceive = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกรายการเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    // Helper for entry form inputs (Removed unused ones)

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="p-6 bg-gray-50 min-h-screen">
                <div className="max-w-full mx-auto space-y-6">
                    {/* Header Section */}
                    <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-orange-600 flex items-center justify-center rounded-lg shadow-inner">
                                <TbTruckDelivery className="text-white" size={24} />
                            </div>
                            <div className="flex flex-col">
                                <h1 className="text-xl font-bold text-gray-800 tracking-normal">บันทึกรับสินค้าเข้าสต็อก</h1>
                                <p className="text-sm font-semibold text-gray-500 mt-0.5">จัดการรายการรับสินค้าและอะไหล่จากผู้จำหน่าย</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <button 
                                onClick={() => setView('entry')} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-orange-600 text-white rounded text-base font-semibold hover:bg-orange-700 transition-all shadow-sm active:scale-95"
                            >
                                <TbPlus size={18} /> รับสินค้าใหม่
                            </button>
                            <button 
                                onClick={exportToExcel} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-white border border-gray-300 text-gray-700 rounded text-base font-semibold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                            >
                                <TbDownload size={18} /> Export
                            </button>
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                        <div className="px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 border-b border-gray-100">
                            <h3 className="font-bold text-gray-800 text-base">รายการล่าสุด</h3>
                            <div className="relative w-full md:w-80">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input 
                                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-base font-semibold focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all"
                                    placeholder="ค้นหาเลขที่ใบรับ..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50 text-gray-600 text-sm font-semibold">
                                <tr>
                                    <th className="px-6 py-4 text-left">เลขที่ใบรับ</th>
                                    <th className="px-6 py-4 text-left">วันที่รับ</th>
                                    <th className="px-6 py-4 text-left">ผู้จำหน่าย</th>
                                    <th className="px-6 py-4 text-right">จำนวน</th>
                                    <th className="px-6 py-4 text-center">คลัง</th>
                                    <th className="px-6 py-4 text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm font-semibold">
                                {records.map(r => (
                                    <tr key={r.id} className="hover:bg-orange-50/30 transition-all cursor-pointer group" onClick={() => setView('entry')}>
                                        <td className="px-6 py-4 font-semibold text-orange-600 group-hover:underline">{r.docNo}</td>
                                        <td className="px-6 py-4 text-gray-600">{r.receiveDate}</td>
                                        <td className="px-6 py-4 text-gray-800">{r.supplier}</td>
                                        <td className="px-6 py-4 text-right font-semibold text-gray-900">{r.qty}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded text-sm font-semibold border border-gray-200">
                                                {r.warehouse}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-sm font-semibold border border-green-100">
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
        );
    }

    // --- VIEW: ENTRY ---
    return (
        <div className="bg-white min-h-screen pb-10">
            {/* Top Action Header */}
            <div className="flex flex-wrap lg:flex-nowrap justify-between items-center px-6 py-4 bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm gap-4">
                <div className="flex items-center gap-8">
                    {/* Title area */}
                    <div className="flex items-center gap-3 pr-6 border-r border-gray-200">
                        <TbTruckDelivery className="text-orange-500" size={32} />
                        <div>
                            <h1 className="text-xl font-bold text-gray-800">บันทึกรับรถเข้าสต๊อก</h1>
                            <div className="text-sm font-semibold text-gray-500 mt-0.5">
                                รับเข้าสินค้า / <span className="text-orange-500">แบบฟอร์ม</span>
                            </div>
                        </div>
                    </div>

                    {/* Info Cards (Moved to Left) */}
                    <div className="flex items-center gap-8">
                        <div className="flex items-center gap-3 hidden xl:flex">
                            <div className="w-10 h-10 border border-gray-200 rounded-lg flex items-center justify-center text-gray-400">
                                <TbUser size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">ผู้บันทึก</p>
                                <p className="text-sm font-bold text-gray-700">ไม่ระบุ</p>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-3 hidden xl:flex">
                            <div className="w-10 h-10 border border-gray-200 rounded-lg flex items-center justify-center text-gray-400">
                                <TbCalendar size={20} />
                            </div>
                            <div>
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">วันที่บันทึก</p>
                                <p className="text-sm font-bold text-gray-700">30 เม.ย. 2569 07:00</p>
                            </div>
                        </div>

                        <div className="pl-6 border-l border-gray-200">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">เลขที่เอกสารรับ</p>
                            <p className="text-lg font-bold text-orange-600">{form.receiveNo}</p>
                        </div>
                    </div>
                </div>

                {/* Action Buttons (Moved to Right) */}
                <div className="flex items-center gap-3">
                    <button onClick={() => setShowInquiryModal(true)} className="flex items-center gap-2 px-5 py-2.5 bg-whie-50 text-gray-500 text-sm font-bold rounded-xl hover:bg-gray-100 transition-all">
                        <FaQuestionCircle size={14} /> สอบถาม
                    </button>
                    <button onClick={handleNewTransaction} className="flex items-center gap-2 px-5 py-2.5 bg-orange-50 text-orange-600 text-sm font-bold rounded-xl hover:bg-blue-100 transition-all">
                        <span className="text-lg leading-none mb-0.5">+</span> เริ่มรายการใหม่
                    </button>
                    <div className="w-px h-8 bg-gray-200 mx-1" />
                    <button onClick={() => setView('list')} className="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-red-200/50">
                        ยกเลิกรายการ
                    </button>
                    <button onClick={submitReceive} className="flex items-center gap-2 px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-orange-200/50">
                        <FaSave size={16} /> บันทึกข้อมูล
                    </button>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-2 px-6 border-b border-gray-200 bg-gray-50/50">
                <button 
                    onClick={() => setReceiveTab('receive')}
                    className={`flex items-center gap-2 px-8 py-3 text-base font-semibold border-b-[3px] ${receiveTab === 'receive' ? 'text-orange-500 border-orange-500 bg-white' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
                >
                    <TbTruckDelivery size={18} /> รับสินค้าเข้าสต็อก
                </button>
                <button 
                    onClick={() => setReceiveTab('items')}
                    className={`flex items-center gap-2 px-8 py-3 text-base font-semibold border-b-[3px] ${receiveTab === 'items' ? 'text-orange-500 border-orange-500 bg-white' : 'text-gray-400 border-transparent hover:text-gray-600'}`}
                >
                    <TbFileText size={18} /> รายการสินค้า
                </button>
            </div>

            <div className="max-w-[1400px] mx-auto px-6 mt-6">
                {receiveTab === 'receive' ? (
                    <div className="space-y-6">

                        {/* Form Cards Layout */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            
                            {/* Left & Middle Column (Card 1) */}
                            <div className="lg:col-span-2 bg-white border border-gray-100 shadow-sm rounded-2xl p-8 relative">
                                <div className="flex items-start gap-4 mb-8">
                                    <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500 shrink-0">
                                        <TbTruckDelivery size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-semibold text-gray-800">บันทึกข้อมูลเอกสารรับสินค้า</h2>
                                        <p className="text-sm font-semibold text-gray-500">กรอกข้อมูลหลักของใบสำคัญรับสินค้าและข้อมูลผู้ค้า</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-10 gap-y-5">
                                    {/* Left Column Fields */}
                                    <div className="space-y-4">
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">สาขาที่รับสินค้า</label>
                                            <div className="flex-1 flex gap-2">
                                                <input value={form.branch} onChange={(e) => setForm({...form, branch: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500" />
                                                <button className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-100 transition-all"><TbFolder size={18} /></button>
                                            </div>
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">เลขที่ P/O</label>
                                            <div className="flex-1 flex gap-2">
                                                <input value={form.poNo} onChange={(e) => setForm({...form, poNo: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500" />
                                                <button className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-100 transition-all"><TbFolder size={18} /></button>
                                            </div>
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">พนักงานรับ</label>
                                            <div className="flex-1 flex gap-2">
                                                <input value={form.employee} onChange={(e) => setForm({...form, employee: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500" />
                                                <button className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-100 transition-all"><TbFolder size={18} /></button>
                                            </div>
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">เลขที่ใบส่งของ</label>
                                            <input value={form.deliveryNote} onChange={(e) => setForm({...form, deliveryNote: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500" />
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">เลขที่ใบกำกับ</label>
                                            <input value={form.invoiceNo} onChange={(e) => setForm({...form, invoiceNo: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500" />
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">เครดิต</label>
                                            <div className="flex-1 flex items-center gap-3">
                                                <input type="number" value={form.credit} onChange={(e) => setForm({...form, credit: Number(e.target.value)})} className="w-24 px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500 text-right" />
                                                <span className="text-base font-semibold text-gray-500">วัน</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">% ส่วนลด</label>
                                            <input type="number" value={form.discountPercent} onChange={(e) => setForm({...form, discountPercent: Number(e.target.value)})} className="w-32 px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500 text-right" />
                                        </div>
                                    </div>

                                    {/* Middle Column Fields */}
                                    <div className="space-y-4">
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">วันที่รับสินค้า</label>
                                            <input type="date" value={form.receiveDate} onChange={(e) => setForm({...form, receiveDate: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500" />
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">รหัสเจ้าหนี้</label>
                                            <div className="flex-1 flex gap-2">
                                                <input 
                                                    value={form.supplierCode} 
                                                    onChange={(e) => setForm({...form, supplierCode: e.target.value})}
                                                    className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500" 
                                                />
                                                <button onClick={() => { setSupplierSearch(''); setShowSupplierModal(true); }} className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-100 transition-all"><TbFolder size={18} /></button>
                                            </div>
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">บริษัท</label>
                                            <input value={form.supplierName} readOnly className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-base font-semibold text-gray-500 outline-none" />
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">เอกสารอ้างอิง</label>
                                            <input value={form.refDoc} onChange={(e) => setForm({...form, refDoc: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500" />
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">วันที่ส่งของ</label>
                                            <input type="date" value={form.deliveryDate} onChange={(e) => setForm({...form, deliveryDate: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500" />
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">วันที่ใบกำกับ</label>
                                            <input type="date" value={form.invoiceDate} onChange={(e) => setForm({...form, invoiceDate: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500" />
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">วันที่รับใบกำกับ</label>
                                            <input type="date" value={form.invoiceReceivedDate} onChange={(e) => setForm({...form, invoiceReceivedDate: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500" />
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">วัน DUE</label>
                                            <input type="date" value={form.dueDate} onChange={(e) => setForm({...form, dueDate: e.target.value})} className="w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500" />
                                        </div>
                                        <div className="flex items-center">
                                            <label className="text-base font-semibold text-gray-700 w-32 shrink-0">อัตราภาษี</label>
                                            <input type="number" value={form.vatRate} onChange={(e) => setForm({...form, vatRate: Number(e.target.value)})} className="w-32 px-4 py-2 bg-white border border-gray-200 rounded-lg text-base font-semibold outline-none focus:border-orange-500 text-right" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column (Card 2) - Addons & Note */}
                            <div className="bg-[#f8f9fe] border border-gray-100 shadow-sm rounded-2xl p-8 relative flex flex-col">
                                <div className="flex items-center justify-between mb-8 pb-4 border-b border-indigo-100">
                                    <h2 className="text-base font-semibold text-gray-500">เลขที่ใบรับ</h2>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl font-bold text-red-600 tracking-wide">{form.receiveNo}</span>
                                        <button className="p-1.5 bg-white border border-indigo-100 rounded text-gray-400 hover:text-indigo-600 shadow-sm transition-all"><TbFolder size={16} /></button>
                                    </div>
                                </div>

                                <div className="space-y-6 flex-1 flex flex-col">
                                    <div className="space-y-2">
                                        <p className="text-sm font-semibold text-indigo-900">ประเภทการชำระ</p>
                                        <div className="flex gap-4 p-1 bg-white border border-indigo-50 rounded-lg shadow-sm text-base font-semibold">
                                            <label className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md cursor-pointer transition-all ${form.paymentType === 'cash' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'}`}>
                                                <input type="radio" name="pay" checked={form.paymentType === 'cash'} onChange={() => setForm({...form, paymentType: 'cash'})} className="hidden" /> เงินสด
                                            </label>
                                            <label className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md cursor-pointer transition-all ${form.paymentType === 'credit' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'}`}>
                                                <input type="radio" name="pay" checked={form.paymentType === 'credit'} onChange={() => setForm({...form, paymentType: 'credit'})} className="hidden" /> เครดิต
                                            </label>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <p className="text-sm font-semibold text-indigo-900">ป้อนจำนวนเงินแบบ</p>
                                        <div className="flex gap-4 p-1 bg-white border border-indigo-50 rounded-lg shadow-sm text-base font-semibold">
                                            <label className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md cursor-pointer transition-all ${form.vatType === 'include' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'}`}>
                                                <input type="radio" name="vat" checked={form.vatType === 'include'} onChange={() => setForm({...form, vatType: 'include'})} className="hidden" /> รวม VAT
                                            </label>
                                            <label className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md cursor-pointer transition-all ${form.vatType === 'exclude' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-500 hover:bg-gray-50'}`}>
                                                <input type="radio" name="vat" checked={form.vatType === 'exclude'} onChange={() => setForm({...form, vatType: 'exclude'})} className="hidden" /> แยก VAT
                                            </label>
                                        </div>
                                    </div>

                                    <label className="flex items-center gap-3 cursor-pointer group">
                                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${form.discountItemBaht ? 'bg-orange-500 border-orange-500 text-white' : 'border-gray-300 bg-white group-hover:border-orange-400'}`}>
                                            {form.discountItemBaht && <span className="text-xs">✓</span>}
                                        </div>
                                        <input type="checkbox" checked={form.discountItemBaht} onChange={(e) => setForm({...form, discountItemBaht: e.target.checked})} className="hidden" /> 
                                        <span className="text-base font-semibold text-gray-700">ส่วนลด Items เป็นบาท</span>
                                    </label>

                                    <div className="pt-2 flex-1 flex flex-col">
                                        <p className="text-sm font-semibold text-indigo-900 mb-2">หมายเหตุ</p>
                                        <textarea 
                                            value={form.remark} 
                                            onChange={(e) => setForm({...form, remark: e.target.value})} 
                                            className="w-full flex-1 min-h-[120px] p-4 bg-white border border-indigo-100 rounded-xl text-base font-semibold outline-none focus:border-indigo-400 transition-all shadow-sm resize-none"
                                        ></textarea>
                                    </div>
                                    
                                    <div className="flex justify-end pt-4">
                                        <button onClick={() => { setSupplierSearch(''); setShowSupplierModal(true); }} className="flex items-center gap-2 px-6 py-2.5 bg-amber-100 text-amber-700 border border-amber-200 text-base font-semibold rounded-lg hover:bg-amber-200 transition-all shadow-sm active:scale-95">
                                            <TbFolder size={18} /> เจ้าหนี้
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm flex items-center justify-center min-h-[400px]">
                            <p className="text-gray-400 font-medium">ไม่มีข้อมูลรายการ (Mocked UI)</p>
                        </div>
                    </div>
                )}
            </div>


                {showInquiryModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                        <div className="relative w-full max-w-5xl bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                            {/* Modal Header */}
                            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white">
                                <h3 className="text-xl font-semibold text-gray-800">สอบถามใบรับรถเข้าสต็อก</h3>
                                <button onClick={() => setShowInquiryModal(false)} className="text-gray-400 hover:text-gray-600 transition-all">
                                    <TbX size={20} />
                                </button>
                            </div>

                            {/* Search Section */}
                            <div className="p-4 bg-white space-y-4">
                                <div className="flex flex-wrap items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <span className="text-base font-semibold text-gray-600">ค้นหาตาม</span>
                                        <select className="px-3 py-2 bg-white border border-gray-300 rounded text-base font-semibold outline-none focus:border-orange-500 min-w-[150px]">
                                            <option>เลขที่ใบรับ</option>
                                            <option>วันที่รับ</option>
                                            <option>ผู้จำหน่าย</option>
                                            <option>เลขตัวถัง</option>
                                        </select>
                                    </div>
                                    <div className="flex-1 relative">
                                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input 
                                            className="w-full pl-10 pr-4 py-2 bg-white border border-orange-300 rounded text-base font-semibold outline-none focus:ring-1 focus:ring-orange-500 transition-all" 
                                            placeholder="พิมพ์คำค้นหา..." 
                                        />
                                    </div>
                                    <button className="flex items-center gap-2 px-6 py-2 bg-orange-600 text-white rounded text-base font-semibold hover:bg-orange-700 transition-all shadow-sm">
                                        <TbSearch size={18} /> ค้นหา
                                    </button>
                                </div>

                                {/* Data Table */}
                                <div className="border border-gray-200 rounded-lg overflow-hidden min-h-[300px]">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-100 border-b border-gray-200 text-sm font-semibold text-gray-600">
                                            <tr>
                                                <th className="px-4 py-3 border-r border-gray-200">เลขที่ใบรับ</th>
                                                <th className="px-4 py-3 border-r border-gray-200">วันที่รับ</th>
                                                <th className="px-4 py-3 border-r border-gray-200">ผู้จำหน่าย</th>
                                                <th className="px-4 py-3 border-r border-gray-200">รหัสสินค้า</th>
                                                <th className="px-4 py-3 border-r border-gray-200 text-center">จำนวน</th>
                                                <th className="px-4 py-3 border-r border-gray-200 text-center">คลัง</th>
                                                <th className="px-4 py-3 border-r border-gray-200 text-center">เลขที่ P/O</th>
                                                <th className="px-4 py-3 border-r border-gray-200 text-center">พนักงานรับ</th>
                                                <th className="px-4 py-3 text-center">สถานะ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm font-semibold">
                                            {records.map((r, index) => (
                                                <tr key={index} className="hover:bg-orange-50/50 border-b border-gray-50 transition-colors cursor-pointer group" onDoubleClick={() => setShowInquiryModal(false)}>
                                                    <td className="px-4 py-3 font-semibold text-orange-600 border-r border-gray-50">{r.receiveNo || r.docNo}</td>
                                                    <td className="px-4 py-3 text-gray-600 border-r border-gray-50">{r.receiveDate}</td>
                                                    <td className="px-4 py-3 text-gray-800 border-r border-gray-50">{r.supplier || r.supplierName}</td>
                                                    <td className="px-4 py-3 text-gray-600 border-r border-gray-50">{r.productCode || '-'}</td>
                                                    <td className="px-4 py-3 text-center border-r border-gray-50 font-semibold">{r.qty}</td>
                                                    <td className="px-4 py-3 text-center border-r border-gray-50">
                                                        <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-sm border border-gray-200">
                                                            {r.warehouse || 'RT'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-center border-r border-gray-50 text-gray-600">{r.poNo || '-'}</td>
                                                    <td className="px-4 py-3 text-center border-r border-gray-50 text-gray-500">{r.employee || 'SP137'}</td>
                                                    <td className="px-4 py-3 text-center">
                                                        <span className={`px-2 py-0.5 rounded text-sm border ${r.status === 'เรียบร้อย' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                                            {r.status || 'รอดำเนินการ'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Footer Controls */}
                                <div className="flex justify-between items-center pt-2">
                                    <span className="text-sm font-semibold text-gray-500">{records.length} รายการ — ดับเบิลคลิกเพื่อเลือก</span>
                                    <div className="flex gap-3">
                                        <button 
                                            onClick={() => setShowInquiryModal(false)}
                                            className="px-6 py-2 text-base font-semibold text-gray-600 hover:text-gray-800 transition-all"
                                        >
                                            ยกเลิก
                                        </button>
                                        <button 
                                            disabled
                                            className="px-10 py-2 bg-orange-200 text-white rounded text-base font-semibold cursor-not-allowed shadow-sm transition-all"
                                        >
                                            ตกลง
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Supplier Search Modal */}
                {showSupplierModal && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
                        <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setShowSupplierModal(false)} />
                        <div className="relative w-full max-w-3xl bg-white rounded-xl shadow-2xl overflow-hidden">
                            {/* Modal Header */}
                            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 bg-orange-600">
                                <div className="flex items-center gap-3">
                                    <TbFolder size={22} className="text-white" />
                                    <h3 className="text-xl font-semibold text-white">ค้นหาเจ้าหนี้</h3>
                                </div>
                                <button onClick={() => setShowSupplierModal(false)} className="text-orange-200 hover:text-white transition-all">
                                    <TbX size={20} />
                                </button>
                            </div>

                            {/* Search Bar */}
                            <div className="px-5 py-4 bg-gray-50 border-b border-gray-100">
                                <div className="relative">
                                    <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                    <input
                                        autoFocus
                                        type="text"
                                        value={supplierSearch}
                                        onChange={(e) => setSupplierSearch(e.target.value)}
                                        placeholder="ค้นหารหัส, ชื่อบริษัท, เลขประจำตัวผู้เสียภาษี..."
                                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-base font-semibold outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition-all"
                                    />
                                </div>
                            </div>

                            {/* Supplier Table */}
                            <div className="overflow-auto max-h-[400px]">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-100 text-sm font-semibold text-gray-600 sticky top-0">
                                        <tr>
                                            <th className="px-4 py-3 border-r border-gray-200">รหัส</th>
                                            <th className="px-4 py-3 border-r border-gray-200">ชื่อบริษัท / สาขา</th>
                                            <th className="px-4 py-3 border-r border-gray-200 text-center">เครดิต (วัน)</th>
                                            <th className="px-4 py-3 border-r border-gray-200">เบอร์โทร</th>
                                            <th className="px-4 py-3">เลขประจำตัวผู้เสียภาษี</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 text-sm font-semibold">
                                        {filteredSuppliers.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-4 py-10 text-center text-gray-500">ไม่พบข้อมูลเจ้าหนี้</td>
                                            </tr>
                                        ) : filteredSuppliers.map((s) => (
                                            <tr
                                                key={s.code}
                                                className="hover:bg-orange-50 cursor-pointer transition-colors group"
                                                onDoubleClick={() => {
                                                    setForm(f => ({ ...f, supplierCode: s.code, supplierName: `${s.name} (${s.branch})` }));
                                                    setShowSupplierModal(false);
                                                }}
                                            >
                                                <td className="px-4 py-3 font-semibold text-orange-600 border-r border-gray-100 group-hover:underline">{s.code}</td>
                                                <td className="px-4 py-3 border-r border-gray-100">
                                                    <p className="text-gray-800 leading-none">{s.name}</p>
                                                    <p className="text-sm text-gray-500 mt-0.5">{s.branch}</p>
                                                </td>
                                                <td className="px-4 py-3 border-r border-gray-100 text-center">
                                                    <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded border border-blue-100">{s.credit} วัน</span>
                                                </td>
                                                <td className="px-4 py-3 border-r border-gray-100 text-gray-600">{s.tel}</td>
                                                <td className="px-4 py-3 text-gray-600 font-mono">{s.taxId}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Footer */}
                            <div className="flex justify-between items-center px-5 py-3 border-t border-gray-200 bg-gray-50">
                                <span className="text-sm font-semibold text-gray-500">{filteredSuppliers.length} รายการ — ดับเบิลคลิกเพื่อเลือก</span>
                                <button
                                    onClick={() => setShowSupplierModal(false)}
                                    className="px-6 py-2 text-base font-semibold text-gray-600 hover:text-gray-800 transition-all"
                                >
                                    ปิด
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
    );
};

export default PremiumsReceivePage;
