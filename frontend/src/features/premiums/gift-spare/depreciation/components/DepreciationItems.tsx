import React from 'react';

const DepreciationItems: React.FC = () => {
    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex-1 border border-gray-200 rounded-lg overflow-hidden shadow-inner">
                <table className="w-full text-left">
                    <thead className="bg-gray-700 text-white text-sm font-semibold">
                        <tr>
                            <th className="px-6 py-3 border-r border-gray-600">รหัสสินค้า / รายการ</th>
                            <th className="px-6 py-3 border-r border-gray-600 text-center">ประเภท</th>
                            <th className="px-6 py-3 border-r border-gray-600 text-right">จำนวน</th>
                            <th className="px-6 py-3 border-r border-gray-600 text-right">ราคาทุน</th>
                            <th className="px-6 py-3 border-r border-gray-600 text-center">อัตราลด (%)</th>
                            <th className="px-6 py-3 text-right">มูลค่ารวมที่ลด</th>
                        </tr>
                    </thead>
                    <tbody className="text-sm font-semibold divide-y divide-gray-100">
                        <tr className="bg-white">
                            <td className="px-6 py-4 border-r border-gray-100 text-orange-600">HG-001 <span className="text-gray-400 ml-2">- หมวกกันน็อกเต็มใบ (RED)</span></td>
                            <td className="px-6 py-4 border-r border-gray-100 text-center">ของแถม</td>
                            <td className="px-6 py-4 border-r border-gray-100 text-right">1.00</td>
                            <td className="px-6 py-4 border-r border-gray-100 text-right">950.00</td>
                            <td className="px-6 py-4 border-r border-gray-100 text-center">
                                <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded border border-rose-100">10%</span>
                            </td>
                            <td className="px-6 py-4 text-right text-gray-800">95.00</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div className="flex justify-end gap-10 bg-gray-50 p-6 rounded-lg border border-gray-200">
                <div className="text-right">
                    <p className="text-sm font-semibold text-gray-400 mb-1">จำนวนรวม</p>
                    <p className="text-2xl font-bold text-gray-800">1.00</p>
                </div>
                <div className="text-right">
                    <p className="text-sm font-semibold text-gray-400 mb-1">มูลค่าเดิมรวม</p>
                    <p className="text-2xl font-bold text-gray-400">฿950.00</p>
                </div>
                <div className="text-right">
                    <p className="text-sm font-semibold text-orange-600 mb-1">รวมลดสภาพสุทธิ</p>
                    <p className="text-2xl font-bold text-orange-600">฿95.00</p>
                </div>
            </div>
        </div>
    );
};

export default DepreciationItems;
