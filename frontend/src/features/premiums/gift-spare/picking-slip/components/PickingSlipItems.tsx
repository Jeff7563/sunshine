
import React from 'react';
import { TbLayoutGrid, TbPlus, TbTrash, TbEdit } from 'react-icons/tb';
import { DashboardMainTable, SectionTitle, BodyText } from '@/features/premiums/components';
import { PickingSlipItem } from '../constants';

interface PickingSlipItemsProps {
    items: PickingSlipItem[];
    onAddItem: () => void;
    onRemoveItem: (id: string) => void;
}

const PickingSlipItems: React.FC<PickingSlipItemsProps> = ({
    items,
    onAddItem,
    onRemoveItem
}) => {
    const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
    const totalDiscount = items.reduce((sum, item) => sum + item.discount, 0);
    const netTotal = items.reduce((sum, item) => sum + item.total, 0);

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="flex flex-col gap-6 p-8 border-b border-slate-100 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start gap-4">
                        <div className="w-14 h-14 rounded-3xl bg-primary-50 text-primary-600 flex items-center justify-center shadow-inner">
                            <TbLayoutGrid size={26} />
                        </div>
                        <div>
                            <SectionTitle className="text-xl font-bold text-slate-900 tracking-tight">
                                รายการจ่ายสินค้า
                            </SectionTitle>
                            <BodyText className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">
                                ตรวจสอบและจัดการรายละเอียดรายการสินค้าในใบจ่าย
                            </BodyText>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onAddItem}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-primary-text rounded-xl font-bold text-sm hover:bg-primary-700 transition-all shadow-lg shadow-primary-100"
                    >
                        <TbPlus size={18} /> เพิ่มรายการเบ็ดเตล็ด
                    </button>
                </div>

                <DashboardMainTable
                    title="ตารางรายการสินค้า"
                    subtitle="ITEMIZED PICKING LIST"
                    icon={TbLayoutGrid}
                    isWhiteHeader={false}
                    data={items}
                    emptyMessage="ยังไม่มีรายการสินค้า กรุณาเพิ่มรายการเพื่อดำเนินการต่อ"
                    columns={[
                        {
                            header: 'ลำดับ',
                            render: (_item, index) => <span className="text-slate-200 font-bold">{index + 1}</span>,
                            width: '70px',
                            align: 'center',
                        },
                        {
                            header: 'รหัส / รายการสินค้า',
                            render: (item: PickingSlipItem) => (
                                <div>
                                    <div className="text-primary-300 font-bold text-sm">{item.code}</div>
                                    <div className="text-slate-300 text-xs font-semibold mt-0.5">{item.name}</div>
                                </div>
                            ),
                        },
                        {
                            header: 'จำนวน',
                            render: (item: PickingSlipItem) => (
                                <span className="font-bold text-white">
                                    {item.qty} <span className="text-slate-300 text-xs">{item.unit}</span>
                                </span>
                            ),
                            align: 'center',
                            width: '100px',
                        },
                        {
                            header: 'ราคา/หน่วย',
                            render: (item: PickingSlipItem) => (
                                <span className="text-slate-300 font-bold">฿{item.price.toLocaleString()}</span>
                            ),
                            align: 'right',
                            width: '120px',
                        },
                        {
                            header: 'ส่วนลด',
                            render: (item: PickingSlipItem) => (
                                <span className={item.discount > 0 ? 'text-rose-400 font-bold' : 'text-slate-500'}>
                                    {item.discount > 0 ? `-${item.discount.toLocaleString()}` : '-'}
                                </span>
                            ),
                            align: 'right',
                            width: '100px',
                        },
                        {
                            header: 'ยอดรวม',
                            render: (item: PickingSlipItem) => (
                                <span className="font-bold text-primary-300">฿{item.total.toLocaleString()}</span>
                            ),
                            align: 'right',
                            width: '120px',
                        },
                        {
                            header: 'จัดการ',
                            render: (item: PickingSlipItem) => (
                                <div className="flex items-center justify-center gap-2">
                                    <button className="p-2 text-slate-300 hover:text-primary-300 transition-all rounded-lg" title="แก้ไข">
                                        <TbEdit size={18} />
                                    </button>
                                    <button onClick={() => onRemoveItem(item.id)} className="p-2 text-slate-300 hover:text-rose-400 transition-all rounded-lg" title="ลบ">
                                        <TbTrash size={18} />
                                    </button>
                                </div>
                            ),
                            align: 'center',
                            width: '100px',
                        }
                    ]}
                    headerActions={
                        <button
                            type="button"
                            onClick={onAddItem}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-500 text-primary-text rounded-xl text-sm font-bold hover:bg-primary-600 transition-all shadow-sm"
                        >
                            <TbPlus size={16} /> เพิ่มรายการ
                        </button>
                    }
                    footer={
                        items.length > 0 ? (
                            <div className="bg-slate-950 text-white px-8 py-6 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                                <div className="flex flex-col gap-2">
                                    <span className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">จำนวนรวม</span>
                                    <span className="text-2xl font-black text-white">{totalQty} ชิ้น</span>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <span className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">ส่วนลดรวม</span>
                                    <span className="text-2xl font-black text-rose-400">฿{totalDiscount.toLocaleString()}</span>
                                </div>
                                <div className="flex flex-col gap-2 text-right">
                                    <span className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">มูลค่าสุทธิ</span>
                                    <span className="text-3xl font-black text-primary-300">฿{netTotal.toLocaleString()}</span>
                                </div>
                            </div>
                        ) : null
                    }
                />
            </div>
        </div>
    );
};

export default PickingSlipItems;
