/**
 * รายการสินค้าระหว่างทาง — ใช้ DashboardMainTable แบบหน้ารับสินค้า
 */
import React from 'react';
import { TbTruckDelivery, TbDownload } from 'react-icons/tb';
import { DashboardMainTable, SearchBar } from '@/features/premiums/components';

export interface TrackingInTransitRow {
    id?: string | number;
    transfer_code: string;
    transfer_date: string;
    transfer_type: string;
    from_name: string;
    to_name: string;
    qty: number;
}

interface TrackingInTransitProps {
    rows: TrackingInTransitRow[];
    search: string;
    setSearch: (val: string) => void;
    onExport: () => void;
}

const TrackingInTransit: React.FC<TrackingInTransitProps> = ({
    rows, search, setSearch, onExport
}) => {
    const filteredRows = rows.filter(r =>
        r.transfer_code.toLowerCase().includes(search.toLowerCase()) ||
        r.from_name.toLowerCase().includes(search.toLowerCase()) ||
        r.to_name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <DashboardMainTable<TrackingInTransitRow>
            title="รายการสินค้าระหว่างทาง"
            subtitle="IN-TRANSIT & TRANSFER TRACKING"
            icon={TbTruckDelivery}
            data={filteredRows}
            emptyMessage="ไม่พบรายการสินค้าระหว่างทางที่กำลังค้นหา"
            columns={[
                {
                    header: 'เลขที่โอน / ใบส่งของ',
                    key: 'transfer_code',
                    className: 'text-primary-600 font-bold',
                    width: '200px',
                },
                { header: 'วันที่โอน', key: 'transfer_date', width: '140px' },
                {
                    header: 'ประเภท',
                    render: (row) => (
                        <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold uppercase border border-slate-200">
                            {row.transfer_type}
                        </span>
                    ),
                    width: '160px',
                },
                { header: 'ต้นทาง (From)', key: 'from_name' },
                { header: 'ปลายทาง (To)', key: 'to_name' },
                {
                    header: 'จำนวน',
                    render: (row) => (
                        <span className="font-bold text-slate-900">{row.qty}</span>
                    ),
                    align: 'center',
                    width: '100px',
                },
            ]}
            headerActions={
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-80">
                        <SearchBar
                            value={search}
                            onChange={setSearch}
                            placeholder="ค้นหาเลขที่โอน, ต้นทาง, ปลายทาง..."
                        />
                    </div>
                    <button
                        type="button"
                        onClick={onExport}
                        className="flex items-center justify-center gap-2 px-6 py-2.5 bg-primary-500 text-primary-text rounded-xl text-sm font-bold hover:bg-primary-600 shadow-sm shrink-0"
                    >
                        <TbDownload size={18} /> Export Excel
                    </button>
                </div>
            }
            footer={
                <div className="bg-slate-900 rounded-2xl px-4 py-4 sm:px-6 sm:py-5 lg:px-8 lg:py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-white">
                    <div className="flex items-center gap-8">
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">จำนวนใบโอนระหว่างทาง</span>
                            <span className="text-2xl font-bold text-primary-400">{filteredRows.length}</span>
                            <span className="text-xs text-slate-500 ml-1">ใบ</span>
                        </div>
                        <div className="w-px h-10 bg-slate-700 hidden md:block" />
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">จำนวนสินค้ารวม</span>
                            <span className="text-2xl font-bold text-blue-400">
                                {filteredRows.reduce((s, r) => s + r.qty, 0)}
                            </span>
                            <span className="text-xs text-slate-500 ml-1">รายการ</span>
                        </div>
                    </div>
                    <span className="text-sm font-bold text-primary-400 uppercase tracking-wide">In-Transit Status: Active</span>
                </div>
            }
        />
    );
};

export default TrackingInTransit;
