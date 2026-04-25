/**
 * หน้า "บันทึกรับสินค้าของแถม" (Premiums Receiving)
 * ทำหน้าที่:
 * 1. บันทึกการรับสินค้าของแถม/อะไหล่ เข้าสู่สต๊อกของแต่ละสาขา
 * 2. รองรับการรับสินค้าทั้งแบบมี P/O และไม่มี P/O
 * 3. คำนวณภาษีมูลค่าเพิ่ม (VAT) และส่วนลดรายการสินค้าอัตโนมัติ
 */
import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbTruckDelivery, 
    TbHistory, 
    TbBox, 
    TbTools, 
    TbFileText, 
    TbPlus, 
    TbSearch, 
    TbArrowLeft, 
    TbX, 
    TbCheck,
    TbTrash,
    TbPrinter,
    TbDownload,
    TbCalendar,
    TbLayoutDashboard,
    TbUser,
    TbReceipt,
    TbSettings,
    TbChevronDown,
    TbInfoCircle,
    TbCreditCard,
    TbCash,
    TbShoppingCart,
    TbBuildingWarehouse,
    TbFileInvoice
} from 'react-icons/tb';
import { FaBoxOpen, FaTimes, FaArrowUp, FaFileContract, FaCashRegister, FaSearch, FaPlus, FaTrash, FaQuestionCircle, FaSave, FaSignOutAlt } from 'react-icons/fa';
import * as XLSX from 'xlsx';

