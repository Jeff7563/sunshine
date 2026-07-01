/**
 * Component "ตารางรายการสต๊อก" (Stock Table)
 * ทำหน้าที่แสดงข้อมูลสินค้าคงคลังทั้งหมดในรูปแบบตาราง (Data Table)
 * รองรับฟังก์ชัน:
 * 1. การแบ่งหน้า (Pagination) และการเรียงลำดับ/ค้นหาข้อมูล
 * 2. การอัปเดตสถานะสต๊อก (เช่น เติมสต๊อก, เลิกผลิต)
 * 3. การ Export ข้อมูลและสั่งพิมพ์รายงาน (Print)
 * 4. การสรุปมูลค่ารวมของสินค้าในหน้าต่างท้ายตาราง
 */
import React from 'react';
import { 
    TbBox, TbSearch, TbDownload, TbPrinter 
} from 'react-icons/tb';
import { DashboardMainTable } from '@/features/premiums/components';
import { GiftStockItem, STATUS_CONFIG } from '@/regionAPI/pr/pageHooks/gift-spare_stock/constants';

interface StockTableProps {
    data: GiftStockItem[];
    pageSize: number;
    onPageSizeChange: (size: number) => void;
    search: string;
    onSearchChange: (val: string) => void;
    showDiscontinued: boolean;
    onToggleDiscontinued: (val: boolean) => void;
    onExport: () => void;
    onStatusChange: (id: number, newStatus: string) => void;
    getDaysSince: (dateString: string) => number;
}

