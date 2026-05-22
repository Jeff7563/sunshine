import React from 'react';
import { TbLayoutGrid, TbPlus, TbX, TbCheck, TbSearch } from 'react-icons/tb';
import { DashboardMainTable } from '@/features/stock/components';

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
    return (
        <div id="items-table-section" className="space-y-6 animate-in fade-in duration-500 relative z-50">
            {/* Add Item Form (Inline) */}
            {showAddItem && (
                <div className="bg-white border border-slate-200 shadow-sm rounded-[2.5rem] p-8 animate-in slide-in-from-top-4 duration-300">
                    <h4 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
                        <TbPlus className="text-orange-500" size={24} /> เพิ่มรายการสินค้าที่เบิกใหม่
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                        <div className="md:col-span-5">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">ค้นหาสินค้า (รหัส / ชื่อ)</label>
                            <div className="relative">
                                <TbSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input type="text" className="w-full h-12 pl-12 pr-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-50 outline-none transition-all" placeholder="พิมพ์เพื่อค้นหาสินค้า..." autoFocus />
                            </div>
                        </div>
                        <div className="md:col-span-3">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">จำนวน (ชิ้น)</label>
                            <input type="number" min="1" className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold focus:bg-white focus:border-orange-500 focus:ring-4 focus:ring-orange-50 outline-none transition-all" placeholder="1" defaultValue="1" />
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
                                className="h-12 px-6 bg-orange-500 text-white rounded-2xl text-sm font-black hover:bg-black shadow-lg shadow-orange-200 transition-all flex-1 flex items-center justify-center gap-2"
                            >
                                <TbCheck size={18} /> บันทึก
                            </button>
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
                            className={`px-6 py-3 border rounded-xl font-black text-xs transition-all shadow-sm flex items-center gap-2 ${showAddItem ? 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-orange-600'}`}
                        >
                            {showAddItem ? <TbX size={16} /> : <TbPlus size={16} className="text-orange-500" />}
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
                                <span className="text-orange-600 font-black text-sm">{item.code}</span>
                                <span className="text-slate-400 text-xs font-semibold">{item.name}</span>
                            </div>
                        )
                    },
                    {
                        header: 'สต็อก', render: (item: any) => (
                            <span className={`font-black ${item.stock === 0 ? 'text-rose-500' : 'text-emerald-600'}`}>
                                {item.stock}
                            </span>
                        ), align: 'right'
                    },
                    { header: 'ยอดสั่ง', key: 'orderQty', align: 'right', className: 'text-slate-700' },
                    { header: 'ยอดรับ', key: 'receiveQty', align: 'right', className: 'text-slate-700' },
                    { header: 'Net', key: 'net', align: 'center', className: 'text-slate-400 font-black bg-slate-50/50' },
                    {
                        header: 'B/O', key: 'bo', render: (item: any) => (
                            <span className={`font-black ${item.bo === 'Y' ? 'text-rose-500 animate-pulse' : 'text-slate-300'}`}>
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
                                className="p-2 bg-slate-50 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all border border-slate-100"
                                title="เปลี่ยนสินค้า / จัดการ B/O"
                            >
                                <TbLayoutGrid size={16} />
                            </button>
                        ),
                        align: 'center'
                    }
                ]}
                footer={
                    <div className="bg-[#0f172a] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between text-white">
                        <div className="flex flex-col md:flex-row items-center gap-8 md:gap-16 w-full md:w-auto">
                            <div className="flex flex-col gap-2 text-center md:text-left">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ยอดรวมก่อนลด</span>
                                <span className="text-2xl font-black text-white">2,050.00 <span className="text-sm text-slate-600 ml-1">THB</span></span>
                            </div>
                            <div className="hidden md:block w-px h-12 bg-slate-800" />
                            <div className="flex flex-col gap-2 text-center md:text-left">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">ส่วนลดรวม</span>
                                <span className="text-2xl font-black text-rose-500">205.00 <span className="text-sm text-slate-600 ml-1">THB</span></span>
                            </div>
                        </div>
                        <div className="flex items-center md:items-end flex-col mt-8 md:mt-0 w-full md:w-auto p-6 md:p-0 bg-slate-800/50 md:bg-transparent rounded-3xl">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">ราคาสุทธิ (รวมภาษี)</span>
                            <div className="flex items-baseline gap-3">
                                <span className="text-5xl md:text-6xl font-black text-orange-500 leading-none tracking-tight">1,845.00</span>
                                <span className="text-2xl font-black text-orange-600 uppercase">THB</span>
                            </div>
                        </div>
                    </div>
                }
            />
        </div>
    );
};

export default WithdrawalItemsTable;