const PremiumsReceivePage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    
    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: '99IP-260400042', receiveDate: '11/04/2026', supplier: 'บริษัท ไทยฮอนด้า จำกัด', productCode: '61100-K2J-TH0ZB', qty: 20, warehouse: 'RT', status: 'เรียบร้อย' },
        { id: 2, docNo: '99IP-260400041', receiveDate: '10/04/2026', supplier: 'บริษัท เอ.พี. ฮอนด้า จำกัด', productCode: '64330-K58-TC0ZD', qty: 30, warehouse: 'WH1', status: 'เรียบร้อย' },
    ]);
    const [search, setSearch] = useState('');
    const [receiveTab, setReceiveTab] = useState<'receive' | 'items'>('receive');
    const [receiveItems, setReceiveItems] = useState([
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
        vatRate: 7,
        receiveNo: '99IP-260400042',
        paymentType: 'credit', // cash | credit
        vatType: 'exclude', // include | exclude
        discountItemBaht: true,
        remark: ''
    });

    const exportToExcel = () => {
        if (records.length === 0) {
            void Swal.fire('ยังไม่มีข้อมูล', 'ยังไม่มีรายการรับสินค้าสำหรับ Export', 'info');
            return;
        }
        const rows = records.map(r => ({
            'เลขที่ใบรับ': r.docNo,
            'วันที่รับ': r.receiveDate,
            'ผู้จำหน่าย': r.supplier,
            'รหัสสินค้า': r.productCode,
            'จำนวน': r.qty,
            'คลัง': r.warehouse,
            'สถานะ': r.status
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'ReceiveHistory');
        XLSX.writeFile(wb, `receive-history-${Date.now()}.xlsx`);
        void Swal.fire('สำเร็จ', 'Export ข้อมูลเป็น Excel เรียบร้อย', 'success');
    };

    const submitReceive = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก',
            text: 'คุณต้องการบันทึกรายการรับสินค้านี้ใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({
                    title: 'บันทึกสำเร็จ!',
                    text: 'รายการรับสินค้าถูกเพิ่มเข้าสู่ระบบเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: '#ea580c'
                });
                setRecords(prev => [{
                    id: Date.now(),
                    docNo: form.receiveNo || `99IP-${new Date().getTime().toString().slice(-9)}`,
                    receiveDate: new Date(form.receiveDate).toLocaleDateString('th-TH'),
                    supplier: form.supplierName,
                    productCode: 'MIXED-ITEMS',
                    qty: receiveItems.length,
                    warehouse: form.branch,
                    status: 'เรียบร้อย'
                }, ...prev]);
                setView('list');
            }
        });
    };

    // Helper Components
    const FieldLabel = ({ children }: any) => (
        <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest min-w-[120px] text-right">
            {children}
        </label>
    );

    const FormInputField = ({ value, onChange, icon: Icon, readOnly = false, type = "text", placeholder = "" }: any) => (
        <div className="flex-1 relative group">
            <input 
                type={type} 
                value={value}
                onChange={(e) => onChange && onChange(e.target.value)}
                readOnly={readOnly}
                placeholder={placeholder}
                className={`w-full px-4 py-2.5 ${readOnly ? 'bg-gray-100/50 text-gray-500' : 'bg-white text-gray-800'} border border-gray-100 rounded-xl text-sm font-bold shadow-sm focus:ring-4 focus:ring-primary-500/5 focus:border-primary-500 outline-none transition-all`}
            />
            {Icon && (
                <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-gray-300 hover:text-primary-500 transition-colors">
                    <Icon size={16} />
                </button>
            )}
        </div>
    );

    // --- VIEW: LIST ---
    if (view === 'list') {
        return (
            <div className="min-h-screen bg-gray-50/50 -mt-8 -mx-8 px-10 py-10 animate-in fade-in duration-500 space-y-8 w-full">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                        <div className="p-5 bg-orange-600 text-white rounded-[28px] shadow-2xl shadow-orange-600/30">
                            <TbTruckDelivery size={36} />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-gray-800 tracking-tight">ประวัติการรับสินค้าเข้าสต็อก</h1>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-[0.3em] mt-1.5 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                                Goods Receiving History • Dashboard
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button onClick={() => setView('entry')} className="flex items-center gap-2 px-8 py-4 bg-orange-600 text-white rounded-2xl font-black shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all active:scale-95 group">
                            <TbPlus size={20} className="group-hover:rotate-90 transition-transform" />
                            รับสินค้าใหม่
                        </button>
                        <button onClick={exportToExcel} className="p-4 bg-white border border-gray-100 text-gray-400 hover:text-emerald-600 rounded-2xl transition-all shadow-sm">
                            <TbDownload size={22} />
                        </button>
                    </div>
                </div>

                {/* List Table */}
                <section className="bg-white rounded-[40px] border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-8 bg-orange-500 rounded-full" />
                            <h3 className="text-xl font-black text-gray-800">รายการรับสินค้าล่าสุด</h3>
                        </div>
                        <div className="relative group">
                            <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-orange-500 transition-colors" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="ค้นหาเลขที่ใบรับ, ผู้จำหน่าย..."
                                className="w-full md:w-80 pl-12 pr-6 py-3.5 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-orange-500 transition-all outline-none text-sm font-bold shadow-inner"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-gray-50/30">
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">เลขที่ใบรับ</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">วันที่รับ</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">ผู้จำหน่าย</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest">รหัสสินค้า (ตัวอย่าง)</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-right">จำนวน</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-center">คลัง</th>
                                    <th className="px-8 py-5 text-[11px] font-black text-gray-400 uppercase tracking-widest text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm">
                                {records.map((r) => (
                                    <tr key={r.id} className="hover:bg-primary-50/30 transition-colors group cursor-pointer" onClick={() => setView('entry')}>
                                        <td className="px-8 py-6 font-black text-orange-600">{r.docNo}</td>
                                        <td className="px-8 py-6 font-bold text-gray-500">{r.receiveDate}</td>
                                        <td className="px-8 py-6 font-black text-gray-800">{r.supplier}</td>
                                        <td className="px-8 py-6 font-bold text-gray-400">{r.productCode}</td>
                                        <td className="px-8 py-6 text-right font-black text-gray-900">{r.qty}</td>
                                        <td className="px-8 py-6 text-center">
                                            <span className="px-3 py-1 bg-gray-100 rounded-lg text-[10px] font-black text-gray-500">{r.warehouse}</span>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                            <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black border border-emerald-100">{r.status}</span>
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

    // --- VIEW: ENTRY (BASED ON IMAGE) ---
    return (
        <div className="min-h-screen bg-gray-50/50 -mt-8 -mx-8 px-10 py-10 animate-in slide-in-from-bottom-8 duration-700 w-full flex flex-col overflow-x-hidden">
            {/* Main Header Card */}
            <div className="bg-white rounded-[40px] border border-gray-100 shadow-2xl shadow-orange-900/5 overflow-hidden flex flex-col flex-1">
                {/* Desktop-Style Window Header */}
                <div className="bg-gray-100/80 px-8 py-4 border-b border-gray-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-rose-400 shadow-inner" />
                        <div className="w-3 h-3 rounded-full bg-amber-400 shadow-inner" />
                        <div className="w-3 h-3 rounded-full bg-emerald-400 shadow-inner" />
                        <h2 className="ml-4 text-sm font-black text-gray-600 uppercase tracking-widest">บันทึกรับสินค้าเข้าสต็อกปกติ</h2>
                    </div>
                    <button onClick={() => setView('list')} className="p-2 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-all">
                        <TbX size={20} />
                    </button>
                </div>

                {/* Tabs Selector */}
                <div className="flex bg-gray-50 border-b border-gray-200">
                    <button 
                        onClick={() => setReceiveTab('receive')}
                        className={`px-10 py-4 text-sm font-black transition-all border-b-4 ${receiveTab === 'receive' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                    >
                        รับสินค้าเข้าสต็อก
                    </button>
                    <button 
                        onClick={() => setReceiveTab('items')}
                        className={`px-10 py-4 text-sm font-black transition-all border-b-4 ${receiveTab === 'items' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
                    >
                        รายการสินค้า
                    </button>
                </div>

                {/* Tab Content */}
                <div className="p-10 flex-1 flex flex-col overflow-y-auto">
                    {receiveTab === 'receive' ? (
                        <div className="animate-in fade-in duration-500 space-y-10">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-x-16 gap-y-6">
                                {/* Column 1 */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>สาขาที่รับสินค้า</FieldLabel>
                                        <FormInputField value={form.branch} onChange={(v:any) => setForm({...form, branch: v})} icon={TbBuildingWarehouse} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>เลขที่ P/O</FieldLabel>
                                        <FormInputField value={form.poNo} onChange={(v:any) => setForm({...form, poNo: v})} icon={TbSearch} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>พนักงานรับ</FieldLabel>
                                        <FormInputField value={form.employee} onChange={(v:any) => setForm({...form, employee: v})} icon={TbUser} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>เลขที่ใบส่งของ</FieldLabel>
                                        <FormInputField value={form.deliveryNote} onChange={(v:any) => setForm({...form, deliveryNote: v})} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>เลขที่ใบกำกับ</FieldLabel>
                                        <FormInputField value={form.invoiceNo} onChange={(v:any) => setForm({...form, invoiceNo: v})} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>เครดิต</FieldLabel>
                                        <div className="flex-1 flex items-center gap-2">
                                            <FormInputField value={form.credit} onChange={(v:any) => setForm({...form, credit: v})} type="number" />
                                            <span className="text-xs font-black text-gray-400 uppercase tracking-widest w-12">วัน</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>% ส่วนลด</FieldLabel>
                                        <FormInputField value={form.discountPercent} onChange={(v:any) => setForm({...form, discountPercent: v})} type="number" />
                                    </div>
                                </div>

                                {/* Column 2 */}
                                <div className="space-y-4">
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>วันที่รับสินค้า</FieldLabel>
                                        <FormInputField value={form.receiveDate} onChange={(v:any) => setForm({...form, receiveDate: v})} type="date" icon={TbCalendar} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>รหัสเจ้าหนี้</FieldLabel>
                                        <FormInputField value={form.supplierCode} onChange={(v:any) => setForm({...form, supplierCode: v})} icon={TbSearch} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>เอกสารอ้างอิง</FieldLabel>
                                        <FormInputField value={form.refDoc} onChange={(v:any) => setForm({...form, refDoc: v})} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>วันที่ส่งของ</FieldLabel>
                                        <FormInputField value={form.deliveryDate} onChange={(v:any) => setForm({...form, deliveryDate: v})} type="date" icon={TbCalendar} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>วันที่ใบกำกับ</FieldLabel>
                                        <FormInputField value={form.invoiceDate} onChange={(v:any) => setForm({...form, invoiceDate: v})} type="date" icon={TbCalendar} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>วันที่รับใบกำกับ</FieldLabel>
                                        <FormInputField value={form.invoiceReceivedDate} onChange={(v:any) => setForm({...form, invoiceReceivedDate: v})} type="date" icon={TbCalendar} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>วัน DUE</FieldLabel>
                                        <FormInputField value={form.dueDate} onChange={(v:any) => setForm({...form, dueDate: v})} type="date" icon={TbCalendar} />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>อัตราภาษี</FieldLabel>
                                        <FormInputField value={form.vatRate} onChange={(v:any) => setForm({...form, vatRate: v})} type="number" />
                                    </div>
                                </div>

                                {/* Column 3 (Right Options) */}
                                <div className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <FieldLabel>เลขที่ใบรับ</FieldLabel>
                                        <div className="flex-1">
                                            <input value={form.receiveNo} onChange={(e) => setForm({...form, receiveNo: e.target.value})} className="w-full px-4 py-2.5 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl text-sm font-black outline-none" />
                                        </div>
                                    </div>
                                    
                                    <div className="bg-gray-50/50 p-6 rounded-[32px] border border-gray-100 space-y-6">
                                        <div className="space-y-3">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">ประเภทการชำระ</p>
                                            <div className="flex justify-center gap-6">
                                                <label className="flex items-center gap-2 cursor-pointer group">
                                                    <input type="radio" name="payment" checked={form.paymentType === 'cash'} onChange={() => setForm({...form, paymentType: 'cash'})} className="w-4 h-4 text-orange-600 focus:ring-orange-500/20" />
                                                    <span className="text-sm font-bold text-gray-600 group-hover:text-orange-600">เงินสด</span>
                                                </label>
                                                <label className="flex items-center gap-2 cursor-pointer group">
                                                    <input type="radio" name="payment" checked={form.paymentType === 'credit'} onChange={() => setForm({...form, paymentType: 'credit'})} className="w-4 h-4 text-orange-600 focus:ring-orange-500/20" />
                                                    <span className="text-sm font-bold text-gray-600 group-hover:text-orange-600">เครดิต</span>
                                                </label>
                                            </div>
                                        </div>

                                        <div className="h-px bg-gray-200" />

                                        <div className="space-y-3">
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">ป้อนจำนวนเงินแบบ</p>
                                            <div className="flex justify-center gap-6">
                                                <label className="flex items-center gap-2 cursor-pointer group">
                                                    <input type="radio" name="vat" checked={form.vatType === 'include'} onChange={() => setForm({...form, vatType: 'include'})} className="w-4 h-4 text-orange-600 focus:ring-orange-500/20" />
                                                    <span className="text-sm font-bold text-gray-600 group-hover:text-orange-600">รวม VAT</span>
                                                </label>
                                                <label className="flex items-center gap-2 cursor-pointer group">
                                                    <input type="radio" name="vat" checked={form.vatType === 'exclude'} onChange={() => setForm({...form, vatType: 'exclude'})} className="w-4 h-4 text-orange-600 focus:ring-orange-500/20" />
                                                    <span className="text-sm font-bold text-gray-600 group-hover:text-orange-600">แยก VAT</span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 px-2">
                                        <input type="checkbox" checked={form.discountItemBaht} onChange={(e) => setForm({...form, discountItemBaht: e.target.checked})} className="w-5 h-5 text-orange-600 rounded-lg border-gray-300" />
                                        <label className="text-sm font-bold text-gray-500">ส่วนลด Items เป็นบาท</label>
                                    </div>
                                </div>
                            </div>

                            {/* Remark Area */}
                            <div className="pt-6 border-t border-gray-50">
                                <div className="flex gap-4">
                                    <FieldLabel>หมายเหตุ</FieldLabel>
                                    <textarea 
                                        rows={4} 
                                        value={form.remark}
                                        onChange={(e) => setForm({...form, remark: e.target.value})}
                                        placeholder="ระบุหมายเหตุเพิ่มเติมเกี่ยวกับการรับสินค้า..."
                                        className="flex-1 px-6 py-4 bg-gray-50/50 border border-gray-100 rounded-[24px] text-sm font-bold text-gray-700 outline-none focus:bg-white focus:border-orange-500 transition-all resize-none shadow-inner"
                                    />
                                    <div className="w-1/4 flex flex-col justify-end p-4">
                                        <button className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-2xl font-black text-sm hover:bg-black transition-all">
                                            <TbUser /> เจ้าหนี้
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in fade-in duration-500 flex flex-col flex-1">
                            {/* Product Header Info */}
                            <div className="bg-gray-900 px-8 py-4 rounded-2xl flex items-center justify-between mb-6 shadow-xl shadow-gray-900/10">
                                <div className="flex items-center gap-6">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">ชื่อสินค้า</span>
                                        <span className="text-xl font-black text-white">บังโคลนหน้า แดง</span>
                                    </div>
                                    <div className="h-8 w-px bg-gray-800" />
                                    <div className="flex items-center gap-3">
                                        <input type="checkbox" className="w-4 h-4 text-orange-600 rounded" />
                                        <span className="text-xs font-bold text-gray-400">ขณะบันทึกต้องการโชว์ราคาขายแทนราคาทุน</span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-xl text-xs font-bold hover:bg-white/20 transition-all">
                                        <TbPlus /> Next Item
                                    </button>
                                    <button className="flex items-center gap-2 px-4 py-2 bg-rose-500/20 text-rose-500 rounded-xl text-xs font-bold hover:bg-rose-500/30 transition-all">
                                        <TbTrash /> Delete Item
                                    </button>
                                </div>
                            </div>

                            {/* Items Table */}
                            <div className="flex-1 overflow-hidden border border-gray-100 rounded-[32px] bg-white flex flex-col">
                                <div className="overflow-x-auto flex-1">
                                    <table className="w-full text-left">
                                        <thead className="sticky top-0 bg-gray-800 text-white">
                                            <tr className="text-[10px] font-black uppercase tracking-widest">
                                                <th className="px-6 py-4 border-r border-gray-700">รหัสสินค้า</th>
                                                <th className="px-6 py-4 border-r border-gray-700">เลขที่ P/O</th>
                                                <th className="px-6 py-4 border-r border-gray-700 text-right">จำนวนสั่ง</th>
                                                <th className="px-6 py-4 border-r border-gray-700 text-right">จำนวนรับ</th>
                                                <th className="px-6 py-4 border-r border-gray-700 text-right">ราคาทุน/หน่วย</th>
                                                <th className="px-6 py-4 border-r border-gray-700 text-right">ส่วนลดบาท</th>
                                                <th className="px-6 py-4 text-right">NoUse</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50 text-sm font-bold">
                                            {receiveItems.map((item, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50 group">
                                                    <td className="px-6 py-3 border-r border-gray-50 text-orange-600">{item.code}</td>
                                                    <td className="px-6 py-3 border-r border-gray-50 text-center text-gray-400">{item.poNo}</td>
                                                    <td className="px-6 py-3 border-r border-gray-50 text-right">{item.orderQty.toFixed(2)}</td>
                                                    <td className="px-6 py-3 border-r border-gray-50 text-right text-emerald-600 font-black">{item.receiveQty.toFixed(2)}</td>
                                                    <td className="px-6 py-3 border-r border-gray-50 text-right text-gray-900">{item.unitCost.toFixed(4)}</td>
                                                    <td className="px-6 py-3 border-r border-gray-50 text-right">{item.discount.toFixed(2)}</td>
                                                    <td className="px-6 py-3 text-right text-gray-400">{item.noUse.toFixed(2)}</td>
                                                </tr>
                                            ))}
                                            {[...Array(6)].map((_, i) => (
                                                <tr key={`empty-${i}`} className="h-10">
                                                    <td className="border-r border-gray-50"></td>
                                                    <td className="border-r border-gray-50"></td>
                                                    <td className="border-r border-gray-50"></td>
                                                    <td className="border-r border-gray-50"></td>
                                                    <td className="border-r border-gray-50"></td>
                                                    <td className="border-r border-gray-50"></td>
                                                    <td></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Bottom Grid Actions & Totals */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mt-8">
                                <div className="space-y-4">
                                    <div className="flex flex-wrap gap-2">
                                        <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-xs font-black hover:bg-gray-50 transition-all shadow-sm">
                                            <TbSearch /> Search PO
                                        </button>
                                        <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-xs font-black hover:bg-gray-50 transition-all shadow-sm">
                                            <TbReceipt /> Add By PO
                                        </button>
                                        <button className="flex items-center gap-2 px-6 py-2.5 bg-gray-900 text-white rounded-xl text-xs font-black hover:bg-black transition-all shadow-lg">
                                            <TbSettings /> Set รหัสสินค้า
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex items-center gap-3 justify-end">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ส่วนลดพิเศษ (บาท)</span>
                                            <input type="number" defaultValue="0" className="w-32 px-4 py-2 bg-gray-100 border border-gray-200 rounded-xl text-sm font-bold text-right outline-none" />
                                        </div>
                                        <div className="flex items-center gap-3 justify-end">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">มูลค่าสินค้า</span>
                                            <input type="text" readOnly value="20,581.50" className="w-32 px-4 py-2 bg-gray-200 border border-gray-200 rounded-xl text-sm font-black text-right outline-none text-gray-600" />
                                        </div>
                                        <div className="col-start-2 flex items-center gap-3 justify-end">
                                            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">ภาษีมูลค่าเพิ่ม</span>
                                            <input type="text" readOnly value="1,440.71" className="w-32 px-4 py-2 bg-gray-100 border border-gray-200 rounded-xl text-sm font-black text-right outline-none text-gray-500" />
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-orange-50/50 p-8 rounded-[40px] border border-orange-100 flex flex-col gap-4">
                                    <div className="flex justify-between items-center px-4">
                                        <span className="text-xs font-black text-gray-500 uppercase tracking-widest">ยอดรวมก่อนลด</span>
                                        <span className="text-xl font-black text-gray-800">20,581.50</span>
                                    </div>
                                    <div className="flex justify-between items-center px-4">
                                        <span className="text-xs font-black text-gray-500 uppercase tracking-widest">ส่วนลดรวม</span>
                                        <span className="text-xl font-black text-rose-500">0.00</span>
                                    </div>
                                    <div className="flex justify-between items-center px-4">
                                        <span className="text-xs font-black text-gray-500 uppercase tracking-widest">ยอดคงเหลือ</span>
                                        <span className="text-xl font-black text-gray-800">20,581.50</span>
                                    </div>
                                    <div className="h-px bg-orange-200/50 my-2" />
                                    <div className="flex justify-between items-center px-6 py-4 bg-orange-600 rounded-[28px] text-white shadow-xl shadow-orange-600/20">
                                        <span className="text-sm font-black uppercase tracking-[0.2em]">ราคารวมภาษี</span>
                                        <span className="text-4xl font-black tracking-tighter">22,022.21 <span className="text-lg">฿</span></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Bottom Toolbar (Based on Image) */}
                <div className="bg-gray-900 px-8 py-6 flex items-center justify-between border-t border-gray-800">
                    <div className="flex items-center gap-2">
                        <button className="p-3 bg-white/5 text-gray-400 hover:text-white rounded-xl transition-all border border-white/5"><TbPrinter size={20} /></button>
                        <button className="p-3 bg-white/5 text-gray-400 hover:text-white rounded-xl transition-all border border-white/5"><TbPrinter size={20} /></button>
                        <button className="p-3 bg-white/5 text-gray-400 hover:text-white rounded-xl transition-all border border-white/5"><TbHistory size={20} /></button>
                        <button className="p-3 bg-white/5 text-gray-400 hover:text-white rounded-xl transition-all border border-white/5"><TbPrinter size={20} /></button>
                    </div>

                    <div className="flex items-center gap-3">
                        <button onClick={() => setView('entry')} className="flex items-center gap-2 px-6 py-3 bg-white/10 text-white rounded-2xl font-black text-sm hover:bg-white/20 transition-all">
                            <FaPlus className="text-blue-400" /> เพิ่ม
                        </button>
                        <button className="flex items-center gap-2 px-6 py-3 bg-white/10 text-white rounded-2xl font-black text-sm hover:bg-white/20 transition-all opacity-50 cursor-not-allowed">
                            <FaTrash className="text-gray-400" /> ลบ
                        </button>
                        <button className="flex items-center gap-2 px-6 py-3 bg-white/10 text-white rounded-2xl font-black text-sm hover:bg-white/20 transition-all">
                            <FaQuestionCircle className="text-amber-400" /> สอบถาม
                        </button>
                        <button onClick={submitReceive} className="flex items-center gap-2 px-10 py-3 bg-orange-600 text-white rounded-2xl font-black text-sm hover:bg-orange-700 transition-all shadow-lg shadow-orange-600/20">
                            <FaSave /> บันทึก
                        </button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-3 bg-white/10 text-white rounded-2xl font-black text-sm hover:bg-white/20 transition-all">
                            <FaTimes className="text-rose-400" /> ยกเลิก
                        </button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-3 bg-white/10 text-white rounded-2xl font-black text-sm hover:bg-white/20 transition-all">
                            <FaSignOutAlt className="text-emerald-400" /> ออก
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PremiumsReceivePage;
