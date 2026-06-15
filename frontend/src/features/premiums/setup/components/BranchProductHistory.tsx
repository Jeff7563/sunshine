/**
 * คอมโพเนนต์ประวัติข้อมูลสินค้าสาขา (Branch Product History)
 * ทำหน้าที่แสดงรายการข้อมูลสินค้าทั้งหมดของแต่ละสาขาพร้อมฟังก์ชันค้นหา
 */
import React from 'react';
import { TbMapPin, TbPlus, TbEdit, TbTrash } from 'react-icons/tb';
import { DashboardMainTable, SearchBar, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';
import { BranchProduct } from '../types';

interface BranchProductHistoryProps {
    products: BranchProduct[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onEdit: (item: BranchProduct) => void;
}

const BranchProductHistory: React.FC<BranchProductHistoryProps> = ({
    products,
    search,
    setSearch,
    onNew,
    onEdit
}) => {
    return (
        <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-primary-600 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-primary-200">
                        <TbMapPin size={32} />
                    </div>
                    <div>
                        <PageTitle className="text-2xl font-black text-slate-800 tracking-tight">แฟ้มสินค้าเฉพาะสาขา</PageTitle>
                        <BodyText className="text-sm font-medium text-slate-400 mt-1 uppercase tracking-widest italic">Branch-Specific Inventory Configuration</BodyText>
                    </div>
                </div>
                <button
                    onClick={onNew}
                    className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-primary-600 transition-all shadow-xl active:scale-95"
                >
                    <TbPlus size={20} /> ระบุสินค้าเข้าสาขา
                </button>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <DashboardMainTable
                    title="รายการสินค้าเฉพาะสาขา"
                    icon={TbMapPin}
                    data={products.filter(p => p.nameTh.toLowerCase().includes(search.toLowerCase()) || p.itemId.toLowerCase().includes(search.toLowerCase()) || p.branchId.toLowerCase().includes(search.toLowerCase()))}
                    columns={[
                        { header: 'สาขา', key: 'branchId', width: '100px', align: 'center', className: 'font-black text-slate-400' },
                        { header: 'รหัสสินค้า', key: 'itemId', width: '180px', className: 'font-black text-primary-600' },
                        { header: 'ชื่อสินค้า (ไทย)', key: 'nameTh', className: 'font-bold text-slate-800' },
                        { header: 'ต้นทุนเฉลี่ย', key: 'avgCost', width: '120px', align: 'right', render: (v: any) => `฿${v.toLocaleString()}` },
                        { header: 'ราคาซื้อ', key: 'buyPrice', width: '120px', align: 'right', render: (v: any) => `฿${v.toLocaleString()}` },
                        {
                            header: 'สถานะ', key: 'status', width: '120px', align: 'center', render: (v: any) => (
                                <span className="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-primary-100">{v || 'Active'}</span>
                            )
                        },
                        {
                            header: 'จัดการ',
                            key: 'actions',
                            width: '120px',
                            align: 'center',
                            render: (item: any) => (
                                <div className="flex justify-center gap-2">
                                    <button onClick={() => onEdit(item)} className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all">
                                        <TbEdit size={18} />
                                    </button>
                                    <button className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all">
                                        <TbTrash size={18} />
                                    </button>
                                </div>
                            )
                        }
                    ]}
                    headerActions={
                        <div className="relative w-full md:w-[450px]">
                            <SearchBar
                                value={search}
                                onChange={(val) => setSearch(val)}
                                placeholder="ค้นหาสาขา รหัสสินค้า หรือ ชื่อสินค้า..."
                            />
                        </div>
                    }
                />
            </div>
        </div>
    );
};

export default BranchProductHistory;
