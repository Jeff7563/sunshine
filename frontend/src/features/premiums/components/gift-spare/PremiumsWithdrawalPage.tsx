/**
 * หน้า "บันทึกใบเบิกสินค้าของแถม" (Premiums Withdrawal / Picking Slip)
 * ทำหน้าที่:
 * 1. บันทึกการเบิกสินค้าของแถม/อะไหล่ เพื่อจ่ายให้ลูกค้าตามสัญญางานขาย
 * 2. แสดงรายการใบเบิก (Picking Slips) ทั้งหมด
 * 3. จัดการรายการสินค้าที่เบิกและคำนวณยอดรวมอัตโนมัติ
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbClipboardList, 
    TbSearch, 
    TbPlus, 
    TbX,
    TbPrinter,
    TbDownload,
    TbHistory
} from 'react-icons/tb';
import { 
    FaPlus, 
    FaTrash, 
    FaQuestionCircle, 
    FaSave, 
    FaTimes, 
    FaSignOutAlt 
} from 'react-icons/fa';
import * as XLSX from 'xlsx';
const PremiumsWithdrawalPage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [tab, setTab] = useState<'info' | 'items'>('info');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    
    const [search, setSearch] = useState('');
    const [records] = useState<any[]>([
        { id: 1, docNo: '01PK-260400265', date: '22/04/2026', customer: 'นางสาว สินาภรณ์ วงค์เจริญ', total: 1845.00, status: 'เบิกแล้ว' },
        { id: 2, docNo: '01PK-260400264', date: '21/04/2026', customer: 'นาย มานะ ขยันเรียน', total: 1250.00, status: 'เบิกแล้ว' },
    ]);

    const [form] = useState({
        saleType: 'retail', // retail | wholesale
        saleTypeCode: '02',
        docNo: '01PK-260400265',
        date: '2026-04-22',
        branch: '01',
        salePerson: 'SP137',
        customerCode: '01ARS0010716',
        customerName: 'นางสาว สินาภรณ์ วงค์เจริญ',
        campaignCode: '',
        tankNo: '',
        fromHistory: false,
        discountRule: 'A',
        shippingLocation: '',
        vatType: 'exclude', // include | exclude
        discountItemBaht: false,
        remark: '',
        invoiceRef: '01CS-260400243',
        vatRate: 0.00,
        discountRate: 0.00,
        saleLevel: '2',
        autoInvoice: false
    });

    const [withdrawalItems] = useState([
        { code: '16700-KWW-641', orderQty: 1, receiveQty: 1, net: 1, bo: 'N', free: 'N', unitPrice: 2000, disc1: 10, disc2: 0, disc3: 0, total: 1800, name: 'ชุดปั๊มน้ำมันเชื้อเพลิง110รุ่นกลาง' },
        { code: '17572-KWB-600', orderQty: 1, receiveQty: 1, net: 1, bo: 'N', free: 'N', unitPrice: 50, disc1: 10, disc2: 0, disc3: 0, total: 45, name: 'โอริงปั๊มน้ำมัน' },
    ]);

    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่ใบเบิก': r.docNo,
            'วันที่': r.date,
            'ลูกค้า': r.customer,
            'ยอดรวม': r.total,
            'สถานะ': r.status
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'History');
        XLSX.writeFile(wb, `withdrawal-history.xlsx`);
    };

    const submitWithdrawal = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกใบเบิกสินค้าเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    // Helper for entry form inputs
    const FieldLabel = ({ children }: any) => (
        <label className="text-base font-semibold text-gray-600 min-w-[130px] text-right">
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
                className={`w-full px-3 py-2 border ${readOnly ? 'bg-gray-100' : 'bg-white'} border-gray-300 rounded focus:border-orange-500 focus:ring-1 focus:ring-orange-200 outline-none transition-all text-base font-semibold`}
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
                    <div className="flex justify-between items-center bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-orange-600 text-white rounded">
                                <TbClipboardList size={28} />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-800">บันทึกใบเบิกสินค้า (Picking Slip)</h1>
                                <p className="text-sm font-semibold text-gray-500 mt-1">จัดการรายการเบิกของแถมและอะไหล่ตามสัญญางานขาย</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => setView('entry')} className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded text-base font-semibold hover:bg-orange-700 transition-all shadow-sm">
                                <TbPlus size={18} /> เบิกสินค้าใหม่
                            </button>
                            <button onClick={exportToExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-600 rounded text-base font-semibold hover:bg-gray-50 transition-all shadow-sm">
                                <TbDownload size={18} /> Export
                            </button>
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                        <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="text-xl font-semibold text-gray-700">รายการใบเบิกล่าสุด</h3>
                            <div className="relative">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input 
                                    className="pl-10 pr-4 py-2 border border-gray-300 rounded text-base font-semibold focus:border-orange-500 outline-none w-64"
                                    placeholder="ค้นหาเลขที่ใบเบิก..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead className="text-sm font-semibold text-gray-600">
                                <tr className="bg-gray-100 border-b border-gray-200">
                                    <th className="px-6 py-3 border-r border-gray-200">เลขที่ใบเบิก</th>
                                    <th className="px-6 py-3 border-r border-gray-200">วันที่เบิก</th>
                                    <th className="px-6 py-3 border-r border-gray-200">ชื่อลูกค้า</th>
                                    <th className="px-6 py-3 border-r border-gray-200 text-right">ยอดรวม</th>
                                    <th className="px-6 py-3 text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 text-sm font-semibold">
                                {records.map(r => (
                                    <tr key={r.id} className="hover:bg-orange-50 transition-colors cursor-pointer" onClick={() => setView('entry')}>
                                        <td className="px-6 py-3 font-semibold text-orange-600">{r.docNo}</td>
                                        <td className="px-6 py-3 text-gray-600">{r.date}</td>
                                        <td className="px-6 py-3 text-gray-800">{r.customer}</td>
                                        <td className="px-6 py-3 text-right font-semibold">{r.total.toLocaleString()}</td>
                                        <td className="px-6 py-3 text-center"><span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm font-semibold">{r.status}</span></td>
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
        <div className="p-6 bg-gray-100 min-h-screen">
            <div className="max-w-full mx-auto bg-white border border-gray-300 rounded shadow-md overflow-hidden flex flex-col">
                {/* Header Section */}
                <div className="bg-gray-200 px-4 py-2 border-b border-gray-300 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <h2 className="text-xl font-bold text-gray-700">บันทึกใบเบิกสินค้า (Picking Slip)</h2>
                    </div>
                    <button onClick={() => setView('list')} className="text-gray-500 hover:text-red-600 transition-colors">
                        <TbX size={18} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex bg-gray-50 border-b border-gray-300">
                    <button 
                        onClick={() => setTab('info')}
                        className={`px-6 py-3 text-base font-semibold border-r border-gray-300 ${tab === 'info' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        เลขที่ใบเบิกสินค้า
                    </button>
                    <button 
                        onClick={() => setTab('items')}
                        className={`px-6 py-3 text-base font-semibold border-r border-gray-300 ${tab === 'items' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        รายการเบิกสินค้า
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 flex-1 overflow-y-auto min-h-[500px]">
                    {tab === 'info' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-4">
                            <div className="space-y-3">
                                <div className="border border-gray-200 p-3 rounded bg-gray-50 space-y-2">
                                    <p className="text-sm font-semibold text-gray-500">ประเภทการขาย</p>
                                    <div className="flex gap-4">
                                        <label className="flex items-center gap-1 text-base font-semibold"><input type="radio" name="saleType" checked={form.saleType === 'retail'} /> ขายปลีก</label>
                                        <label className="flex items-center gap-1 text-base font-semibold"><input type="radio" name="saleType" checked={form.saleType === 'wholesale'} /> ขายส่ง</label>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>ประเภทการขาย</FieldLabel>
                                    <FormInputField value={form.saleTypeCode} icon={TbSearch} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>สาขาที่เบิก</FieldLabel>
                                    <FormInputField value={form.branch} icon={TbSearch} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>พนักงานขาย</FieldLabel>
                                    <FormInputField value={form.salePerson} icon={TbSearch} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>รหัสลูกค้า</FieldLabel>
                                    <FormInputField value={form.customerCode} icon={TbSearch} />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>ชื่อลูกค้า</FieldLabel>
                                    <FormInputField value={form.customerName} readOnly />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เลขถังรถ</FieldLabel>
                                    <div className="flex-1 flex gap-2">
                                        <FormInputField value={form.tankNo} icon={TbSearch} />
                                        <label className="text-sm font-semibold flex items-center gap-1 whitespace-nowrap"><input type="checkbox" /> จากประวัติรถ</label>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-600"><input type="checkbox" checked={form.autoInvoice} /> ออกใบกำกับอัตโนมัติ</label>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>เลขที่ใบเบิก</FieldLabel>
                                    <input value={form.docNo} className="flex-1 px-3 py-2 border border-red-300 bg-red-50 text-red-600 rounded text-base font-semibold outline-none" readOnly />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>วันที่เบิก</FieldLabel>
                                    <FormInputField value={form.date} type="date" />
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>รหัสแคมเปญ</FieldLabel>
                                    <FormInputField value={form.campaignCode} icon={TbSearch} />
                                </div>
                                <div className="border border-gray-200 p-4 rounded bg-gray-50 space-y-3">
                                    <p className="text-sm font-semibold text-gray-500">เกณฑ์การให้ส่วนลด</p>
                                    <div className="grid grid-cols-2 gap-2 text-sm font-semibold">
                                        <label className="flex items-center gap-1"><input type="radio" name="discRule" checked={form.discountRule === 'A'} /> A).ยึดตามรหัสลูกค้า</label>
                                        <label className="flex items-center gap-1"><input type="radio" name="discRule" checked={form.discountRule === 'C'} /> C).ยึดตามกลุ่มลูกค้า</label>
                                        <label className="flex items-center gap-1"><input type="radio" name="discRule" checked={form.discountRule === 'B'} /> B).ยึดตามประเภทขาย</label>
                                        <label className="flex items-center gap-1"><input type="radio" name="discRule" checked={form.discountRule === 'D'} /> D).B+C+กลุ่มสินค้า</label>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FieldLabel>สถานที่ส่งลูกค้า</FieldLabel>
                                    <FormInputField value={form.shippingLocation} icon={TbSearch} />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="border border-gray-300 p-4 rounded bg-gray-50 space-y-4">
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="text-center">
                                            <p className="text-sm font-semibold text-gray-400">อัตราภาษี</p>
                                            <p className="text-base font-semibold">0.00 %</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-sm font-semibold text-gray-400">ส่วนลด</p>
                                            <p className="text-base font-semibold">0.00 %</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-sm font-semibold text-gray-400">ระดับการขาย</p>
                                            <p className="text-base font-semibold">2</p>
                                        </div>
                                    </div>
                                    <div className="border-t border-gray-200 pt-2 space-y-2">
                                        <p className="text-sm font-semibold text-gray-500 text-center">ต้องการป้อนจำนวนเงินแบบ</p>
                                        <div className="flex justify-center gap-4">
                                            <label className="flex items-center gap-1 text-base font-semibold"><input type="radio" name="vat" checked={form.vatType === 'include'} /> รวม VAT</label>
                                            <label className="flex items-center gap-1 text-base font-semibold"><input type="radio" name="vat" checked={form.vatType === 'exclude'} /> แยก VAT</label>
                                        </div>
                                    </div>
                                </div>
                                <div className="px-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-600"><input type="checkbox" checked={form.discountItemBaht} /> ส่วนลด Items เป็นบาท</label>
                                </div>
                                <div className="pt-2">
                                    <p className="text-sm font-semibold text-gray-500 mb-1">หมายเหตุ</p>
                                    <textarea className="text-base font-semibold w-full p-3 border border-gray-300 rounded h-24 outline-none focus:border-orange-500" placeholder="ระบุรายละเอียดเพิ่มเติม..."></textarea>
                                </div>
                                <div className="pt-2">
                                    <p className="text-sm font-semibold text-gray-500 mb-1">ใบส่งของ/ใบกำกับ</p>
                                    <p className="text-base font-semibold text-red-600">{form.invoiceRef}</p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4 h-full flex flex-col">
                            <div className="flex justify-between items-end bg-gray-50 p-4 border border-gray-300 rounded">
                                <div className="space-y-1">
                                    <p className="text-sm font-semibold text-gray-500">ชื่อสินค้า</p>
                                    <p className="text-lg font-bold text-gray-800">ชุดปั๊มน้ำมันเชื้อเพลิง110รุ่นกลาง</p>
                                </div>
                                <div className="flex gap-6">
                                    <label className="flex items-center gap-2 text-base font-semibold"><input type="checkbox" /> ขายราคาทุน</label>
                                    <div className="text-right">
                                        <p className="text-sm font-semibold text-gray-400">ยอดคงเหลือ</p>
                                        <p className="text-lg font-bold text-orange-600">150</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 border border-gray-300 rounded overflow-hidden flex flex-col">
                                <div className="overflow-x-auto flex-1">
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-gray-700 text-white text-sm font-semibold">
                                            <tr>
                                                <th className="px-3 py-2 border-r border-gray-600">รหัสสินค้า</th>
                                                <th className="px-3 py-2 border-r border-gray-600 text-right">ยอดสั่ง</th>
                                                <th className="px-3 py-2 border-r border-gray-600 text-right">ยอดรับ</th>
                                                <th className="px-3 py-2 border-r border-gray-600 text-center">Net</th>
                                                <th className="px-3 py-2 border-r border-gray-600 text-center">B/O</th>
                                                <th className="px-3 py-2 border-r border-gray-600 text-center">ฟรี</th>
                                                <th className="px-3 py-2 border-r border-gray-600 text-right">ราคา/หน่วย</th>
                                                <th className="px-3 py-2 border-r border-gray-600 text-right">ลด1</th>
                                                <th className="px-3 py-2 border-r border-gray-600 text-right">ลด2</th>
                                                <th className="px-3 py-2 border-r border-gray-600 text-right">ลด3</th>
                                                <th className="px-3 py-2 text-right">ราคาสุทธิ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm font-semibold divide-y divide-gray-200">
                                            {withdrawalItems.map((item, i) => (
                                                <tr key={i} className="odd:bg-white even:bg-gray-50">
                                                    <td className="px-3 py-2 border-r border-gray-200 font-semibold text-orange-600">{item.code}</td>
                                                    <td className="px-3 py-2 border-r border-gray-200 text-right">{item.orderQty}</td>
                                                    <td className="px-3 py-2 border-r border-gray-200 text-right">{item.receiveQty}</td>
                                                    <td className="px-3 py-2 border-r border-gray-200 text-center">{item.net}</td>
                                                    <td className="px-3 py-2 border-r border-gray-200 text-center text-red-600">{item.bo}</td>
                                                    <td className="px-3 py-2 border-r border-gray-200 text-center text-red-600">{item.free}</td>
                                                    <td className="px-3 py-2 border-r border-gray-200 text-right">{item.unitPrice.toLocaleString()}</td>
                                                    <td className="px-3 py-2 border-r border-gray-200 text-right">{item.disc1}</td>
                                                    <td className="px-3 py-2 border-r border-gray-200 text-right">{item.disc2}</td>
                                                    <td className="px-3 py-2 border-r border-gray-200 text-right">{item.disc3}</td>
                                                    <td className="px-3 py-2 text-right font-semibold">{item.total.toLocaleString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                                <div className="flex flex-wrap gap-2 content-start">
                                    <button className="px-4 py-2 border border-gray-300 rounded text-sm font-semibold hover:bg-gray-50 shadow-sm">เพิ่มรายการ</button>
                                    <button className="px-4 py-2 border border-gray-300 rounded text-sm font-semibold hover:bg-gray-50 shadow-sm">ลบรายการ</button>
                                    <button className="px-4 py-2 border border-gray-300 rounded text-sm font-semibold hover:bg-gray-50 shadow-sm">Add Back Order</button>
                                    <button className="px-4 py-2 border border-gray-300 rounded text-sm font-semibold hover:bg-gray-50 shadow-sm">จากแคมเปญ</button>
                                    <button className="px-4 py-2 border border-gray-300 rounded text-sm font-semibold hover:bg-gray-50 shadow-sm">ชุด Kit สินค้า</button>
                                </div>
                                <div className="space-y-1">
                                    <div className="flex justify-end items-center gap-4">
                                        <span className="text-sm font-semibold text-gray-500">ยอดรวมก่อนลด</span>
                                        <span className="text-base font-semibold">2,050.00</span>
                                    </div>
                                    <div className="flex justify-end items-center gap-4">
                                        <span className="text-sm font-semibold text-gray-500">ส่วนลดพิเศษ(บาท)</span>
                                        <div className="flex items-center gap-2">
                                            <input type="text" className="w-20 px-2 py-0.5 border border-gray-300 rounded text-right text-base font-semibold" value="0" readOnly />
                                            <label className="text-sm font-semibold flex items-center gap-1"><input type="checkbox" checked /> เป็นรายการแคมเปญ</label>
                                        </div>
                                    </div>
                                    <div className="flex justify-end items-center gap-4">
                                        <span className="text-sm font-semibold text-gray-500">ส่วนลดรวม</span>
                                        <span className="text-base font-semibold text-red-500">205.00</span>
                                    </div>
                                    <div className="flex justify-end items-center gap-4">
                                        <span className="text-sm font-semibold text-gray-500">คงเหลือ</span>
                                        <span className="text-base font-semibold">1,845.00</span>
                                    </div>
                                    <div className="flex justify-end items-center gap-4 border-t border-gray-200 pt-2">
                                        <span className="text-base font-semibold text-gray-700">ราคารวมภาษี</span>
                                        <span className="text-2xl font-bold text-orange-600 underline">1,845.00</span>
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
                        <button className="p-2 bg-gray-700 text-gray-300 rounded hover:text-white transition-all"><TbHistory size={20} /></button>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setView('entry')} className="flex items-center gap-2 px-6 py-2 bg-orange-600 text-white rounded text-base font-semibold hover:bg-orange-700 transition-all shadow-lg"><FaPlus size={14} /> เพิ่ม</button>
                        <button className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded text-base font-semibold opacity-50 cursor-not-allowed"><FaTrash size={14} /> ลบ</button>
                        <button onClick={() => setShowInquiryModal(true)} className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded text-base font-semibold hover:bg-gray-500"><FaQuestionCircle size={14} /> สอบถาม</button>
                        <button onClick={submitWithdrawal} className="flex items-center gap-2 px-8 py-2 bg-green-600 text-white rounded text-base font-semibold hover:bg-green-700"><FaSave size={14} /> บันทึก</button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded text-base font-semibold hover:bg-gray-500"><FaTimes size={14} /> ยกเลิก</button>
                        <button onClick={() => setView('list')} className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded text-base font-semibold hover:bg-gray-500"><FaSignOutAlt size={14} /> ออก</button>
                    </div>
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
                                        <thead className="bg-white border-b border-gray-200 text-sm font-semibold text-gray-400">
                                            <tr>
                                                <th className="px-4 py-3 border-r border-gray-100">เลขที่ใบรับ</th>
                                                <th className="px-4 py-3 border-r border-gray-100">วันที่รับ</th>
                                                <th className="px-4 py-3 border-r border-gray-100">ผู้จำหน่าย</th>
                                                <th className="px-4 py-3">เลขตัวถัง</th>
                                            </tr>
                                        </thead>
                                        <tbody className="text-sm font-semibold">
                                            <tr>
                                                <td colSpan={4} className="px-4 py-20 text-center">
                                                    <div className="flex flex-col items-center gap-2 text-gray-400">
                                                        <FaQuestionCircle size={40} className="opacity-20" />
                                                        <p className="text-sm font-semibold">กรุณาพิมพ์คำค้นหาแล้วกดปุ่ม "ค้นหา" เพื่อแสดงข้อมูล</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                {/* Footer Controls */}
                                <div className="flex justify-between items-center pt-2">
                                    <span className="text-sm font-semibold text-gray-400">0 รายการ — ดับเบิลคลิกเพื่อเลือก</span>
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
            </div>
        </div>
    );
};

export default PremiumsWithdrawalPage;
