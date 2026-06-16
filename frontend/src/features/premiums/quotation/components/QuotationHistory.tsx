/**
 * QuotationHistory — ตารางรายการใบเสนอราคาทั้งหมด
 */
import { TbFileDescription, TbPlus, TbEdit } from 'react-icons/tb';

interface Props {
    records: any[];
    onNew: () => void;
    onEdit: (record: any) => void;
}

export default function QuotationHistory({ records, onNew, onEdit }: Props) {
    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center text-primary-500 shadow-inner">
                        <TbFileDescription size={28} />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-800 tracking-tight">บันทึกใบเสนอราคา</h1>
                        <p className="text-xs text-slate-400 uppercase tracking-wider font-medium mt-0.5">Quotation Management</p>
                    </div>
                </div>
                <button
                    onClick={onNew}
                    className="flex items-center gap-2 px-5 py-2.5 bg-primary-500 text-white rounded-xl text-sm font-bold hover:bg-primary-600 transition-all shadow-sm active:scale-95"
                >
                    <TbPlus size={18} /> สร้างใบเสนอราคาใหม่
                </button>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                    { label: 'ทั้งหมด', value: records.length, color: 'text-slate-800', bg: 'bg-slate-50' },
                    { label: 'รออนุมัติ', value: 0, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'อนุมัติแล้ว', value: 0, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'ยกเลิก', value: 0, color: 'text-rose-500', bg: 'bg-rose-50' },
                ].map(card => (
                    <div key={card.label} className={`${card.bg} rounded-2xl p-4 border border-slate-100`}>
                        <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{card.label}</p>
                        <p className={`text-3xl font-black mt-1 ${card.color}`}>{card.value}</p>
                    </div>
                ))}
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider">รายการใบเสนอราคา</h2>
                </div>

                {records.length === 0 ? (
                    <div className="py-20 flex flex-col items-center gap-4 text-slate-400">
                        <TbFileDescription size={48} className="opacity-30" />
                        <p className="text-sm font-medium">ยังไม่มีรายการใบเสนอราคา</p>
                        <button onClick={onNew} className="px-5 py-2 bg-primary-500 text-white rounded-xl text-xs font-bold hover:bg-primary-600 transition-all">
                            สร้างรายการแรก
                        </button>
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                {['เลขที่ใบเสนอ', 'วันที่เสนอ', 'รหัสลูกค้า', 'ชื่อบริษัท', 'ยอดรวม', 'จัดการ'].map(h => (
                                    <th key={h} className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {records.map(rec => (
                                <tr key={rec.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => onEdit(rec)}>
                                    <td className="px-4 py-3 font-bold text-primary-600">{rec.docNo}</td>
                                    <td className="px-4 py-3 text-slate-500">{rec.quoteDate}</td>
                                    <td className="px-4 py-3 text-slate-600">{rec.customerCode}</td>
                                    <td className="px-4 py-3 text-slate-700 font-medium">{rec.customerName}</td>
                                    <td className="px-4 py-3 font-bold text-slate-800">฿{Number(rec.totalPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                    <td className="px-4 py-3">
                                        <button
                                            onClick={e => { e.stopPropagation(); onEdit(rec); }}
                                            className="p-2 bg-white border border-slate-200 text-slate-400 hover:text-primary-600 rounded-xl transition-all shadow-sm"
                                        >
                                            <TbEdit size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
