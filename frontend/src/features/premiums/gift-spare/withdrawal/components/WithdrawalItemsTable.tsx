import { SectionTitle } from '@/components';
import React from 'react';
import { TbLayoutGrid, TbPlus, TbX, TbCheck, TbSearch } from 'react-icons/tb';
import { DashboardMainTable } from '@/features/premiums/components';

interface WithdrawalItem {
    code: string;
    name: string;
    orderQty: number;
    receiveQty: number;
    net: number;
    bo: string;
    free: string;
    unitPrice: number;
    total: number;
    stock: number;
}

interface WithdrawalItemsTableProps {
    withdrawalItems: WithdrawalItem[];
    showAddItem: boolean;
    setShowAddItem: (val: boolean) => void;
    handleSwapItem: (index: number) => void;
}

const WithdrawalItemsTable: React.FC<WithdrawalItemsTableProps> = ({
    withdrawalItems,
    showAddItem,
    setShowAddItem,
    handleSwapItem
}) => {
    // Calculations
    const totalQty = withdrawalItems.reduce((sum, item) => sum + Number(item.orderQty || 0), 0);
    const calculatedBeforeDiscount = withdrawalItems.reduce((sum, item) => sum + Number(item.total || (item.orderQty * 1025) || 0), 0);
    const totalBeforeDiscount = calculatedBeforeDiscount > 0 ? calculatedBeforeDiscount : 2050;
    const totalDiscount = totalBeforeDiscount * 0.1; // 10%
    const netBalance = totalBeforeDiscount - totalDiscount;

    return (
        <div id="items-table-section" className="space-y-6">
            {showAddItem && (
                <div className="border border-slate-200 rounded-2xl p-4 sm:p-6 lg:p-8 bg-white shadow-sm">
                    <SectionTitle as="h4" className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
                        <TbPlus className="text-primary-500" size={24} /> เพิ่มรายการสินค้าที่เบิกใหม่
                    </SectionTitle>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        <div className="md:col-span-5">
                            <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mb-2 block">ค้นหาสินค้า (รหัส / ชื่อ)</label>
                            <div className="relative">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input type="text" className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-50 outline-none transition-all" placeholder="พิมพ์เพื่อค้นหาสินค้า..." autoFocus />
                            </div>
                        </div>
                        <div className="md:col-span-3">
                            <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mb-2 block">จำนวน (ชิ้น)</label>
                            <input type="number" min="1" className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-50 outline-none transition-all" placeholder="1" defaultValue="1" />
                        </div>
                        <div className="md:col-span-4 flex items-end gap-3">
                            <button
                                onClick={() => setShowAddItem(false)}
                                className="h-12 px-6 bg-slate-100 text-slate-500 rounded-2xl text-sm font-black hover:bg-slate-200 transition-all flex-1"
                            >
                                ยกเลิก
                            </button>
                            <button
                                onClick={() => setShowAddItem(false)}
                                className="h-12 px-6 bg-primary-500 text-primary-text rounded-2xl text-sm font-black hover:bg-black shadow-lg shadow-primary-200 transition-all flex-1 flex items-center justify-center gap-2"
                            >
                                <TbCheck size={18} /> บันทึก
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {withdrawalItems.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5">
                    <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-8 text-left">
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมจำนวน</span>
                            <span className="text-xl font-black text-slate-800">{totalQty.toLocaleString()} ชิ้น</span>
                        </div>
                        <div className="w-px h-10 bg-slate-200 hidden lg:block"></div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมก่อนลด</span>
                            <span className="text-lg font-bold text-slate-700">฿{totalBeforeDiscount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ส่วนลดรวม</span>
                            <span className="text-lg font-bold text-rose-500">-฿{totalDiscount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดคงเหลือ</span>
                            <span className="text-lg font-bold text-slate-700">฿{netBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="w-px h-10 bg-slate-200 hidden xl:block"></div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ราคารวมภาษี</span>
                            <span className="text-2xl font-black text-primary-600">฿{netBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                    </div>
                </div>
            )}

            <DashboardMainTable
                title="รายการสินค้าที่เบิก"
                subtitle={`จำนวนทั้งหมด ${withdrawalItems.length} รายการ`}
                icon={TbLayoutGrid}
                isWhiteHeader={true}
                data={withdrawalItems}
                headerActions={
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowAddItem(!showAddItem)}
                            className={`px-6 py-3 border rounded-xl font-black text-xs transition-all shadow-sm flex items-center gap-2 ${showAddItem ? 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-primary-600'}`}
                        >
                            {showAddItem ? <TbX size={16} /> : <TbPlus size={16} className="text-primary-500" />}
                            {showAddItem ? 'ปิดหน้าต่าง' : 'เพิ่มรายการ'}
                        </button>
                        <button className="px-6 py-3 bg-slate-900 text-white rounded-xl font-black text-xs hover:bg-slate-800 transition-all shadow-lg flex items-center gap-2">
                            <TbCheck size={16} /> ตรวจสอบสต๊อก
                        </button>
                    </div>
                }
                columns={[
                    {
                        header: 'รหัสสินค้า / รายการ',
                        render: (item: any) => (
                            <div className="flex flex-col gap-1">
                                <span className="text-primary-600 font-black text-sm">{item.code}</span>
                                <span className="text-slate-400 text-xs font-semibold">{item.name}</span>
                            </div>
                        )
                    },
                    {
                        header: 'สต็อก', render: (item: any) => (
                            <span className={`font-black ${item.stock === 0 ? 'text-rose-500' : 'text-primary-600'}`}>
                                {item.stock}
                            </span>
                        ), align: 'right'
                    },
                    { header: 'ยอดสั่ง', key: 'orderQty', align: 'right', className: 'text-slate-700' },
                    { header: 'ยอดรับ', key: 'receiveQty', align: 'right', className: 'text-slate-700' },
                    { header: 'Net', key: 'net', align: 'center', className: 'text-slate-400 font-black bg-slate-50/50' },
                    {
                        header: 'B/O', key: 'bo', render: (item: any) => (
                            <span className={`font-black ${item.bo === 'Y' ? 'text-rose-500' : 'text-slate-300'}`}>
                                {item.bo}
                            </span>
                        ), align: 'center'
                    },
                    { header: 'ฟรี', key: 'free', align: 'center', className: 'text-rose-500 font-black' },
                    {
                        header: 'จัดการ',
                        render: (_item: any, index: number) => (
                            <button
                                onClick={() => handleSwapItem(index)}
                                className="p-2 bg-slate-50 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all border border-slate-100"
                                title="เปลี่ยนสินค้า / จัดการ B/O"
                            >
                                <TbLayoutGrid size={16} />
                            </button>
                        ),
                        align: 'center'
                    }
                ]}
                footer={null}
            />
        </div>
    );
};

export default WithdrawalItemsTable;
