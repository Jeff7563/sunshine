import { useState } from 'react';
import Swal from 'sweetalert2';
import { TbArrowBackUp, TbExchange, TbTrendingDown, TbHistory, TbPlus, TbSearch, TbFileText, TbHistory as TbHistoryIcon } from 'react-icons/tb';
import { FaTimes, FaArrowUp, FaArrowDown } from 'react-icons/fa';

const Modal = ({ title, open, onClose, children }: { title: string, open: boolean, onClose: () => void, children: React.ReactNode }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
                    <h3 className="text-xl font-black text-gray-800 tracking-tight">{title}</h3>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors"><FaTimes /></button>
                </div>
                <div className="p-0 overflow-y-auto flex-1">
                    {children}
                </div>
            </div>
        </div>
    );
};

const PremiumsReturnPage = () => {
    const [records, setRecords] = useState<any[]>([
        { id: 1, docNo: 'RT-26040001', date: '24/04/2026', itemCode: '61100-K2J-TH0ZB', itemName: 'บังโคลนหน้า แดง', invoiceNo: 'INV-9714853N', invoiceQty: 10.00, returnQty: 1.00, amount: 1200.00, recordedBy: 'SP137', status: 'เรียบร้อย' },
        { id: 2, docNo: 'RT-26040002', date: '23/04/2026', itemCode: '64330-K58-TC0ZD', itemName: 'ฝาครอบข้าง ซ้าย', invoiceNo: 'INV-9714854N', invoiceQty: 50.00, returnQty: 2.00, amount: 251.50, recordedBy: 'SP042', status: 'เรียบร้อย' },
        { id: 3, docNo: 'RT-26040003', date: '22/04/2026', itemCode: '61100-K2J-TH0ZB', itemName: 'บังโคลนหน้า แดง', invoiceNo: 'INV-9714855N', invoiceQty: 5.00, returnQty: 1.00, amount: 1200.00, recordedBy: 'SP137', status: 'เรียบร้อย' },
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState<'return' | 'exchange' | 'depreciation'>('return');
    const [search, setSearch] = useState('');
    const [tab, setTab] = useState<'info' | 'items'>('info');

    const submitRecord = () => {
        void Swal.fire({
            title: 'สำเร็จ',
            text: 'บันทึกรายการเรียบร้อยแล้ว',
            icon: 'success',
            confirmButtonColor: '#147a75'
        });
        setIsModalOpen(false);
    };

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-rose-50 rounded-2xl text-rose-600 shadow-inner">
                            <TbArrowBackUp size={32} />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-gray-800 tracking-tight">คืนสินค้า / เปลี่ยนสินค้า</h2>
                            <p className="text-sm font-medium text-gray-400">จัดการรายการคืนสินค้า เปลี่ยนสินค้า และบันทึกค่าเสื่อมสภาพ</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quick Actions */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    รายการด่วน
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button onClick={() => { setModalType('return'); setIsModalOpen(true); }} className="text-left rounded-xl border border-emerald-100 bg-emerald-50/50 px-5 py-5 hover:bg-emerald-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg group-hover:bg-emerald-200 transition-colors">
                                <FaArrowUp />
                            </div>
                            <p className="font-black text-emerald-800 text-base">บันทึกรับคืน (เพิ่มสต๊อก)</p>
                        </div>
                        <p className="text-xs text-emerald-700/70 leading-relaxed">รับสินค้าคืนจากลูกค้า/สาขา กลับเข้าสู่คลังสินค้า</p>
                    </button>
                    <button onClick={() => { setModalType('exchange'); setIsModalOpen(true); }} className="text-left rounded-xl border border-blue-100 bg-blue-50/50 px-5 py-5 hover:bg-blue-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg group-hover:bg-blue-200 transition-colors">
                                <TbExchange />
                            </div>
                            <p className="font-black text-blue-800 text-base">บันทึกเปลี่ยนสินค้า</p>
                        </div>
                        <p className="text-xs text-blue-700/70 leading-relaxed">เปลี่ยนสินค้าตัวใหม่ให้ลูกค้า และรับตัวเดิมคืน</p>
                    </button>
                    <button onClick={() => { setModalType('depreciation'); setIsModalOpen(true); }} className="text-left rounded-xl border border-amber-100 bg-amber-50/50 px-5 py-5 hover:bg-amber-100 transition-all active:scale-95 group">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-amber-100 text-amber-600 rounded-lg group-hover:bg-amber-200 transition-colors">
                                <TbTrendingDown />
                            </div>
                            <p className="font-black text-amber-800 text-base">บันทึกค่าเสื่อมสภาพ</p>
                        </div>
                        <p className="text-xs text-amber-700/70 leading-relaxed">ปรับมูลค่าสินค้าตามสภาพการใช้งานหรือตำหนิ</p>
                    </button>
                </div>
            </section>

            {/* History Table */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div>
                        <h3 className="text-lg font-black text-gray-800">ประวัติการทำรายการ</h3>
                        <p className="text-xs text-gray-500">รายการคืน เปลี่ยน และปรับปรุงสภาพสินค้าล่าสุด</p>
                    </div>
                    <div className="relative">
                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="ค้นหาเลขที่เอกสาร/รหัสสินค้า..."
                            className="w-full md:w-64 pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-rose-500 transition-all outline-none text-sm"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 border-b border-gray-100">
                            <tr>
                                <th className="px-4 py-4 font-black">เลขที่ใบรับคืน</th>
                                <th className="px-4 py-4 font-black">รหัสสินค้า</th>
                                <th className="px-4 py-4 font-black">ชื่อสินค้า(ไทย)</th>
                                <th className="px-4 py-4 font-black">เลขที่ Invoice</th>
                                <th className="px-4 py-4 font-black text-right">จน.ตาม Invoice</th>
                                <th className="px-4 py-4 font-black text-right">จน.ส่งคืน</th>
                                <th className="px-4 py-4 font-black text-right">รวมราคา</th>
                                <th className="px-4 py-4 font-black text-center">ผู้บันทึก</th>
                                <th className="px-4 py-4 font-black text-center">จัดการ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {records.filter(r => r.docNo.includes(search) || r.itemCode.includes(search)).map((r) => (
                                <tr key={r.id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="px-4 py-4 font-bold text-rose-600">
                                        <div className="flex flex-col">
                                            <span>{r.docNo}</span>
                                            <span className="text-[10px] text-gray-400 font-normal">{r.date}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-4 font-medium text-gray-700">{r.itemCode}</td>
                                    <td className="px-4 py-4 text-gray-600">{r.itemName}</td>
                                    <td className="px-4 py-4 font-mono text-xs text-blue-600">{r.invoiceNo}</td>
                                    <td className="px-4 py-4 text-right font-bold text-gray-500">{r.invoiceQty.toFixed(2)}</td>
                                    <td className="px-4 py-4 text-right font-black text-orange-600">{r.returnQty.toFixed(2)}</td>
                                    <td className="px-4 py-4 text-right font-black text-gray-900">
                                        {r.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <span className="px-2 py-0.5 rounded-lg bg-gray-100 text-gray-600 text-[10px] font-bold border border-gray-200">
                                            {r.recordedBy}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <button className="p-2 hover:bg-rose-50 rounded-lg text-gray-400 hover:text-rose-600 transition-colors">
                                            <TbFileText size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Recording Modal */}
            <Modal title="บันทึกส่งของคืนผู้จำหน่าย" open={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <div className="flex gap-0 border-b border-gray-100 shrink-0 bg-gray-50/50">
                    <button onClick={() => setTab('info')} className={`px-8 py-3 text-sm font-bold transition-all border-b-2 ${tab === 'info' ? 'border-rose-600 text-rose-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}>
                        ใบส่งคืนผู้จำหน่าย
                    </button>
                    <button onClick={() => setTab('items')} className={`px-8 py-3 text-sm font-bold transition-all border-b-2 ${tab === 'items' ? 'border-rose-600 text-rose-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}>
                        รายการสินค้าที่ส่งคืน
                    </button>
                </div>

                <div className="p-6 overflow-y-auto flex-1">
                    {tab === 'info' ? (
                        <div className="animate-in fade-in duration-300">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-3">
                                {/* Column 1 */}
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">สาขาที่ส่งคืน</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="01" className="w-full px-2 py-1 rounded border border-gray-300 text-xs bg-gray-200 outline-none" />
                                            <button className="px-1 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={12} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">เลขที่ Invoice</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="9714853N" className="w-full px-2 py-1 rounded border border-gray-300 text-xs bg-gray-200 outline-none" />
                                            <button className="px-1 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={12} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">วันที่ Invoice</label>
                                        <input type="text" defaultValue="02/03/2015" className="flex-1 px-2 py-1 rounded border border-gray-300 text-xs bg-gray-200 outline-none" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">รหัสพนักงาน</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="C0151" className="w-full px-2 py-1 rounded border border-gray-300 text-xs bg-gray-200 outline-none" />
                                            <button className="px-1 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={12} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">วันครบดิว</label>
                                        <input type="text" defaultValue="17/04/2015" className="flex-1 px-2 py-1 rounded border border-gray-300 text-xs bg-gray-200 outline-none" />
                                    </div>
                                </div>

                                {/* Column 2 */}
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">วันที่คืนสินค้า</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="25/03/2015" className="w-full px-2 py-1 rounded border border-gray-300 text-xs bg-gray-200 outline-none" />
                                            <button className="px-1 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbHistoryIcon size={12} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">อ้างถึงเลขที่ใบรับ</label>
                                        <input type="text" defaultValue="9714853N" className="flex-1 px-2 py-1 rounded border border-gray-300 text-xs bg-gray-200 outline-none" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">รหัสเจ้าหนี้</label>
                                        <input type="text" defaultValue="P001" className="flex-1 px-2 py-1 rounded border border-gray-300 text-xs bg-gray-200 outline-none" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">เลขที่ใบลดหนี้</label>
                                        <input type="text" defaultValue="5035513" className="flex-1 px-2 py-1 rounded border border-gray-300 text-xs bg-gray-200 outline-none" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">ใครเป็นคนบันทึก</label>
                                        <input type="text" defaultValue="SP137" className="flex-1 px-2 py-1 rounded border border-gray-300 text-xs bg-gray-100 outline-none font-bold" readOnly />
                                    </div>
                                </div>

                                {/* Column 3 */}
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0 text-rose-600">เลขที่ใบส่งคืน</label>
                                        <div className="flex-1 flex gap-1">
                                            <input type="text" defaultValue="01R2-150300002" className="w-full px-2 py-1 rounded border border-gray-300 text-xs bg-gray-200 text-red-600 font-bold outline-none" />
                                            <button className="px-1 bg-white border border-gray-300 rounded hover:bg-gray-100"><TbSearch size={12} className="text-gray-400"/></button>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">วันที่ในใบกำกับ</label>
                                        <input type="text" defaultValue="02/03/2015" className="flex-1 px-2 py-1 rounded border border-gray-300 text-xs bg-gray-200 outline-none" />
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">อัตราภาษี</label>
                                        <div className="flex-1 flex items-center gap-1">
                                            <input type="text" defaultValue="7.00" className="w-full px-2 py-1 rounded border border-gray-300 text-xs text-right bg-gray-200 outline-none" />
                                            <span className="text-[11px] font-bold text-gray-500">%</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-[11px] font-bold text-gray-500 w-24 text-right shrink-0">วันที่ในใบลดหนี้</label>
                                        <input type="text" defaultValue="25/03/2015" className="flex-1 px-2 py-1 rounded border border-gray-300 text-xs bg-gray-200 outline-none" />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-gray-100 pt-6">
                                <div className="flex items-start gap-3">
                                    <label className="text-[11px] font-bold text-gray-500 w-24 text-right pt-1 shrink-0">สาเหตุการส่งคืน</label>
                                    <textarea defaultValue="คีย์สั่งรหัสผิด" className="flex-1 h-24 px-3 py-2 rounded border border-gray-300 bg-gray-200 text-xs outline-none resize-none shadow-inner"></textarea>
                                </div>
                                <div className="flex flex-col justify-center items-end pr-10">
                                    <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3 min-w-[240px] shadow-sm">
                                        <p className="text-[10px] font-bold text-gray-400 border-b border-gray-100 pb-2 mb-1">จำนวนเงินแบบ (1=รวม VAT, 2=แยก VAT)</p>
                                        <div className="flex items-center gap-6">
                                            <label className="flex items-center gap-2 text-xs font-bold text-gray-600 cursor-pointer group">
                                                <input type="radio" name="vatType" className="w-3 h-3 text-rose-600" />
                                                <span className="group-hover:text-rose-600 transition-colors">รวม VAT</span>
                                            </label>
                                            <label className="flex items-center gap-2 text-xs font-bold text-gray-600 cursor-pointer group">
                                                <input type="radio" name="vatType" defaultChecked className="w-3 h-3 text-rose-600" />
                                                <span className="group-hover:text-rose-600 transition-colors">แยก VAT</span>
                                            </label>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-in fade-in duration-300 p-2">
                             {/* Product Display Card */}
                             <div className="bg-gray-100 p-2.5 rounded-lg flex items-center gap-4 mb-4 border border-gray-200 shadow-inner">
                                <span className="text-[11px] font-bold text-gray-500 px-3 py-1 bg-gray-50 rounded border border-gray-300">ชื่อสินค้า</span>
                                <span className="text-sm font-black text-gray-800 tracking-wide">ฝาครอบไฟสีเทา</span>
                            </div>

                            {/* Items Table */}
                            <div className="overflow-x-auto border border-gray-300 rounded shadow-sm min-h-[250px] bg-white">
                                <table className="w-full text-[11px]">
                                    <thead className="bg-[#147a75] text-white border-b border-[#0d5c58] text-center">
                                        <tr>
                                            <th className="w-6 border-r border-[#ffffff20]"></th>
                                            <th className="px-3 py-2 font-bold border-r border-[#ffffff20]">รหัสสินค้า</th>
                                            <th className="px-3 py-2 font-bold border-r border-[#ffffff20]">เลขที่ Invoice</th>
                                            <th className="px-3 py-2 font-bold w-28 border-r border-[#ffffff20]">จน.ตาม Invoice</th>
                                            <th className="px-3 py-2 font-bold w-20 border-r border-[#ffffff20]">จน.ส่งคืน</th>
                                            <th className="px-3 py-2 font-bold w-28 border-r border-[#ffffff20]">ราคา/หน่วย</th>
                                            <th className="px-3 py-2 font-bold w-28">รวมราคา</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        <tr className="bg-white">
                                            <td className="text-center border-r border-gray-100">▶</td>
                                            <td className="px-3 py-1.5 border-r border-gray-100 font-medium">4D0H414401P0</td>
                                            <td className="px-3 py-1.5 border-r border-gray-100">9714853N</td>
                                            <td className="px-3 py-1.5 text-right border-r border-gray-100">1.00</td>
                                            <td className="px-3 py-1.5 text-right border-r border-gray-100">1.00</td>
                                            <td className="px-3 py-1.5 text-right border-r border-gray-100">172.8576</td>
                                            <td className="px-3 py-1.5 text-right">172.86</td>
                                        </tr>
                                        {[...Array(6)].map((_, i) => (
                                            <tr key={`empty-${i}`} className="h-6">
                                                <td className="border-r border-gray-100"></td>
                                                <td className="border-r border-gray-100"></td>
                                                <td className="border-r border-gray-100"></td>
                                                <td className="border-r border-gray-100"></td>
                                                <td className="border-r border-gray-100"></td>
                                                <td className="border-r border-gray-100"></td>
                                                <td></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex gap-1 mt-3">
                                <button className="px-3 py-1 bg-gray-100 border border-gray-300 rounded text-[10px] font-bold text-gray-600 hover:bg-gray-200">! Next Item</button>
                                <button className="px-3 py-1 bg-gray-100 border border-gray-300 rounded text-[10px] font-bold text-gray-600 hover:bg-gray-200">¡ Delete Item</button>
                            </div>

                            {/* Summary Section */}
                            <div className="mt-4 flex flex-col items-end gap-1">
                                <div className="flex items-center gap-3">
                                    <span className="text-[11px] font-bold text-gray-500">รวม</span>
                                    <input type="text" defaultValue="172.86" className="w-24 px-2 py-1 rounded border border-gray-300 text-xs text-right bg-gray-200 font-bold outline-none" readOnly />
                                </div>
                                <div className="flex items-center gap-3 mt-1">
                                    <span className="text-[11px] font-bold text-gray-500">มูลค่าสินค้า</span>
                                    <input type="text" defaultValue="172.86" className="w-24 px-2 py-1 rounded border border-gray-300 text-xs text-right bg-gray-200 font-bold outline-none" readOnly />
                                    <span className="text-[10px] font-bold text-gray-400 w-6">บาท</span>
                                    <span className="text-[11px] font-bold text-gray-500 ml-2">ภาษีมูลค่าเพิ่ม</span>
                                    <input type="text" defaultValue="12.10" className="w-24 px-2 py-1 rounded border border-gray-300 text-xs text-right bg-gray-200 font-bold outline-none" readOnly />
                                    <span className="text-[10px] font-bold text-gray-400 w-6">บาท</span>
                                    <span className="text-[11px] font-black text-gray-700 ml-4">รวมทั้งสิ้น</span>
                                    <input type="text" defaultValue="184.96" className="w-32 px-3 py-1.5 rounded border border-gray-400 text-sm text-right bg-gray-300 font-black text-rose-700 outline-none" readOnly />
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="px-6 py-4 border-t border-gray-200 flex flex-wrap items-center gap-3 bg-white shrink-0">
                    <div className="flex-1 flex gap-2">
                        <button className="p-2 border border-gray-300 rounded bg-white hover:bg-gray-50 text-gray-500 shadow-sm transition-colors">
                            <TbFileText size={18} />
                        </button>
                    </div>
                    <div className="flex gap-1.5 bg-gray-100 p-1 rounded-lg border border-gray-200">
                        <button className="px-5 py-1.5 border border-gray-300 rounded bg-white hover:bg-emerald-50 text-xs font-bold text-gray-700 flex items-center gap-2 transition-all shadow-sm">
                            <span className="text-emerald-500 font-bold">+</span> เพิ่ม
                        </button>
                        <button className="px-5 py-1.5 border border-gray-200 rounded bg-white opacity-40 cursor-not-allowed text-xs font-bold text-gray-400 flex items-center gap-2">
                            <span>🗑️</span> ลบ
                        </button>
                        <button className="px-5 py-1.5 border border-blue-300 rounded bg-white hover:bg-blue-50 text-xs font-bold text-blue-700 flex items-center gap-2 transition-all shadow-sm">
                            <span className="text-blue-500">?</span> สอบถาม
                        </button>
                        <button onClick={submitRecord} className="px-8 py-1.5 bg-rose-600 text-white rounded font-bold hover:bg-rose-700 text-xs flex items-center gap-2 shadow-lg shadow-rose-100 transition-all active:scale-95">
                            บันทึก
                        </button>
                        <button onClick={() => setIsModalOpen(false)} className="px-5 py-1.5 border border-gray-300 rounded bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 flex items-center gap-2 transition-all shadow-sm">
                            <span className="text-gray-400">∅</span> ยกเลิก
                        </button>
                        <button onClick={() => setIsModalOpen(false)} className="px-5 py-1.5 border border-indigo-300 rounded bg-white hover:bg-indigo-50 text-xs font-bold text-indigo-700 flex items-center gap-2 transition-all shadow-sm">
                            <span className="text-indigo-600">🚪</span> ออก
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default PremiumsReturnPage;
