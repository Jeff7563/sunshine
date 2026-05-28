import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    TbFileInvoice, 
    TbPlus, 
    TbReceipt, 
    TbCheck, 
    TbActivity, 
    TbSearch,
    TbEdit,
    TbCheckupList,
    TbTrash
} from 'react-icons/tb';

const MOCK_DATA = [
    {
        id: 1,
        docNo: 'SF-2026-0001',
        date: '20/05/2569',
        customerName: 'สมชาย ใจดี',
        productCode: 'MC-HONDA-W125',
        netPrice: 50500,
        balance: 40500,
        status: 'รอดำเนินการ',
        statusColor: 'text-orange-600 bg-orange-50 border-orange-200'
    }
];

const MonthlyIncomeDashboard = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');

    return (
        <div className="p-6 bg-white min-h-screen w-full space-y-8 font-sans">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm border border-gray-100">
                    <TbFileInvoice className="h-5 w-5 text-gray-700" />
                </div>
                <h1 className="text-xl font-bold text-gray-900 tracking-tight">การจัดการบันทึกสรุปรายได้ประจำเดือน</h1>
            </div>

            {/* Quick Actions */}
            <div className="space-y-4">
                <h2 className="text-sm font-bold text-gray-900">รายการบันทึกด่วน</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <button
                        onClick={() => navigate('/sales/mrr/form')}
                        className="group relative flex flex-col justify-center gap-2 overflow-hidden rounded-2xl bg-orange-500 p-5 text-left transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-500/25"
                    >
                        <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 transition-transform group-hover:scale-150" />
                        <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white backdrop-blur-sm">
                            <TbPlus className="h-5 w-5" />
                        </div>
                        <div className="relative space-y-1">
                            <h3 className="font-bold text-white">บันทึกสรุปรายได้ประจำเดือนใหม่</h3>
                            <p className="text-xs text-orange-100">สร้างใบสรุปรายได้ใหม่ กรอกข้อมูลลูกค้า รายละเอียดอุปกรณ์ และเงื่อนไขการเงินต่างๆ</p>
                        </div>
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-50 text-gray-500">
                        <TbReceipt className="h-6 w-6" />
                    </div>
                    <div>
                        <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-bold text-gray-900">1</span>
                            <span className="text-xs text-gray-500">รายการ</span>
                        </div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Bookings</p>
                    </div>
                </div>

                <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-500">
                        <span className="text-2xl font-bold">฿</span>
                    </div>
                    <div>
                        <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-bold text-gray-900">0</span>
                            <span className="text-xs text-gray-500">บาท</span>
                        </div>
                        <p className="text-xs font-semibold text-gray-500">มูลค่ารวม</p>
                    </div>
                </div>

                <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500">
                        <TbCheck className="h-6 w-6" />
                    </div>
                    <div>
                        <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-bold text-gray-900">0</span>
                            <span className="text-xs text-gray-500">รายการ</span>
                        </div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">COMPLETED / เสร็จสิ้น</p>
                    </div>
                </div>

                <div className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                        <TbActivity className="h-6 w-6" />
                    </div>
                    <div>
                        <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-bold text-gray-900">1</span>
                            <span className="text-xs text-gray-500">รายการ</span>
                        </div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">PROCESSING / รอดำเนินการ</p>
                    </div>
                </div>
            </div>

            {/* Data Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-[#111111] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-orange-500">
                            <TbFileInvoice className="h-5 w-5" />
                        </div>
                        <h2 className="text-base font-bold text-white">รายการบันทึกสรุปรายได้ประจำเดือน</h2>
                    </div>
                    <div className="relative w-full sm:w-80">
                        <input
                            type="text"
                            placeholder="ค้นหาเลขที่เอกสาร, ชื่อลูกค้า..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="h-10 w-full rounded-full bg-white/10 pl-11 pr-4 text-sm text-white placeholder-gray-400 outline-none focus:bg-white focus:text-gray-900 focus:placeholder-gray-500 transition-all border border-transparent focus:border-white/20"
                        />
                        <TbSearch className={`absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 ${searchTerm ? 'text-gray-400' : 'text-gray-400'}`} />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-gray-100 bg-gray-50/50 text-xs text-gray-500">
                            <tr>
                                <th className="px-6 py-4 font-semibold">เลขที่เอกสาร</th>
                                <th className="px-6 py-4 font-semibold">วันทำสัญญา</th>
                                <th className="px-6 py-4 font-semibold">ชื่อลูกค้า</th>
                                <th className="px-6 py-4 font-semibold">รหัสสินค้า</th>
                                <th className="px-6 py-4 font-semibold">ราคาสุทธิ</th>
                                <th className="px-6 py-4 font-semibold">ยอดคงเหลือ</th>
                                <th className="px-6 py-4 font-semibold">สถานะ</th>
                                <th className="px-6 py-4 font-semibold text-center">เครื่องมือ</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {MOCK_DATA.map((item) => (
                                <tr key={item.id} className="hover:bg-orange-50/30 transition-colors">
                                    <td className="px-6 py-4 font-semibold text-orange-600">{item.docNo}</td>
                                    <td className="px-6 py-4 text-gray-900 font-bold">{item.date}</td>
                                    <td className="px-6 py-4 text-gray-900 font-bold">{item.customerName}</td>
                                    <td className="px-6 py-4 text-gray-600 text-xs font-semibold">{item.productCode}</td>
                                    <td className="px-6 py-4 text-gray-900 font-bold">฿{item.netPrice.toLocaleString()}</td>
                                    <td className="px-6 py-4 text-gray-900 font-bold">฿{item.balance.toLocaleString()}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${item.statusColor}`}>
                                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                            {item.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-1">
                                            <button className="flex h-8 w-8 items-center justify-center rounded-full text-blue-600 hover:bg-blue-50 border border-gray-200 bg-white transition-colors">
                                                <TbEdit className="h-4 w-4" />
                                            </button>
                                            <button className="flex h-8 w-8 items-center justify-center rounded-full text-emerald-600 hover:bg-emerald-50 border border-gray-200 bg-white transition-colors">
                                                <TbCheckupList className="h-4 w-4" />
                                            </button>
                                            <button className="flex h-8 w-8 items-center justify-center rounded-full text-red-500 hover:bg-red-50 border border-gray-200 bg-white transition-colors">
                                                <TbTrash className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4 bg-gray-50/50">
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                            <span>แสดง</span>
                            <select className="rounded-lg border border-gray-200 bg-white px-2 py-1 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20">
                                <option>10</option>
                                <option>20</option>
                                <option>50</option>
                            </select>
                            <span>รายการ</span>
                        </div>
                        <span>แสดง 1-1 จาก 1 รายการ</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-400 hover:bg-gray-50 hover:text-gray-600 disabled:opacity-50">
                            &lt;
                        </button>
                        <button className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white font-medium hover:bg-orange-600 shadow-sm shadow-orange-500/20">
                            1
                        </button>
                        <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-400 hover:bg-gray-50 hover:text-gray-600 disabled:opacity-50">
                            &gt;
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MonthlyIncomeDashboard;
