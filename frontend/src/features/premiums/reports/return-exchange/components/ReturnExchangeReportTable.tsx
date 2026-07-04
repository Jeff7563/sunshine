import { SectionTitle } from '@/components';
import React from 'react';
import { TbTable } from 'react-icons/tb';

export interface ReturnExchangeRecord {
    returnDate: string;
    returnNo: string;
    deliveryNo: string;
    customerId: string;
    customerName: string;
    productCode: string;
    productName: string;
    qty: number;
    amount: number;
    staffName: string;
}

interface ReturnExchangeReportTableProps {
    data: ReturnExchangeRecord[];
}

const ReturnExchangeReportTable: React.FC<ReturnExchangeReportTableProps> = ({ data }) => {
    return (
        <section className="mt-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[40px] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 overflow-hidden animate-in slide-in-from-bottom duration-700">
            <div className="p-4 sm:p-6 lg:p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                <SectionTitle as="h3" className="text-xl font-semibold text-gray-800 flex items-center gap-4">
                    <div className="p-2.5 bg-white rounded-xl shadow-sm">
                        <TbTable size={24} className="text-primary-600" />
                    </div>
                    รายละเอียดการรับคืนสินค้า (Return Goods Details)
                </SectionTitle>
                <div className="flex items-center gap-4">
                    <span className="px-5 py-2 bg-primary-50 text-primary-700 rounded-2xl text-sm font-semibold border border-primary-100">
                        พบ {data.length} รายการ
                    </span>
                </div>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/30 text-gray-400">
                        <tr>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">วันที่คืน</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">เลขที่รับคืน / ใบส่งของ</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">ลูกค้า</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">สินค้า</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">จำนวน</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">มูลค่าคืน</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-center">พนักงานผู้ทำรายการ</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {data.map((item, idx) => (
                            <tr key={idx} className="hover:bg-primary-50/20 transition-all group cursor-pointer">
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm font-semibold text-gray-400 group-hover:text-gray-600">{item.returnDate}</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7">
                                    <div className="flex flex-col">
                                        <span className="text-base font-semibold text-primary-600 tracking-tight">{item.returnNo}</span>
                                        <span className="text-sm font-semibold text-gray-300">Ref: {item.deliveryNo}</span>
                                    </div>
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7">
                                    <div className="flex flex-col">
                                        <span className="text-base font-semibold text-gray-700 leading-tight">{item.customerName}</span>
                                        <span className="text-xs text-gray-400 font-medium">({item.customerId})</span>
                                    </div>
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7">
                                    <div className="flex flex-col">
                                        <span className="text-base font-semibold text-gray-700 leading-tight">{item.productName}</span>
                                        <span className="text-xs text-gray-400 font-medium">{item.productCode}</span>
                                    </div>
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-right text-base font-semibold text-gray-600">{item.qty}</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-right text-lg font-bold text-primary-600">{item.amount.toLocaleString()} บาท</td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-center">
                                    <span className="px-4 py-2 rounded-xl text-sm font-semibold bg-gray-100 text-gray-500 border border-gray-200/50">
                                        {item.staffName}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
};

export default ReturnExchangeReportTable;
