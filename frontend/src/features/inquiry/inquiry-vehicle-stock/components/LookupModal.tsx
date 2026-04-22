import { useState } from 'react';
import { FaXmark } from 'react-icons/fa6';

export interface LookupColumn {
    key: string;
    label: string;
}

interface LookupModalProps {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: any[];
    onSelect: (item: any) => void;
    onClose: () => void;
}

const LookupModal = ({ open, title, columns, data, onSelect, onClose }: LookupModalProps) => {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredData = data.filter(item =>
        columns.some(col => {
            const value = item[col.key];
            return value != null && String(value).toLowerCase().includes(searchQuery.toLowerCase());
        })
    );

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[80vh] overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-800">{title}</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <FaXmark className="w-5 h-5 text-gray-500" />
                    </button>
                </div>

                <div className="px-6 py-4 border-b border-gray-100">
                    <input
                        type="text"
                        placeholder="ค้นหา..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-orangeUKH focus:ring-2 focus:ring-orangeUKH/20"
                    />
                </div>

                <div className="overflow-auto max-h-[60vh]">
                    {filteredData.length === 0 ? (
                        <div className="p-12 text-center text-gray-500">
                            <p>ไม่พบข้อมูล</p>
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-gray-50 sticky top-0">
                                <tr>
                                    {columns.map((col) => (
                                        <th
                                            key={col.key}
                                            className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider"
                                        >
                                            {col.label}
                                        </th>
                                    ))}
                                    <th className="px-4 py-3 w-16" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredData.map((item, idx) => (
                                    <tr
                                        key={idx}
                                        className="hover:bg-orange-50 cursor-pointer transition-colors"
                                        onClick={() => onSelect(item)}
                                    >
                                        {columns.map((col) => (
                                            <td key={col.key} className="px-4 py-3 text-sm text-gray-700">
                                                {String(item[col.key] ?? '-')}
                                            </td>
                                        ))}
                                        <td className="px-4 py-3 text-center">
                                            <span className="text-orangeUKH text-sm font-medium">เลือก</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-between items-center">
                    <span className="text-sm text-gray-500">
                        แสดง {filteredData.length} รายการ
                    </span>
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                        ปิด
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LookupModal;
