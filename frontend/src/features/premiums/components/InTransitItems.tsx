/**
 * คอมโพเนนต์ "รายการสินค้าระหว่างทาง"
 * ทำหน้าที่แสดงตารางรายการของแถมที่อยู่ระหว่างการขนส่ง/โอนย้าย และรองรับการส่งออกข้อมูลเป็นไฟล์ Excel
 */
import { TbTruckDelivery, TbDownload, TbSearch } from 'react-icons/tb';

export interface InTransitRow {
    transfer_code: string;
    transfer_date: string;
    transfer_type: string;
    from_name: string;
    to_name: string;
    approver: string;
    qty: number;
}

interface InTransitItemsModalProps {
    open: boolean;
    search: string;
    rows: InTransitRow[];
    onSearchChange: (value: string) => void;
    onExport: () => void;
    onClose: () => void;
}

const InTransitItemsModal = ({
    open,
    search,
    rows,
    onSearchChange,
    onExport,
}: InTransitItemsModalProps) => {
    if (!open) return null;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center gap-4">
                <div className="relative flex-1 group">
                    <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-orange-500 transition-colors" size={18} />
                    <input
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="ค้นหาเลขที่โอน, ประเภท, ต้นทาง, ปลายทาง..."
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-100 bg-gray-50 focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-50 outline-none transition-all font-bold text-sm"
                    />
                </div>
                <button 
                    onClick={onExport} 
                    className="px-6 py-3 rounded-xl bg-emerald-600 text-white flex items-center justify-center gap-2 font-black text-sm hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 active:scale-95"
                >
                    <TbDownload size={20} /> Export Excel
                </button>
            </div>

            <div className="overflow-hidden border border-gray-100 rounded-3xl shadow-sm bg-white">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-gray-50/50 text-gray-400 border-b border-gray-100">
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest">เลขที่โอน</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest">วันที่</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest">ประเภท</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest">ต้นทาง</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest">ปลายทาง</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest">ผู้อนุมัติ</th>
                            <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-center">จำนวนคัน</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-20 text-center text-gray-400">
                                    <div className="flex flex-col items-center gap-3">
                                        <TbTruckDelivery size={48} className="opacity-10" />
                                        <p className="font-bold">ไม่พบรายการสินค้าระหว่างทาง</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            rows.map((row) => (
                                <tr key={`${row.transfer_type}-${row.transfer_code}`} className="hover:bg-orange-50/30 transition-all group">
                                    <td className="px-6 py-5 font-black text-orange-600 group-hover:underline">{row.transfer_code}</td>
                                    <td className="px-6 py-5 text-sm font-bold text-gray-500">{row.transfer_date}</td>
                                    <td className="px-6 py-5">
                                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                            {row.transfer_type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-5 text-sm font-bold text-gray-700">{row.from_name}</td>
                                    <td className="px-6 py-5 text-sm font-bold text-gray-700">{row.to_name}</td>
                                    <td className="px-6 py-5 text-sm font-bold text-gray-500">{row.approver}</td>
                                    <td className="px-6 py-5 text-center">
                                        <span className="text-lg font-black text-gray-900">{row.qty}</span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default InTransitItemsModal;
