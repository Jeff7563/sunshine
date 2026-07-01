import { SectionTitle } from '@/components';
import React from 'react';
import { TbLayoutGrid, TbPlus, TbX, TbCheck, TbSearch, TbTrash } from 'react-icons/tb';
import { DashboardMainTable } from '@/features/premiums/components';
import { ServiceReturnItem } from '@/regionAPI/pr/pageHooks/gift-spare_service-return/constants';

interface ServiceReturnItemsProps {
    items: ServiceReturnItem[];
    showAddItem: boolean;
    setShowAddItem: (val: boolean) => void;
    onConfirmAddItem: () => void;
    onRemoveItem: (id: string) => void;
    vatRate: number;
    vatType: 'inc' | 'ex';
}

const ServiceReturnItems: React.FC<ServiceReturnItemsProps> = ({
    items,
    showAddItem,
    setShowAddItem,
    onConfirmAddItem,
    onRemoveItem,
    vatRate,
    vatType,
}) => {
    const totalReturnQty = items.reduce((sum, item) => sum + Number(item.returnQty || 0), 0);
    const totalBeforeDiscount = items.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0);
    const totalDiscount = items.reduce(
        (sum, item) => sum + Number(item.returnQty || 0) * Number(item.unitPrice || 0) * (Number(item.discountPercent || 0) / 100),
        0
    );
    const productValue = totalBeforeDiscount;
    const netBalance = productValue - totalDiscount;

    let calculatedVat = 0;
    let grandTotal = netBalance;
    if (vatType === 'inc') {
        const base = netBalance * 100 / (100 + vatRate);
        calculatedVat = netBalance - base;
        grandTotal = netBalance;
    } else {
        calculatedVat = netBalance * vatRate / 100;
        grandTotal = netBalance + calculatedVat;
    }

    return (
        <div id="items-table-section" className="space-y-6">
            {showAddItem && (
                <div className="border border-slate-200 rounded-2xl p-4 sm:p-6 lg:p-8 bg-white shadow-sm">
                    <SectionTitle as="h4" className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
                        <TbPlus className="text-primary-500" size={24} /> เพิ่มรายการสินค้าที่คืนใหม่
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
                            <label className="text-[10px] font-medium text-slate-400 uppercase tracking-widest mb-2 block">จำนวนคืน (ชิ้น)</label>
                            <input type="number" min="1" className="w-full h-12 px-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal focus:bg-white focus:border-primary-500 focus:ring-4 focus:ring-primary-50 outline-none transition-all" placeholder="1" defaultValue="1" />
                        </div>
                        <div className="md:col-span-4 flex items-end gap-3">
                            <button
                                type="button"
                                onClick={() => setShowAddItem(false)}
                                className="h-12 px-6 bg-slate-100 text-slate-500 rounded-2xl text-sm font-black hover:bg-slate-200 transition-all flex-1"
                            >
                                ยกเลิก
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    onConfirmAddItem();
                                    setShowAddItem(false);
                                }}
                                className="h-12 px-6 bg-primary-500 text-white rounded-2xl text-sm font-black hover:bg-primary-600 shadow-lg shadow-primary-200 transition-all flex-1 flex items-center justify-center gap-2"
                            >
                                <TbCheck size={18} /> บันทึก
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {items.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5">
                    <div className="flex flex-wrap items-center justify-between gap-y-4 gap-x-8 text-left">
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมจำนวน</span>
                            <span className="text-xl font-black text-slate-800">{totalReturnQty.toLocaleString()} ชิ้น</span>
                        </div>
                        <div className="w-px h-10 bg-slate-200 hidden lg:block" />
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมก่อนลด</span>
                            <span className="text-lg font-bold text-slate-700">฿{productValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ส่วนลดรวม</span>
                            <span className="text-lg font-bold text-rose-500">-฿{totalDiscount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ภาษีมูลค่าเพิ่ม</span>
                            <span className="text-lg font-bold text-slate-700">฿{calculatedVat.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="w-px h-10 bg-slate-200 hidden xl:block" />
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ราคารวมภาษี</span>
                            <span className="text-2xl font-black text-primary-600">฿{grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                    </div>
                </div>
            )}

            <DashboardMainTable
                title="รายการสินค้าที่คืน"
                subtitle={`จำนวนทั้งหมด ${items.length} รายการ`}
                icon={TbLayoutGrid}
                isWhiteHeader={true}
                data={items}
                emptyMessage="ยังไม่มีรายการสินค้า กรุณาเพิ่มรายการเพื่อดำเนินการต่อ"
                headerActions={
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => setShowAddItem(!showAddItem)}
                            className={`px-6 py-3 border rounded-xl font-black text-xs transition-all shadow-sm flex items-center gap-2 ${showAddItem ? 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-primary-600'}`}
                        >
                            {showAddItem ? <TbX size={16} /> : <TbPlus size={16} className="text-primary-500" />}
                            {showAddItem ? 'ปิดหน้าต่าง' : 'เพิ่มรายการ'}
                        </button>
                        <button type="button" className="px-6 py-3 bg-slate-900 text-white rounded-xl font-black text-xs hover:bg-slate-800 transition-all shadow-lg flex items-center gap-2">
                            <TbCheck size={16} /> ตรวจสอบสต๊อก
                        </button>
                    </div>
                }
                columns={[
                    {
                        header: 'รหัสสินค้า / รายการ',
                        render: (item: ServiceReturnItem) => (
                            <div className="flex flex-col gap-1">
                                <span className="text-primary-600 font-black text-sm">{item.code || '-'}</span>
                                <span className="text-slate-400 text-xs font-semibold">{item.name || '—'}</span>
                            </div>
                        )
                    },
                    {
                        header: 'สต็อก',
                        render: (item: ServiceReturnItem) => (
                            <span className={`font-black ${item.stock === 0 ? 'text-rose-500' : 'text-primary-600'}`}>
                                {item.stock ?? 0}
                            </span>
                        ),
                        align: 'right'
                    },
                    { header: 'ยอดเบิก', key: 'reqQty', align: 'right', className: 'text-slate-700' },
                    { header: 'ยอดคืน', key: 'returnQty', align: 'right', className: 'text-slate-900 font-black' },
                    { header: 'Net', key: 'net', align: 'center', className: 'text-slate-400 font-black bg-slate-50/50' },
                    {
                        header: 'ราคา/หน่วย',
                        render: (item: ServiceReturnItem) => (
                            <span className="text-slate-500 font-bold">
                                ฿{Number(item.unitPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </span>
                        ),
                        align: 'right'
                    },
                    {
                        header: '% ส่วนลด',
                        render: (item: ServiceReturnItem) => (
                            <span className="text-rose-500 font-black">{item.discountPercent}%</span>
                        ),
                        align: 'right'
                    },
                    {
                        header: 'รวมเงิน',
                        render: (item: ServiceReturnItem) => (
                            <span className="font-black text-primary-600">
                                ฿{Number(item.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </span>
                        ),
                        align: 'right'
                    },
                    {
                        header: 'จัดการ',
                        render: (item: ServiceReturnItem) => (
                            <button
                                type="button"
                                onClick={() => onRemoveItem(item.id)}
                                className="p-2 bg-slate-50 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all border border-slate-100"
                                title="ลบรายการ"
                            >
                                <TbTrash size={16} />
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

export default ServiceReturnItems;
