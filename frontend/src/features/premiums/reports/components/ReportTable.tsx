import { SectionTitle } from '@/components';
/**
 * คอมโพเนนต์ตารางแสดงผลแบบทั่วไป (General Report Table)
 * สำหรับใช้งานแสดงข้อมูลในแม่แบบรายงานต่างๆ ตามประเภทที่กำหนด (Audit/Sales/Non-moving)
 */
import React from 'react';
import { TbFileDescription, TbChevronDown, TbPlus, TbEdit, TbTrash, TbFileText, TbBox } from 'react-icons/tb';
import { AuditRecord } from '../uiReportData';

interface ReportTableProps {
    type: string;
    data: AuditRecord[];
}

const getActionBadge = (action: AuditRecord['action']) => {
    const styles = {
        add: 'bg-primary-50 text-primary-600 border-primary-100',
        edit: 'bg-primary-100 text-primary-700 border-primary-200',
        delete: 'bg-rose-50 text-rose-600 border-rose-100',
        transfer: 'bg-primary-50 text-primary-600 border-primary-100',
        sale: 'bg-primary-600 text-white border-primary-600'
    };
    const icons = {
        add: <TbPlus size={14} />,
        edit: <TbEdit size={14} />,
        delete: <TbTrash size={14} />,
        transfer: <TbFileText size={14} />,
        sale: <TbBox size={14} />
    };
    const labels = {
        add: 'เพิ่มข้อมูล',
        edit: 'แก้ไข',
        delete: 'ลบ',
        transfer: 'โอนย้าย',
        sale: 'ขายออก'
    };
    return (
        <span className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border text-sm font-semibold ${styles[action]}`}>
            {icons[action]} {labels[action]}
        </span>
    );
};

const ReportTable: React.FC<ReportTableProps> = ({ type, data }) => {
    return (
        <section className="rounded-2xl sm:rounded-[2rem] lg:rounded-[40px] border border-gray-100 bg-white shadow-xl shadow-gray-200/50 overflow-hidden">
            <div className="p-4 sm:p-6 lg:p-8 border-b border-gray-50 bg-gray-50/30 flex justify-between items-center">
                <SectionTitle as="h3" className="text-xl font-semibold text-gray-800 flex items-center gap-4">
                    <div className="p-2 bg-white rounded-xl shadow-sm">
                        <TbFileDescription size={24} className="text-primary-600" />
                    </div>
                    {type === 'non-moving' ? 'รายการสินค้าที่ไม่มีการเคลื่อนไหว (Aging Report)' : 
                     type === 'stock-balance' ? 'รายการสินค้าคงเหลือแยกตามคลัง (Stock Balance)' :
                     'รายละเอียดประวัติการทำรายการ (Audit Trail)'}
                </SectionTitle>
                <span className="px-5 py-2 bg-primary-50 text-primary-700 rounded-2xl text-sm font-semibold border border-primary-100">
                    {data.length} รายการพบ
                </span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50/30 text-gray-400">
                        <tr>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">
                                {type === 'non-moving' || type === 'stock-balance' ? 'รหัสสินค้า (SKU)' : 'วัน-เวลา'}
                            </th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">
                                {type === 'non-moving' || type === 'stock-balance' ? 'ชื่อรายการ' : 'ผู้จัดการ / ผู้แก้ไข'}
                            </th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-center">ประเภท</th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">
                                {type === 'non-moving' ? 'การเคลื่อนไหวล่าสุด' : 
                                 type === 'stock-balance' ? 'รุ่น / กลุ่ม' :
                                 'เป้าหมาย (SKU)'}
                            </th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100">
                                {type === 'non-moving' ? 'คลังที่เก็บอยู่' : 
                                 type === 'stock-balance' ? 'หน่วยนับ' :
                                 'รายละเอียดการเปลี่ยนแปลง'}
                            </th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-right">
                                {type === 'non-moving' ? 'จำนวนวันที่นิ่ง (Idle)' : 
                                 type === 'stock-balance' ? 'ยอดคงเหลือ (Balance)' :
                                 'จำนวน'}
                            </th>
                            <th className="px-3 py-3 sm:px-5 sm:py-4 lg:px-8 lg:py-6 text-sm font-semibold text-gray-400 border-b border-gray-100 text-center">
                                {type === 'sales' ? 'ขายออกจากคลัง' : 
                                 type === 'stock-balance' ? 'รหัสสาขา' :
                                 'คลัง'}
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {data.map((record) => (
                            <tr key={record.id} className="hover:bg-primary-50/20 transition-all group cursor-pointer">
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm font-semibold text-gray-400 group-hover:text-gray-600 transition-colors">
                                    {type === 'non-moving' || type === 'stock-balance' ? <span className="text-primary-600 font-semibold">{record.target}</span> : record.date}
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7">
                                    {type === 'non-moving' || type === 'stock-balance' ? (
                                        <span className="text-base font-semibold text-gray-700 leading-tight">{record.details}</span>
                                    ) : (
                                        <div className="flex items-center gap-4">
                                            <div className="w-11 h-11 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-400 font-semibold group-hover:bg-primary-600 group-hover:text-primary-text transition-all shadow-sm">
                                                {record.operator.charAt(0)}
                                            </div>
                                            <span className="text-base font-semibold text-gray-700 group-hover:text-primary-700 transition-colors">{record.operator}</span>
                                        </div>
                                    )}
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-center">
                                    <div className="flex justify-center">
                                        {getActionBadge(record.action)}
                                    </div>
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 font-semibold text-primary-600 text-base">
                                    {type === 'non-moving' ? record.lastActive :
                                     type === 'stock-balance' ? (Number(record.id) % 2 === 0 ? 'DP / เครื่องสำรองไฟ' : 'DP / -') :
                                     record.target}
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-sm font-semibold text-gray-500 leading-relaxed max-w-xs">
                                    {type === 'non-moving' ? record.location :
                                     type === 'stock-balance' ? (Number(record.id) % 2 === 0 ? 'กล่อง' : 'ก้อน') :
                                     record.details}
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-right">
                                    {type === 'non-moving' ? (
                                        <span className={`text-xl font-bold ${record.daysIdle! >= 30 ? 'text-rose-500' : 'text-amber-500'}`}>
                                            {record.daysIdle} วัน
                                        </span>
                                    ) : (
                                        record.amount !== undefined ? (
                                            <span className={`text-xl font-bold ${record.amount > 0 ? 'text-primary-500' : 'text-rose-500'}`}>
                                                {record.amount > 0 ? `+${record.amount}` : record.amount}
                                            </span>
                                        ) : (
                                            <span className="text-gray-300 font-semibold">-</span>
                                        )
                                    )}
                                </td>
                                <td className="px-3 py-4 sm:px-5 sm:py-5 lg:px-8 lg:py-7 text-center">
                                    <span className={`inline-block px-4 py-2 rounded-xl text-sm font-semibold ${type === 'sales' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'bg-gray-100 text-gray-500 border border-gray-200/50'}`}>
                                        {record.location}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="p-10 border-t border-gray-50 bg-gray-50/20 text-center">
                <button className="group flex items-center gap-3 mx-auto px-4 py-2.5 sm:px-6 lg:px-8 lg:py-3 bg-white border border-gray-100 rounded-2xl text-sm font-semibold text-gray-400 hover:text-primary-600 hover:border-primary-100 transition-all shadow-sm">
                    {type === 'non-moving' ? 'ดูสินค้าที่ไม่เคลื่อนไหวเพิ่มเติม' : 'ดูข้อมูลเพิ่มเติมทั้งหมด (LOAD MORE)'}
                    <TbChevronDown className="group-hover:translate-y-0.5 transition-transform" />
                </button>
            </div>
        </section>
    );
};

export default ReportTable;
