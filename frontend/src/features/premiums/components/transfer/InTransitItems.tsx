/**
 * คอมโพเนนต์ "รายการสินค้าระหว่างทาง"
 * ทำหน้าที่แสดงตารางรายการของแถมที่อยู่ระหว่างการขนส่ง/โอนย้าย และรองรับการส่งออกข้อมูลเป็นไฟล์ Excel
 */
// หน้า: รายการสินค้าระหว่างทาง (Popup + Export)
import { FaDownload } from 'react-icons/fa';
import TransferModalFrame from './ModalFrame';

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
    onClose,
}: InTransitItemsModalProps) => {
    if (!open) return null;

    return (
        <TransferModalFrame title="รายการสินค้าระหว่างทาง" onClose={onClose}>
            <div className="flex items-center gap-2 mb-4">
                <input
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="ค้นหาเลขที่โอน, ประเภท, ต้นทาง, ปลายทาง"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200"
                />
                <button onClick={onExport} className="px-4 py-2.5 rounded-xl bg-emerald-500 text-white flex items-center gap-2">
                    <FaDownload /> Export
                </button>
            </div>

            <div className="overflow-x-auto border border-gray-100 rounded-xl">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                        <tr>
                            <th className="px-4 py-3 font-bold">เลขที่โอน</th>
                            <th className="px-4 py-3 font-bold">วันที่</th>
                            <th className="px-4 py-3 font-bold">ประเภท</th>
                            <th className="px-4 py-3 font-bold">ต้นทาง</th>
                            <th className="px-4 py-3 font-bold">ปลายทาง</th>
                            <th className="px-4 py-3 font-bold">ผู้อนุมัติ</th>
                            <th className="px-4 py-3 font-bold text-center">จำนวนคัน</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-4 py-10 text-center text-gray-400">ไม่พบรายการสินค้าระหว่างทาง</td>
                            </tr>
                        ) : (
                            rows.map((row) => (
                                <tr key={`${row.transfer_type}-${row.transfer_code}`} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-900">{row.transfer_code}</td>
                                    <td className="px-4 py-3 text-gray-600">{row.transfer_date}</td>
                                    <td className="px-4 py-3 text-gray-600">{row.transfer_type}</td>
                                    <td className="px-4 py-3 text-gray-600">{row.from_name}</td>
                                    <td className="px-4 py-3 text-gray-600">{row.to_name}</td>
                                    <td className="px-4 py-3 text-gray-600">{row.approver}</td>
                                    <td className="px-4 py-3 text-center text-gray-700">{row.qty}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </TransferModalFrame>
    );
};

export default InTransitItemsModal;
