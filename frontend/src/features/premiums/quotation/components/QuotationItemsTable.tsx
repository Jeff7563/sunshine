import { TbLayoutGrid, TbPlus, TbX, TbCheck, TbSearch } from 'react-icons/tb';
import { DashboardMainTable } from '@/features/premiums/components';
import type { QuotationItem } from '../QuotationPage';

interface QuotationItemsTableProps {
    items: QuotationItem[];
    showAddItem: boolean;
    setShowAddItem: (val: boolean) => void;
    onConfirmAddItem: () => void;
    onEditItem: (item: QuotationItem) => void;
    onDeleteItem: (id: number) => void;
    subTotal: number;
    vatAmount: number;
    discAmount: number;
    totalWithVat: number;
}

const QuotationItemsTable: React.FC<QuotationItemsTableProps> = ({
    items,
    showAddItem,
    setShowAddItem,
    onConfirmAddItem,
    onEditItem,
    onDeleteItem,
    subTotal,
    vatAmount,
    discAmount,
    totalWithVat,
}) => {
    const totalQty = items.reduce((sum, item) => sum + Number(item.qtyOrder || 0), 0);
    const totalBeforeDiscount = subTotal;
    const netBalance = totalBeforeDiscount - discAmount;

    return (
        <div id="items-table-section" className="space-y-6">
            {showAddItem && (
                <div className="border border-slate-200 rounded-2xl p-4 sm:p-6 lg:p-8 bg-white shadow-sm">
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
                            <span className="text-xl font-black text-slate-800">{totalQty.toLocaleString()} ชิ้น</span>
                        </div>
                        <div className="w-px h-10 bg-slate-200 hidden lg:block" />
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดรวมก่อนลด</span>
                            <span className="text-lg font-bold text-slate-700">฿{totalBeforeDiscount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ส่วนลดรวม</span>
                            <span className="text-lg font-bold text-rose-500">-฿{discAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ภาษีมูลค่าเพิ่ม</span>
                            <span className="text-lg font-bold text-slate-700">฿{vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ยอดคงเหลือ</span>
                            <span className="text-lg font-bold text-slate-700">฿{netBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                        <div className="w-px h-10 bg-slate-200 hidden xl:block" />
                        <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">ราคารวมภาษี</span>
                            <span className="text-2xl font-black text-primary-600">฿{totalWithVat.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                    </div>
                </div>
            )}

            <DashboardMainTable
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
                        render: (item: QuotationItem) => (
                            <div className="flex flex-col gap-1">
                                <span className="text-primary-600 font-black text-sm">{item.productCode || '-'}</span>
                                <span className="text-slate-400 text-xs font-semibold">{item.productName || '—'}</span>
                            </div>
                        )
                    },
                    {
                        header: 'สต็อก',
                        render: (item: QuotationItem) => (
                            <span className={`font-black ${(item.stock ?? 0) === 0 ? 'text-rose-500' : 'text-primary-600'}`}>
                                {item.stock ?? 0}
                            </span>
                        ),
                        align: 'right'
                    },
                    { header: 'ยอดสั่ง', key: 'qtyOrder', align: 'right', className: 'text-slate-700' },
                    { header: 'ยอดรับ', key: 'qtyReceive', align: 'right', className: 'text-slate-700' },
                    { header: 'Net', key: 'net', align: 'center', className: 'text-slate-400 font-black bg-slate-50/50' },
                    {
                        header: 'ราคา/หน่วย',
                        render: (item: QuotationItem) => (
                            <span className="text-slate-500 font-bold">
                                ฿{Number(item.pricePerUnit || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </span>
                        ),
                        align: 'right'
                    },
                    {
                        header: 'ราคาสุทธิ/หน่วย',
                        render: (item: QuotationItem) => (
                            <span className="text-slate-700 font-bold">
                                ฿{Number(item.netPricePerUnit || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </span>
                        ),
                        align: 'right'
                    },
                    {
                        header: 'รวมราคา',
                        render: (item: QuotationItem) => (
                            <span className="font-black text-primary-600">
                                ฿{Number(item.totalPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </span>
                        ),
                        align: 'right'
                    },
                    {
                        header: 'จัดการ',
                        render: (item: QuotationItem) => (
                            <div className="flex gap-2 justify-center">
                                <button
                                    type="button"
                                    onClick={() => onEditItem(item)}
                                    className="p-2 bg-slate-50 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all border border-slate-100"
                                    title="แก้ไขรายการ"
                                >
                                    <TbLayoutGrid size={16} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onDeleteItem(item.id)}
                                    className="p-2 bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all border border-slate-100"
                                    title="ลบรายการ"
                                >
                                    <TbX size={16} />
                                </button>
                            </div>
                        ),
                        align: 'center'
                    }
                ]}
                footer={null}
            />
        </div>
    );
};

export default QuotationItemsTable;