const StockTable: React.FC<StockTableProps> = ({
    data, pageSize, onPageSizeChange, search, onSearchChange, 
    showDiscontinued, onToggleDiscontinued, onExport, onStatusChange,
    getDaysSince
}) => {
    const [currentPage, setCurrentPage] = React.useState(1);

    // Reset to page 1 when search or filters change
    React.useEffect(() => {
        setCurrentPage(1);
    }, [search, showDiscontinued, pageSize]);

    const startIndex = (currentPage - 1) * pageSize;
    const paginatedData = data.slice(startIndex, startIndex + pageSize);

    const handlePrint = () => {
        window.print();
    };

    return (
        <DashboardMainTable
            title="รายการสต๊อกปัจจุบัน"
            subtitle="Premium Inventory Status"
            icon={TbBox}
            data={paginatedData}
            columns={[
                { 
                    header: 'รหัส', 
                    key: 'code', 
                    className: 'text-primary-600 group-hover:underline',
                    width: '120px'
                },
                { 
                    header: 'รายการสินค้า', 
                    render: (item: GiftStockItem) => (
                        <div className="flex flex-col">
                            <span className="text-sm font-semibold text-gray-800 mb-1">{item.name}</span>
                            <span className="text-[11px] font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded border border-gray-100 w-fit">สัญญา: {item.contractNo}</span>
                        </div>
                    ),
                    width: '250px'
                },
                { 
                    header: 'ประเภท', 
                    render: (item: GiftStockItem) => (
                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold border shadow-sm ${item.category === 'ของแถม' ? 'bg-primary-50 text-primary-600 border-primary-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                            {item.category}
                        </span>
                    ),
                    align: 'center'
                },
                { header: 'คงเหลือ', key: 'stock', align: 'right' },
                { header: 'ค้างจ่าย', key: 'pendingQty', align: 'right', className: 'text-red-500' },
                { header: 'จอง', key: 'reservedQty', align: 'right', className: 'text-gray-400' },
                { 
                    header: 'ทุน/หน่วย', 
                    render: (item: GiftStockItem) => (
                        <div className="flex flex-col items-end gap-0.5">
                            <span className="text-[10px] font-bold text-gray-300 uppercase">Unit Cost</span>
                            <span>{item.unitPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                        </div>
                    ),
                    align: 'right'
                },
                { 
                    header: 'ราคาขาย', 
                    render: (item: GiftStockItem) => (
                        <div className="flex flex-col items-end gap-0.5">
                            <span className="text-[10px] font-bold text-primary-400 uppercase">Sell Price</span>
                            <span className="text-primary-600">{item.sellPrice.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                        </div>
                    ),
                    align: 'right'
                },
                { 
                    header: 'มูลค่ารวม', 
                    render: (item: GiftStockItem) => (
                        <span className={`font-bold ${ item.stock === 0 ? 'text-gray-300' : 'text-primary-600' }`}>
                            {(item.stock * item.sellPrice).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                        </span>
                    ),
                    align: 'right'
                },
                { 
                    header: 'อัปเดตล่าสุด', 
                    render: (item: GiftStockItem) => {
                        const days = getDaysSince(item.lastMovementDate);
                        return (
                            <div className="flex flex-col items-center">
                                <span className="text-gray-500">{item.lastMovementDate}</span>
                                <span className={`text-[10px] font-bold ${days > 90 ? 'text-rose-500' : 'text-gray-400'}`}>
                                    {days === 0 ? 'วันนี้' : `${days} วันที่แล้ว`}
                                </span>
                            </div>
                        );
                    },
                    align: 'center' 
                },
                { 
                    header: 'สถานะสต๊อก', 
                    render: (item: GiftStockItem) => {
                        const cfg = (STATUS_CONFIG[item.recommendation] ?? STATUS_CONFIG['normal'])!;
                        return (
                            <div className="relative inline-flex items-center">
                                <span className={`absolute left-2.5 w-2 h-2 rounded-full ${cfg.dot} pointer-events-none z-10`} />
                                <select
                                    value={item.recommendation}
                                    onChange={(e) => onStatusChange(item.id, e.target.value)}
                                    onClick={(e) => e.stopPropagation()}
                                    className={`pl-7 pr-6 py-1.5 rounded-full text-[11px] font-normal border appearance-none cursor-pointer outline-none transition-all ${cfg.bg} ${cfg.text} ${cfg.border} hover:opacity-80 shadow-sm`}
                                >
                                    <option value="should_order">เติมสต๊อก</option>
                                    <option value="normal">ปกติ</option>
                                    <option value="discontinued">เลิกผลิต</option>
                                </select>
                            </div>
                        );
                    },
                    align: 'center'
                }
            ]}
            headerActions={
                <div className="flex flex-col md:flex-row items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer group bg-white px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 transition-all shadow-sm">
                        <input type="checkbox" checked={showDiscontinued} onChange={(e) => onToggleDiscontinued(e.target.checked)} className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500/20" />
                        <span className="text-sm font-semibold text-gray-700">แสดงสินค้าเลิกผลิต</span>
                    </label>

                    <div className="relative group w-full md:w-64">
                        <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors" size={18} />
                        <input
                            value={search}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="ค้นหารหัส, ชื่อสินค้า..."
                            className="text-sm font-normal w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-900 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 outline-none shadow-sm transition-all"
                        />
                    </div>

                    <div className="flex items-center bg-white rounded-xl p-1.5 border border-gray-200 shadow-sm shrink-0">
                        <button onClick={onExport} className="p-2 hover:bg-gray-50 rounded-lg text-gray-500 hover:text-primary-600 transition-all active:scale-90" title="Export Excel"><TbDownload size={20} /></button>
                        <div className="w-px h-4 bg-gray-200 mx-1.5" />
                        <button onClick={handlePrint} className="p-2 hover:bg-gray-50 rounded-lg text-gray-500 hover:text-blue-600 transition-all active:scale-90" title="Print Report"><TbPrinter size={20} /></button>
                    </div>
                </div>
            }
            isWhiteHeader={true}
            pagination={{
                currentPage: currentPage,
                totalItems: data.length,
                pageSize: pageSize,
                onPageChange: (p: number) => setCurrentPage(p), 
                onPageSizeChange: (s: number) => onPageSizeChange(s),
                pageSizeOptions: [5, 10, 25, 50, 100]
            }}
            footer={
                <div className="bg-gray-50/80 px-8 py-6 flex flex-wrap gap-6 items-center justify-between border-t border-gray-200">
                    <div className="flex items-center gap-8 md:gap-12 flex-wrap">
                        <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">รายการทั้งหมด</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-2xl md:text-3xl font-black text-gray-800">{data.length}</span>
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">SKU</span>
                            </div>
                        </div>
                        <div className="hidden md:block w-px h-10 bg-gray-200" />
                        <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">จำนวนสต๊อกรวม</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-2xl md:text-3xl font-black text-primary-600">{data.reduce((s: number, i: GiftStockItem) => s + i.stock, 0).toLocaleString()}</span>
                                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">ชิ้น</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 w-full md:w-auto mt-4 md:mt-0">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">มูลค่ารวม (ราคาขาย)</span>
                        <div className="flex items-baseline gap-2">
                            <span className="text-2xl md:text-3xl font-black text-primary-600">
                                {data.reduce((s: number, i: GiftStockItem) => s + (i.stock * i.sellPrice), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                            </span>
                            <span className="text-lg md:text-xl font-bold text-primary-600">฿</span>
                        </div>
                    </div>
                </div>
            }
        />
    );
};

export default StockTable;
