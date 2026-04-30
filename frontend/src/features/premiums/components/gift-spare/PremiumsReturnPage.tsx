/**
 * หน้า "บันทึกคืนสินค้า / เปลี่ยนสินค้า" (Premiums Return & Exchange)
 * ทำหน้าที่:
 * 1. บันทึกการคืนสินค้าจากลูกค้า หรือการคืนสินค้ากลับเข้าสต๊อกกลาง
 * 2. จัดการการเปลี่ยนรายการสินค้า (Exchange) ในกรณีที่สินค้าเดิมชำรุดหรือต้องการเปลี่ยนแบบ
 * 3. ติดตามสถานะการคืนเงินหรือการหักลบยอดตามประเภทการคืน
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
    TbUser,
    TbBox,
    TbX
} from 'react-icons/tb';
import { FaPlus, FaTrash, FaQuestionCircle, FaSave, FaSignOutAlt, FaTimes } from 'react-icons/fa';
import * as XLSX from 'xlsx';

const PremiumsReturnPage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [tab, setTab] = useState<'info' | 'items'>('info');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [entryType, setEntryType] = useState<'customer-return' | 'stock-return'>('customer-return');
    
    const [search, setSearch] = useState('');
    const [records] = useState<any[]>([
        { id: 1, docNo: 'RTN-26040001', date: '24/04/2026', itemCode: '61100-K2J-TH0ZB', itemName: 'บังโคลนหน้า แดง', invoiceNo: 'INV-00123', returnQty: 1, amount: 280.15, status: 'รับคืนแล้ว' },
        { id: 2, docNo: 'RTN-26040002', date: '23/04/2026', itemCode: '64330-K58-TC0ZD', itemName: 'ฝาครอบข้างขวา', invoiceNo: 'INV-00124', returnQty: 2, amount: 251.50, status: 'รับคืนแล้ว' },
    ]);

    const [form, setForm] = useState({
        docNo: 'RTN-26040003',
        date: '2026-04-25',
        customerName: '',
        invoiceRef: '',
        reason: '',
        warehouse: 'RT',
        returnType: 'normal', // normal | damaged
    });

    const exportToExcel = () => {
        const rows = records.map(r => ({
            'เลขที่ใบรับคืน': r.docNo,
            'วันที่': r.date,
            'รหัสสินค้า': r.itemCode,
            'ชื่อสินค้า': r.itemName,
            'จำนวน': r.returnQty,
            'มูลค่า': r.amount,
            'สถานะ': r.status
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'Returns');
        XLSX.writeFile(wb, `return-history.xlsx`);
    };

    const submitRecord = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกข้อมูล',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก'
        }).then((res) => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกรายการคืนสินค้าเรียบร้อยแล้ว', 'success');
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
                    <div className="flex justify-between items-center bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-orange-600 text-white rounded">
                                <TbArrowBackUp size={28} />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-800">บันทึกรับคืนสินค้า / เปลี่ยนสินค้า</h1>
                                <p className="text-xs text-gray-500">จัดการรายการรับคืนสินค้าจากลูกค้าหรือส่งคืนสต็อกกลาง</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => { setView('entry'); setEntryType('customer-return'); }} className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-sm">
                                <TbPlus size={18} /> รับคืนสินค้า
                            </button>
                            <button onClick={exportToExcel} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-600 rounded font-bold hover:bg-gray-50 transition-all shadow-sm">
                                <TbDownload size={18} /> Export
                            </button>
                        </div>
                    </div>

                    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
                        <div className="p-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="font-bold text-gray-700">รายการล่าสุด</h3>
                            <div className="relative">
                                <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input 
                                    className="pl-10 pr-4 py-2 border border-gray-300 rounded text-sm focus:border-orange-500 outline-none w-64"
                                    placeholder="ค้นหาเลขที่ใบรับคืน..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-100 text-gray-600 text-xs font-bold uppercase border-b border-gray-200">
                                    <th className="px-6 py-3 border-r border-gray-200">เลขที่ใบรับคืน</th>
                                    <th className="px-6 py-3 border-r border-gray-200">รายการสินค้า</th>
                                    <th className="px-6 py-3 border-r border-gray-200">เลขที่ Invoice</th>
                                    <th className="px-6 py-3 border-r border-gray-200 text-right">จน.ส่งคืน</th>
                                    <th className="px-6 py-3 border-r border-gray-200 text-right">รวมราคา</th>
                                    <th className="px-6 py-3 text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 text-sm">
                                {records.map(r => (
                                    <tr key={r.id} className="hover:bg-orange-50 transition-colors cursor-pointer" onClick={() => setView('entry')}>
                                        <td className="px-6 py-3 font-bold text-orange-600">
                                            <div>{r.docNo}</div>
                                            <div className="text-[10px] text-gray-400">{r.date}</div>
                                        </td>
                                        <td className="px-6 py-3">
                                            <div className="font-bold text-gray-800">{r.itemCode}</div>
                                            <div className="text-xs text-gray-500">{r.itemName}</div>
                                        </td>
                                        <td className="px-6 py-3 font-bold text-blue-600">{r.invoiceNo}</td>
                                        <td className="px-6 py-3 text-right font-bold">{r.returnQty}</td>
                                        <td className="px-6 py-3 text-right font-bold">{r.amount.toLocaleString()}</td>
                                        <td className="px-6 py-3 text-center"><span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-bold">{r.status}</span></td>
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
                    <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                        {entryType === 'customer-return' ? 'บันทึกรับคืนสินค้าจากลูกค้า' : 'บันทึกส่งของคืน / เปลี่ยนสินค้า'}
                    </h2>
                    <button onClick={() => setView('list')} className="text-gray-500 hover:text-red-600 transition-colors">
                        <TbX size={18} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex bg-gray-50 border-b border-gray-300">
                    <button 
                        onClick={() => setTab('info')}
                        className={`px-6 py-3 text-sm font-bold border-r border-gray-300 ${tab === 'info' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        ข้อมูลการรับคืน
                    </button>
                    <button 
                        onClick={() => setTab('items')}
                        className={`px-6 py-3 text-sm font-bold border-r border-gray-300 ${tab === 'items' ? 'bg-white text-orange-600 border-b-2 border-b-orange-600' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                        รายการสินค้าคืน
                    </button>
                </div>

                {/* Body */}
                <div className="p-8 flex-1 overflow-y-auto min-h-[500px]">
                    {tab === 'info' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6">
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <FieldLabel>เลขที่ใบรับคืน</FieldLabel>
                                    <FormInputField value={form.docNo} readOnly />
                                </div>
                                <div className="flex items-center gap-4">
                                    <FieldLabel>วันที่รับคืน</FieldLabel>
                                    <FormInputField value={form.date} type="date" icon={TbCalendar} />
                                </div>
                                <div className="flex items-center gap-4">
                                    <FieldLabel>ชื่อลูกค้า</FieldLabel>
                                    <FormInputField value={form.customerName} onChange={(v:any) => setForm({...form, customerName: v})} icon={TbUser} />
                                </div>
                                <div className="flex items-center gap-4">
                                    <FieldLabel>อ้างอิงเลขที่บิล</FieldLabel>
                                    <FormInputField value={form.invoiceRef} onChange={(v:any) => setForm({...form, invoiceRef: v})} icon={TbSearch} />
                                </div>
                                <div className="flex items-center gap-4">
                                    <FieldLabel>คลังที่รับคืน</FieldLabel>
                                    <FormInputField value={form.warehouse} onChange={(v:any) => setForm({...form, warehouse: v})} />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="border border-gray-300 p-6 rounded bg-gray-50 space-y-4">
                                    <div className="space-y-2">
                                        <p className="text-xs font-bold text-gray-500 uppercase text-center">ประเภทการรับคืน</p>
                                        <div className="flex justify-center gap-6">
                                            <label className="flex items-center gap-2 text-sm cursor-pointer font-bold"><input type="radio" name="ret" checked={form.returnType === 'normal'} onChange={() => setForm({...form, returnType: 'normal'})} /> คืนสต็อกปกติ</label>
                                            <label className="flex items-center gap-2 text-sm cursor-pointer font-bold"><input type="radio" name="ret" checked={form.returnType === 'damaged'} onChange={() => setForm({...form, returnType: 'damaged'})} /> คืนสินค้าชำรุด</label>
                                        </div>
                                    </div>
                                    <div className="border-t border-gray-200 pt-4">
                                        <p className="text-xs font-bold text-gray-500 mb-2">สาเหตุการคืนสินค้า</p>
                                        <textarea 
                                            className="w-full p-3 border border-gray-300 rounded text-sm h-32 outline-none focus:border-orange-500" 
                                            placeholder="ระบุเหตุผลการคืน..."
                                            value={form.reason}
                                            onChange={(e) => setForm({...form, reason: e.target.value})}
                                        ></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6 flex flex-col h-full">
                             <div className="flex justify-between items-center bg-gray-800 p-4 rounded text-white">
                                <div className="flex items-center gap-3">
                                    <TbBox size={20} className="text-orange-400" />
                                    <span className="font-bold">รายการสินค้าที่รับคืน / เปลี่ยน</span>
                                </div>
                                <button className="px-4 py-1.5 bg-orange-600 text-white rounded text-xs font-bold hover:bg-orange-700 transition-all">
                                    + เพิ่มรายการสินค้า
                                </button>
                            </div>

                            <div className="flex-1 border border-gray-300 rounded overflow-hidden flex flex-col">
                                <table className="w-full text-left border-collapse">
                                    <thead className="bg-gray-100 text-gray-600 text-xs font-bold uppercase border-b border-gray-200">
                                        <tr>
                                            <th className="px-6 py-3 border-r border-gray-200">รหัสสินค้า</th>
                                            <th className="px-6 py-3 border-r border-gray-200">ชื่อสินค้า</th>
                                            <th className="px-6 py-3 border-r border-gray-200 text-right">จำนวนคืน</th>
                                            <th className="px-6 py-3 border-r border-gray-200 text-right">ราคา/หน่วย</th>
                                            <th className="px-6 py-3 text-right">รวมเป็นเงิน</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm">
                                        <tr className="border-b border-gray-100">
                                            <td className="px-6 py-3 border-r border-gray-100 font-bold text-orange-600 underline">61100-K2J-TH0ZB</td>
                                            <td className="px-6 py-3 border-r border-gray-100">บังโคลนหน้า แดง</td>
                                            <td className="px-6 py-3 border-r border-gray-100 text-right font-bold text-lg">1</td>
                                            <td className="px-6 py-3 border-r border-gray-100 text-right">280.15</td>
                                            <td className="px-6 py-3 text-right font-bold">280.15</td>
                                        </tr>
                                        <tr className="h-40 bg-gray-50/20">
                                            <td className="border-r border-gray-100"></td>
                                            <td className="border-r border-gray-100"></td>
                                            <td className="border-r border-gray-100"></td>
                                            <td className="border-r border-gray-100"></td>
                                            <td></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex justify-end gap-10 bg-orange-50 p-6 rounded-lg border border-orange-100">
                                <div className="text-right">
                                    <p className="text-xs font-bold text-gray-500 uppercase">รวมจำนวนคืนทั้งสิ้น</p>
                                    <p className="text-2xl font-black text-gray-800">1 <span className="text-sm">รายการ</span></p>
                                </div>
                                <div className="text-right border-l border-orange-200 pl-10">
                                    <p className="text-xs font-bold text-gray-500 uppercase">มูลค่ารับคืนรวม</p>
                                    <p className="text-3xl font-black text-orange-600">280.15 <span className="text-sm">฿</span></p>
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
                        <button onClick={() => setView('entry')} className="flex items-center gap-2 px-6 py-2 bg-orange-600 text-white rounded font-bold hover:bg-orange-700 transition-all shadow-lg"><FaPlus size={14} /> เพิ่ม</button>
                        <button className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded font-bold opacity-50 cursor-not-allowed"><FaTrash size={14} /> ลบ</button>
                        <button onClick={() => setShowInquiryModal(true)} className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded font-bold hover:bg-gray-500"><FaQuestionCircle size={14} /> สอบถาม</button>
                        <button onClick={submitRecord} className="flex items-center gap-2 px-8 py-2 bg-green-600 text-white rounded font-bold hover:bg-green-700"><FaSave size={14} /> บันทึก</button>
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
                                <h3 className="text-lg font-bold text-gray-800 tracking-tight">สอบถามใบรับรถเข้าสต็อก</h3>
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
                                        <thead className="bg-white border-b border-gray-200 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                                            <tr>
                                                <th className="px-4 py-3 border-r border-gray-100">เลขที่ใบรับ</th>
                                                <th className="px-4 py-3 border-r border-gray-100">วันที่รับ</th>
                                                <th className="px-4 py-3 border-r border-gray-100">ผู้จำหน่าย</th>
                                                <th className="px-4 py-3">เลขตัวถัง</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td colSpan={4} className="px-4 py-20 text-center">
                                                    <div className="flex flex-col items-center gap-2 text-gray-400">
                                                        <FaQuestionCircle size={40} className="opacity-20" />
                                                        <p className="text-sm font-bold">กรุณาพิมพ์คำค้นหาแล้วกดปุ่ม "ค้นหา" เพื่อแสดงข้อมูล</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                {/* Footer Controls */}
                                <div className="flex justify-between items-center pt-2">
                                    <span className="text-[11px] font-bold text-gray-400">0 รายการ — ดับเบิลคลิกเพื่อเลือก</span>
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
            </div>
        </div>
    );
};

export default PremiumsReturnPage;
