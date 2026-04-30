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
    TbHistory, 
    TbPlus, 
    TbSearch, 
    TbX, 
    TbPrinter,
    TbDownload,
    TbFolder
} from 'react-icons/tb';
import { FaPlus, FaTrash, FaQuestionCircle, FaSave, FaSignOutAlt, FaTimes } from 'react-icons/fa';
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
    const [receiveItems] = useState([
        { code: '61100-K2J-TH0ZB', poNo: '-', orderQty: 20.00, receiveQty: 20.00, unitCost: 280.1500, discount: 0, noUse: 0.00, name: 'บังโคลนหน้า แดง' },
        { code: '64330-K58-TC0ZD', poNo: '-', orderQty: 30.00, receiveQty: 30.00, unitCost: 125.7500, discount: 0, noUse: 0.00, name: 'ฝาครอบข้างขวา' },
        { code: '81131-K0G-900ZB', poNo: '-', orderQty: 15.00, receiveQty: 15.00, unitCost: 450.5000, discount: 0, noUse: 0.00, name: 'กระจกมองหลัง' },
    ]);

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

    // Helper for entry form inputs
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
                                <h1 className="text-lg font-bold text-gray-800 tracking-normal">บันทึกรับสินค้าเข้าสต็อก</h1>
                                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mt-0.5">จัดการรายการรับสินค้าและอะไหล่จากผู้จำหน่าย</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <button 
                                onClick={() => setView('entry')} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-sm active:scale-95 tracking-wide"
                            >
                                <TbPlus size={18} /> รับสินค้าใหม่
                            </button>
                            <button 
                                onClick={exportToExcel} 
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-white border border-gray-300 text-gray-700 rounded font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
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
                                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-orange-100 focus:border-orange-500 outline-none transition-all"
                                    placeholder="ค้นหาเลขที่ใบรับ..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50 text-gray-500 text-[11px] font-bold uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-4 text-left font-bold">เลขที่ใบรับ</th>
                                    <th className="px-6 py-4 text-left font-bold">วันที่รับ</th>
                                    <th className="px-6 py-4 text-left font-bold">ผู้จำหน่าย</th>
                                    <th className="px-6 py-4 text-right font-bold">จำนวน</th>
                                    <th className="px-6 py-4 text-center font-bold">คลัง</th>
                                    <th className="px-6 py-4 text-center font-bold">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-sm">
                                {records.map(r => (
                                    <tr key={r.id} className="hover:bg-orange-50/30 transition-all cursor-pointer group" onClick={() => setView('entry')}>
                                        <td className="px-6 py-4 font-semibold text-orange-600 tracking-wide group-hover:underline">{r.docNo}</td>
                                        <td className="px-6 py-4 text-gray-500 font-medium tracking-wide">{r.receiveDate}</td>
                                        <td className="px-6 py-4 text-gray-700 font-semibold tracking-wide">{r.supplier}</td>
                                        <td className="px-6 py-4 text-right font-bold text-gray-900 tracking-wide">{r.qty}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="px-2.5 py-1 bg-gray-100 text-gray-500 rounded text-[10px] font-bold tracking-widest border border-gray-200">
                                                {r.warehouse}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-[11px] font-bold border border-green-100 tracking-widest">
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
    // helper row
    const FR = ({ label, required: req, children }: { label: string; required?: boolean; children: React.ReactNode }) => (
        <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-500">{label}{req && <span className="text-red-500 ml-0.5">*</span>}</label>
            {children}
        </div>
    );
    const inp = "w-full px-3 py-2 border border-gray-300 bg-white rounded-lg text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-200 transition-all";

    return (
        <div className="bg-gray-50 min-h-screen flex flex-col">
            {/* Tab Navigation */}
            <div className="bg-white border-b border-gray-200 px-6 flex items-center justify-between">
                <div className="flex">
                    <button onClick={() => setReceiveTab('receive')} className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold border-b-2 transition-all ${receiveTab === 'receive' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                        <TbTruckDelivery size={15} /> ข้อมูลบิลรับสินค้า
                    </button>
                    <button onClick={() => setReceiveTab('items')} className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold border-b-2 transition-all ${receiveTab === 'items' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                        <TbPlus size={15} /> รายการสินค้า
                    </button>
                </div>
                <button onClick={() => setView('list')} className="px-4 py-1.5 text-[11px] font-bold tracking-widest border border-orange-400 text-orange-500 rounded-full hover:bg-orange-50 transition-all uppercase">
                    New Transaction
                </button>
            </div>

            <div className="p-6 flex-1 space-y-5">
                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <h1 className="text-lg font-bold text-gray-800">ข้อมูลบิลรับสินค้า <span className="text-gray-400 font-normal text-base">(Receive Bill Info)</span></h1>
                    <button onClick={exportToExcel} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg font-bold text-sm hover:bg-emerald-700 transition-all shadow-sm">
                        <TbDownload size={16} /> Import Excel/CSV
                    </button>
                </div>

                {receiveTab === 'receive' ? (
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        {/* Section Header */}
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                <TbTruckDelivery size={22} className="text-orange-600" />
                            </div>
                            <div>
                                <h2 className="font-bold text-gray-800 text-sm">บันทึกข้อมูลเอกสารรับสินค้า</h2>
                                <p className="text-xs text-gray-400">กรอกข้อมูลหลักของใบสำหรับรับสินค้าและข้อมูลคู่ค้า</p>
                            </div>
                        </div>

                        {/* 3-Column Form */}
                        <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Col 1 */}
                            <div className="space-y-4">
                                <FR label="เลขที่ใบรับ" required>
                                    <input value={form.receiveNo} readOnly className="w-full px-3 py-2 border border-orange-200 bg-orange-50 rounded-lg text-orange-600 font-bold text-sm outline-none" />
                                </FR>
                                <FR label="วันที่รับ" required>
                                    <input type="date" value={form.receiveDate} onChange={e => setForm({...form, receiveDate: e.target.value})} className={inp} />
                                </FR>
                                <FR label="สาขาที่รับ" required>
                                    <div className="relative">
                                        <input value={form.branch} onChange={e => setForm({...form, branch: e.target.value})} className={`${inp} pr-8`} />
                                        <TbFolder className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                                    </div>
                                </FR>
                                <FR label="คลังสินค้า">
                                    <div className="relative">
                                        <input value={form.poNo} onChange={e => setForm({...form, poNo: e.target.value})} className={`${inp} pr-8`} />
                                        <TbFolder className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                                    </div>
                                </FR>
                                <FR label="ประเภทการชำระ">
                                    <div className="flex rounded-lg overflow-hidden border border-gray-300">
                                        <button onClick={() => setForm({...form, paymentType: 'cash'})} className={`flex-1 py-2 text-sm font-semibold transition-all ${form.paymentType === 'cash' ? 'bg-orange-500 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>เงินสด</button>
                                        <button onClick={() => setForm({...form, paymentType: 'credit'})} className={`flex-1 py-2 text-sm font-semibold border-l border-gray-300 transition-all ${form.paymentType === 'credit' ? 'bg-orange-500 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>เครดิต</button>
                                    </div>
                                </FR>
                                <FR label="ส่วนลด Items เป็นบาท">
                                    <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer pt-1">
                                        <input type="checkbox" checked={form.discountItemBaht} onChange={e => setForm({...form, discountItemBaht: e.target.checked})} />
                                        เปิดใช้งาน
                                    </label>
                                </FR>
                            </div>

                            {/* Col 2 */}
                            <div className="space-y-4">
                                <FR label="รหัสเจ้าหนี้">
                                    <div className="relative">
                                        <input value={form.supplierCode} onChange={e => setForm({...form, supplierCode: e.target.value})} className={`${inp} pr-8`} />
                                        <button type="button" onClick={() => { setSupplierSearch(''); setShowSupplierModal(true); }} className="absolute right-2 top-1/2 -translate-y-1/2 text-orange-400 hover:text-orange-600 transition-all">
                                            <TbFolder size={16} />
                                        </button>
                                    </div>
                                </FR>
                                <FR label="พนักงานรับ">
                                    <input value={form.employee} readOnly className="w-full px-3 py-2 border border-gray-200 bg-gray-50 rounded-lg text-sm outline-none text-gray-500" />
                                </FR>
                                <FR label="ประเภท VAT">
                                    <select value={form.vatType} onChange={e => setForm({...form, vatType: e.target.value})} className={inp}>
                                        <option value="include">รวม VAT</option>
                                        <option value="exclude">แยก VAT</option>
                                    </select>
                                </FR>
                                <FR label="เลขที่ใบส่งของ">
                                    <input value={form.deliveryNote} onChange={e => setForm({...form, deliveryNote: e.target.value})} className={inp} />
                                </FR>
                                <FR label="วันที่ส่งของ">
                                    <input type="date" value={form.deliveryDate} onChange={e => setForm({...form, deliveryDate: e.target.value})} className={inp} />
                                </FR>
                                <FR label="เอกสารอ้างอิง">
                                    <input value={form.refDoc} onChange={e => setForm({...form, refDoc: e.target.value})} className={inp} />
                                </FR>
                                <FR label="หมายเหตุ">
                                    <textarea value={form.remark} onChange={e => setForm({...form, remark: e.target.value})} placeholder="หมายเหตุรายละเอียดเพิ่มเติม..." className={`${inp} h-20 resize-none`} />
                                </FR>
                            </div>

                            {/* Col 3 - Invoice Card */}
                            <div className="border border-teal-200 rounded-xl overflow-hidden h-fit">
                                <div className="bg-teal-50 px-4 py-3 flex items-center gap-2 border-b border-teal-200">
                                    <div className="w-7 h-7 bg-teal-100 rounded-lg flex items-center justify-center">
                                        <TbPrinter size={15} className="text-teal-600" />
                                    </div>
                                    <h3 className="font-bold text-teal-700 text-sm">ข้อมูลใบกำกับภาษี</h3>
                                </div>
                                <div className="p-4 space-y-3 bg-white">
                                    <FR label="เลขที่ใบกำกับภาษี">
                                        <input value={form.invoiceNo} onChange={e => setForm({...form, invoiceNo: e.target.value})} className={inp} />
                                    </FR>
                                    <FR label="วันที่ใบกำกับภาษี">
                                        <input type="date" value={form.invoiceDate} onChange={e => setForm({...form, invoiceDate: e.target.value})} className={inp} />
                                    </FR>
                                    <FR label="ผู้ออกใบกำกับภาษี">
                                        <input value={form.supplierName} onChange={e => setForm({...form, supplierName: e.target.value})} className={inp} />
                                    </FR>
                                    <FR label="วันที่รับใบกำกับ">
                                        <input type="date" value={form.invoiceReceivedDate} onChange={e => setForm({...form, invoiceReceivedDate: e.target.value})} className={inp} />
                                    </FR>
                                    <FR label="วัน DUE">
                                        <input type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} className={inp} />
                                    </FR>
                                    <FR label="อัตราภาษี (%)">
                                        <input type="number" value={form.vatRate} onChange={e => setForm({...form, vatRate: parseFloat(e.target.value)})} className={inp} />
                                    </FR>
                                    <FR label="เครดิต (วัน)">
                                        <input type="number" value={form.credit} onChange={e => setForm({...form, credit: parseInt(e.target.value)})} className={inp} />
                                    </FR>
                                    <FR label="% ส่วนลด">
                                        <input type="number" value={form.discountPercent} onChange={e => setForm({...form, discountPercent: parseFloat(e.target.value)})} className={inp} />
                                    </FR>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
                            <div className="flex gap-2">
                                <button className="p-2 bg-white border border-gray-200 text-gray-500 rounded-lg hover:text-gray-700 transition-all"><TbPrinter size={18} /></button>
                                <button className="p-2 bg-white border border-gray-200 text-gray-500 rounded-lg hover:text-gray-700 transition-all"><TbHistory size={18} /></button>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setShowInquiryModal(true)} className="flex items-center gap-2 px-5 py-2 bg-white border border-gray-300 text-gray-600 rounded-lg font-semibold text-sm hover:bg-gray-50 transition-all">
                                    <FaQuestionCircle size={13} /> สอบถาม
                                </button>
                                <button onClick={submitReceive} className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-lg font-bold text-sm hover:bg-emerald-700 transition-all shadow-sm">
                                    <FaSave size={13} /> บันทึก
                                </button>
                                <button onClick={() => setView('list')} className="flex items-center gap-2 px-5 py-2 bg-white border border-gray-300 text-gray-600 rounded-lg font-semibold text-sm hover:bg-gray-50 transition-all">
                                    <FaTimes size={13} /> ยกเลิก
                                </button>
                                <button onClick={() => setView('list')} className="flex items-center gap-2 px-5 py-2 bg-white border border-gray-300 text-gray-600 rounded-lg font-semibold text-sm hover:bg-gray-50 transition-all">
                                    <FaSignOutAlt size={13} /> ออก
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* รายการสินค้า Tab */
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
                            <div>
                                <p className="text-xs font-bold text-gray-400 uppercase">ชื่อสินค้า</p>
                                <p className="text-base font-bold text-gray-800">บังโคลนหน้า แดง</p>
                            </div>
                            <label className="flex items-center gap-2 text-sm cursor-pointer text-gray-500">
                                <input type="checkbox" /> ขณะบันทึกต้องการโชว์ราคาขายแทนราคาทุน
                            </label>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-gray-700 text-white text-xs">
                                    <tr>
                                        <th className="px-4 py-3 border-r border-gray-600">รหัสสินค้า</th>
                                        <th className="px-4 py-3 border-r border-gray-600">เลขที่ P/O</th>
                                        <th className="px-4 py-3 border-r border-gray-600 text-right">จำนวนสั่ง</th>
                                        <th className="px-4 py-3 border-r border-gray-600 text-right">จำนวนรับ</th>
                                        <th className="px-4 py-3 border-r border-gray-600 text-right">ราคาทุน/หน่วย</th>
                                        <th className="px-4 py-3 border-r border-gray-600 text-right">ส่วนลดบาท</th>
                                        <th className="px-4 py-3 text-right">NoUse</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm divide-y divide-gray-200">
                                    {receiveItems.map((item, i) => (
                                        <tr key={i} className="odd:bg-white even:bg-gray-50">
                                            <td className="px-4 py-2 border-r border-gray-200 font-bold text-orange-600">{item.code}</td>
                                            <td className="px-4 py-2 border-r border-gray-200 text-center">{item.poNo}</td>
                                            <td className="px-4 py-2 border-r border-gray-200 text-right">{item.orderQty.toFixed(2)}</td>
                                            <td className="px-4 py-2 border-r border-gray-200 text-right text-orange-600 font-bold">{item.receiveQty.toFixed(2)}</td>
                                            <td className="px-4 py-2 border-r border-gray-200 text-right">{item.unitCost.toFixed(4)}</td>
                                            <td className="px-4 py-2 border-r border-gray-200 text-right">{item.discount.toFixed(2)}</td>
                                            <td className="px-4 py-2 text-right">{item.noUse.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 border-t border-gray-100">
                            <div className="flex flex-wrap gap-2">
                                <button className="px-4 py-2 border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">Next Item</button>
                                <button className="px-4 py-2 border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">Delete Item</button>
                                <button className="px-4 py-2 border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">Add By PO</button>
                                <button className="px-4 py-2 border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">Search PO</button>
                                <button className="px-4 py-2 border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">Set รหัสสินค้า</button>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-end items-center gap-4">
                                    <span className="text-xs font-bold text-gray-500 uppercase">ยอดรวมก่อนลด</span>
                                    <span className="text-lg font-bold">20,581.50</span>
                                </div>
                                <div className="flex justify-end items-center gap-4">
                                    <span className="text-xs font-bold text-gray-500 uppercase">ส่วนลดรวม</span>
                                    <span className="text-lg font-bold text-red-500">0.00</span>
                                </div>
                                <div className="flex justify-end items-center gap-4 border-t border-gray-200 pt-2">
                                    <span className="text-sm font-bold text-gray-700 uppercase">ราคารวมภาษี</span>
                                    <span className="text-2xl font-bold text-orange-600">22,022.21</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Modals */}
            {showInquiryModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                    <div className="relative w-full max-w-5xl bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white">
                            <h3 className="text-base font-bold text-gray-800 tracking-tight">สอบถามใบรับรถเข้าสต็อก</h3>
                            <button onClick={() => setShowInquiryModal(false)} className="text-gray-400 hover:text-gray-600 transition-all">
                                <TbX size={20} />
                            </button>
                        </div>

                    <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">บันทึกรับสินค้าเข้าสต็อกปกติ</h2>
                    </div>
                    <button onClick={() => setView('list')} className="text-gray-500 hover:text-red-600 transition-colors">
                        <TbX size={18} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex bg-gray-50 border-b border-gray-300">
                    <button 
                        onClick={() => setReceiveTab('receive')}
                        className={`px-6 py-3 text-sm font-bold border-r border-gray-300 ${receiveTab === 'receive' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        รับสินค้าเข้าสต็อก
                    </button>
                    <button 
                        onClick={() => setReceiveTab('items')}
                        className={`px-6 py-3 text-sm font-bold border-r border-gray-300 ${receiveTab === 'items' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        รายการสินค้า
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 flex-1 overflow-y-auto min-h-[500px]">
                    {receiveTab === 'receive' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-4">
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <FieldLabel>สาขาที่รับสินค้า</FieldLabel>
                                    <FormInputField value={form.branch} onChange={(v:any) => setForm({...form, branch: v})} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เลขที่ P/O</FieldLabel>
                                    <FormInputField value={form.poNo} onChange={(v:any) => setForm({...form, poNo: v})} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>พนักงานรับ</FieldLabel>
                                    <FormInputField value={form.employee} readOnly />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เลขที่ใบส่งของ</FieldLabel>
                                    <FormInputField value={form.deliveryNote} onChange={(v:any) => setForm({...form, deliveryNote: v})} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เลขที่ใบกำกับ</FieldLabel>
                                    <FormInputField value={form.invoiceNo} onChange={(v:any) => setForm({...form, invoiceNo: v})} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เครดิต</FieldLabel>
                                    <div className="flex-1 flex gap-2">
                                        <FormInputField value={form.credit} type="number" />
                                        <span className="text-sm pt-1">วัน</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>% ส่วนลด</FieldLabel>
                                    <FormInputField value={form.discountPercent} type="number" />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <FieldLabel>วันที่รับสินค้า</FieldLabel>
                                    <FormInputField value={form.receiveDate} type="date" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>รหัสเจ้าหนี้</FieldLabel>
                                    <div className="flex-1 relative">
                                        <input
                                            type="text"
                                            value={form.supplierCode}
                                            onChange={(e) => setForm({...form, supplierCode: e.target.value})}
                                            className="w-full px-3 pr-9 py-2 border bg-white border-gray-300 rounded focus:border-orange-500 focus:ring-1 focus:ring-orange-200 outline-none transition-all text-sm"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => { setSupplierSearch(''); setShowSupplierModal(true); }}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-orange-400 hover:text-orange-600 transition-all active:scale-90"
                                            title="ค้นหาเจ้าหนี้"
                                        >
                                            <TbFolder size={17} />
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เอกสารอ้างอิง</FieldLabel>
                                    <FormInputField value={form.refDoc} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>วันที่ส่งของ</FieldLabel>
                                    <FormInputField value={form.deliveryDate} type="date" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>วันที่ใบกำกับ</FieldLabel>
                                    <FormInputField value={form.invoiceDate} type="date" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>วันที่รับใบกำกับ</FieldLabel>
                                    <FormInputField value={form.invoiceReceivedDate} type="date" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>วัน DUE</FieldLabel>
                                    <FormInputField value={form.dueDate} type="date" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>อัตราภาษี</FieldLabel>
                                    <FormInputField value={form.vatRate} type="number" />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เลขที่ใบรับ</FieldLabel>
                                    <input value={form.receiveNo} className="flex-1 px-3 py-2 border border-red-300 bg-red-50 text-red-600 rounded text-sm font-bold outline-none" readOnly />
                                </div>
                                <div className="border border-gray-300 p-4 rounded bg-gray-50 space-y-4">
                                    <div className="space-y-2">
                                        <p className="text-xs font-bold text-gray-500 uppercase text-center">ประเภทการชำระ</p>
                                        <div className="flex justify-center gap-4">
                                            <label className="flex items-center gap-1 text-sm cursor-pointer"><input type="radio" name="pay" checked={form.paymentType === 'cash'} onChange={() => setForm({...form, paymentType: 'cash'})} /> เงินสด</label>
                                            <label className="flex items-center gap-1 text-sm cursor-pointer"><input type="radio" name="pay" checked={form.paymentType === 'credit'} onChange={() => setForm({...form, paymentType: 'credit'})} /> เครดิต</label>
                                        </div>
                                    </div>
                                    <div className="border-t border-gray-200 pt-2 space-y-2">
                                        <p className="text-xs font-bold text-gray-500 uppercase text-center">ป้อนจำนวนเงินแบบ</p>
                                        <div className="flex justify-center gap-4">
                                            <label className="flex items-center gap-1 text-sm cursor-pointer"><input type="radio" name="vat" checked={form.vatType === 'include'} onChange={() => setForm({...form, vatType: 'include'})} /> รวม VAT</label>
                                            <label className="flex items-center gap-1 text-sm cursor-pointer"><input type="radio" name="vat" checked={form.vatType === 'exclude'} onChange={() => setForm({...form, vatType: 'exclude'})} /> แยก VAT</label>
                                        </div>
                                    </div>
                                </div>
                                <div className="px-2">
                                    <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer"><input type="checkbox" checked={form.discountItemBaht} onChange={(e) => setForm({...form, discountItemBaht: e.target.checked})} /> ส่วนลด Items เป็นบาท</label>
                                </div>
                                <div className="pt-2">
                                    <p className="text-xs font-bold text-gray-500 mb-1">หมายเหตุ</p>
                                    <textarea className="w-full p-3 border border-gray-300 rounded text-sm h-32 outline-none focus:border-orange-500" placeholder="ระบุรายละเอียดเพิ่มเติม..." value={form.remark} onChange={(e) => setForm({...form, remark: e.target.value})}></textarea>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4 h-full flex flex-col">
                            <div className="flex justify-between items-end bg-gray-50 p-4 border border-gray-300 rounded">
                                <div className="space-y-1">
                                    <p className="text-xs font-bold text-gray-500 uppercase">ชื่อสินค้า</p>
                                    <p className="text-lg font-bold text-gray-800">บังโคลนหน้า แดง</p>
                                </div>
                                <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" /> ขณะบันทึกต้องการโชว์ราคาขายแทนราคาทุน</label>
                            </div>

                            <div className="flex-1 border border-gray-300 rounded overflow-hidden flex flex-col">
                                <div className="overflow-x-auto flex-1">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-gray-700 text-white text-xs">
                                            <tr>
                                                <th className="px-4 py-2 border-r border-gray-600">รหัสสินค้า</th>
                                                <th className="px-4 py-2 border-r border-gray-600">เลขที่ P/O</th>
                                                <th className="px-4 py-2 border-r border-gray-600 text-right">จำนวนสั่ง</th>
                                                <th className="px-4 py-2 border-r border-gray-600 text-right">จำนวนรับ</th>
                                                <th className="px-4 py-2 border-r border-gray-600 text-right">ราคาทุน/หน่วย</th>
                                                <th className="px-4 py-2 border-r border-gray-600 text-right">ส่วนลดบาท</th>
                                                <th className="px-4 py-2 text-right">NoUse</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm divide-y divide-gray-200">
                                            {receiveItems.map((item, i) => (
                                                <tr key={i} className="odd:bg-white even:bg-gray-50">
                                                    <td className="px-4 py-2 border-r border-gray-200 font-bold text-orange-600">{item.code}</td>
                                                    <td className="px-4 py-2 border-r border-gray-200 text-center">{item.poNo}</td>
                                                    <td className="px-4 py-2 border-r border-gray-200 text-right">{item.orderQty.toFixed(2)}</td>
                                                    <td className="px-4 py-2 border-r border-gray-200 text-right text-orange-600 font-bold">{item.receiveQty.toFixed(2)}</td>
                                                    <td className="px-4 py-2 border-r border-gray-200 text-right">{item.unitCost.toFixed(4)}</td>
                                                    <td className="px-4 py-2 border-r border-gray-200 text-right">{item.discount.toFixed(2)}</td>
                                                    <td className="px-4 py-2 text-right">{item.noUse.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                                <div className="flex flex-wrap gap-2 content-start">
                                    <button className="px-4 py-2 border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">Next Item</button>
                                    <button className="px-4 py-2 border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">Delete Item</button>
                                    <button className="px-4 py-2 border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">Add By PO</button>
                                    <button className="px-4 py-2 border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">Search PO</button>
                                    <button className="px-4 py-2 border border-gray-300 rounded text-xs font-bold hover:bg-gray-50">Set รหัสสินค้า</button>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-end items-center gap-4">
                                        <span className="text-xs font-bold text-gray-500 uppercase">ยอดรวมก่อนลด</span>
                                        <span className="text-lg font-bold">20,581.50</span>
                                    </div>
                                    <div className="flex justify-end items-center gap-4">
                                        <span className="text-xs font-bold text-gray-500 uppercase">ส่วนลดรวม</span>
                                        <span className="text-lg font-bold text-red-500">0.00</span>
                                    </div>
                                    <div className="flex justify-end items-center gap-4 border-t border-gray-200 pt-2">
                                        <span className="text-sm font-bold text-gray-700 uppercase">ราคารวมภาษี</span>
                                        <span className="text-2xl font-bold text-orange-600">22,022.21</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Buttons */}
                <div className="bg-gray-800 p-4 flex justify-between items-center">
                    <div className="flex gap-2">
                        <button className="p-2 bg-gray-700 text-gray-300 rounded hover:text-white transition-all"><TbPrinter size={20} /></button>
                        <button className="p-2 bg-gray-700 text-gray-300 rounded hover:text-white transition-all"><TbPrinter size={20} /></button>
                        <button className="p-2 bg-gray-700 text-gray-300 rounded hover:text-white transition-all"><TbHistory size={20} /></button>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setView('entry')} className="flex items-center gap-2 px-6 py-2 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-lg"><FaPlus size={14} /> เพิ่ม</button>
                        <button className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded font-bold opacity-50 cursor-not-allowed"><FaTrash size={14} /> ลบ</button>
                        <button onClick={() => setShowInquiryModal(true)} className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded font-bold hover:bg-gray-500"><FaQuestionCircle size={14} /> สอบถาม</button>
                        <button onClick={submitReceive} className="flex items-center gap-2 px-8 py-2 bg-green-600 text-white rounded font-bold hover:bg-green-700"><FaSave size={14} /> บันทึก</button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded font-bold hover:bg-gray-500"><FaTimes size={14} /> ยกเลิก</button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded font-bold hover:bg-gray-500"><FaSignOutAlt size={14} /> ออก</button>
                    </div>
                </div>

                {showInquiryModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setShowInquiryModal(false)} />
                        <div className="relative w-full max-w-5xl bg-white rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                            {/* Modal Header */}
                            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white">
                                <h3 className="text-base font-bold text-gray-800 tracking-tight">สอบถามใบรับรถเข้าสต็อก</h3>
                                <button onClick={() => setShowInquiryModal(false)} className="text-gray-400 hover:text-gray-600 transition-all">
                                    <TbX size={20} />
                                </button>
                            </div>

                            {/* Search Section */}
                            <div className="p-4 bg-white space-y-4">
                                <div className="flex flex-wrap items-center gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-bold text-gray-600">ค้นหาตาม</span>
                                        <select className="px-3 py-2 bg-white border border-gray-300 rounded text-sm outline-none focus:border-orange-500 min-w-[150px]">
                                            <option>เลขที่ใบรับ</option>
                                            <option>วันที่รับ</option>
                                            <option>ผู้จำหน่าย</option>
                                            <option>เลขตัวถัง</option>
                                        </select>
                                    </div>
                                    <div className="flex-1 relative">
                                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input 
                                            className="w-full pl-10 pr-4 py-2 bg-white border border-orange-300 rounded text-sm outline-none focus:ring-1 focus:ring-orange-500 transition-all" 
                                            placeholder="พิมพ์คำค้นหา..." 
                                        />
                                    </div>
                                    <button className="flex items-center gap-2 px-6 py-2 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-sm">
                                        <TbSearch size={18} /> ค้นหา
                                    </button>
                                </div>

                                {/* Data Table */}
                                <div className="border border-gray-200 rounded-lg overflow-hidden min-h-[300px]">
                                    <table className="w-full text-left">
                                        <thead className="bg-gray-100 border-b border-gray-200 text-[10px] font-bold text-gray-500 uppercase tracking-wider">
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
                                        <tbody>
                                            {records.map((r, index) => (
                                                <tr key={index} className="hover:bg-orange-50/50 border-b border-gray-50 transition-colors cursor-pointer group" onDoubleClick={() => setShowInquiryModal(false)}>
                                                    <td className="px-4 py-3 font-bold text-orange-600 border-r border-gray-50">{r.receiveNo || r.docNo}</td>
                                                    <td className="px-4 py-3 text-gray-600 border-r border-gray-50">{r.receiveDate}</td>
                                                    <td className="px-4 py-3 text-gray-600 border-r border-gray-50 font-bold">{r.supplier || r.supplierName}</td>
                                                    <td className="px-4 py-3 text-gray-500 border-r border-gray-50">{r.productCode || '-'}</td>
                                                    <td className="px-4 py-3 text-center border-r border-gray-50 font-black">{r.qty}</td>
                                                    <td className="px-4 py-3 text-center border-r border-gray-50">
                                                        <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-[10px] font-bold border border-gray-200">
                                                            {r.warehouse || 'RT'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-center border-r border-gray-50 font-bold text-gray-500">{r.poNo || '-'}</td>
                                                    <td className="px-4 py-3 text-center border-r border-gray-50 text-[10px] font-black text-gray-400">{r.employee || 'SP137'}</td>
                                                    <td className="px-4 py-3 text-center">
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${r.status === 'เรียบร้อย' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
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
                                    <span className="text-[11px] font-bold text-gray-400">{records.length} รายการ — ดับเบิลคลิกเพื่อเลือก</span>
                                    <div className="flex gap-3">
                                        <button 
                                            onClick={() => setShowInquiryModal(false)}
                                            className="px-6 py-2 text-sm font-bold text-gray-600 hover:text-gray-800 transition-all"
                                        >
                                            ยกเลิก
                                        </button>
                                        <button 
                                            disabled
                                            className="px-10 py-2 bg-orange-200 text-white rounded font-bold cursor-not-allowed shadow-sm transition-all"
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
                                    <h3 className="text-base font-bold text-white tracking-tight">ค้นหาเจ้าหนี้</h3>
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
                                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition-all"
                                    />
                                </div>
                            </div>

                            {/* Supplier Table */}
                            <div className="overflow-auto max-h-[400px]">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-100 text-[11px] font-bold text-gray-500 uppercase tracking-wider sticky top-0">
                                        <tr>
                                            <th className="px-4 py-3 border-r border-gray-200">รหัส</th>
                                            <th className="px-4 py-3 border-r border-gray-200">ชื่อบริษัท / สาขา</th>
                                            <th className="px-4 py-3 border-r border-gray-200 text-center">เครดิต (วัน)</th>
                                            <th className="px-4 py-3 border-r border-gray-200">เบอร์โทร</th>
                                            <th className="px-4 py-3">เลขประจำตัวผู้เสียภาษี</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {filteredSuppliers.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-4 py-10 text-center text-gray-400 text-sm">ไม่พบข้อมูลเจ้าหนี้</td>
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
                                                <td className="px-4 py-3 font-bold text-orange-600 border-r border-gray-100 group-hover:underline">{s.code}</td>
                                                <td className="px-4 py-3 border-r border-gray-100">
                                                    <p className="font-semibold text-gray-800 leading-none">{s.name}</p>
                                                    <p className="text-[11px] text-gray-400 mt-0.5">{s.branch}</p>
                                                </td>
                                                <td className="px-4 py-3 border-r border-gray-100 text-center">
                                                    <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[11px] font-bold rounded border border-blue-100">{s.credit} วัน</span>
                                                </td>
                                                <td className="px-4 py-3 border-r border-gray-100 text-gray-500">{s.tel}</td>
                                                <td className="px-4 py-3 text-gray-500 font-mono text-xs">{s.taxId}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Footer */}
                            <div className="flex justify-between items-center px-5 py-3 border-t border-gray-200 bg-gray-50">
                                <span className="text-[11px] font-bold text-gray-400">{filteredSuppliers.length} รายการ — ดับเบิลคลิกเพื่อเลือก</span>
                                <button
                                    onClick={() => setShowSupplierModal(false)}
                                    className="px-6 py-2 text-sm font-bold text-gray-600 hover:text-gray-800 transition-all"
                                >
                                    ปิด
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PremiumsReceivePage;
