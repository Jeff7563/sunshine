/**
 * คอมโพเนนต์ประวัติกลุ่มสินค้า (Product Group History)
 * ทำหน้าที่แสดงรายการกลุ่มสินค้าทั้งหมดที่มีในระบบพร้อมการค้นหา
 */
import React from 'react';
import { TbLayoutGrid, TbPlus, TbEdit, TbTrash } from 'react-icons/tb';
import { DashboardMainTable, SearchBar, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';
import { ProductGroup } from '../types';

interface ProductGroupHistoryProps {
    groups: ProductGroup[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onEdit: (item: ProductGroup) => void;
}

const ProductGroupHistory: React.FC<ProductGroupHistoryProps> = ({
    groups,
    search,
    setSearch,
    onNew,
    onEdit
}) => {
    return (
        <div className="max-w-[1500px] mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-primary-600 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-primary-200">
                        <TbLayoutGrid size={32} />
                    </div>
                    <div>
                        <PageTitle className="text-2xl font-black text-slate-800 tracking-tight">Setup กลุ่มสินค้า</PageTitle>
                        <BodyText className="text-sm font-medium text-slate-400 mt-1 uppercase tracking-widest italic">Product Categories & Account Links</BodyText>
                    </div>
                </div>
                <button
                    onClick={onNew}
                    className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-primary-600 transition-all shadow-xl active:scale-95"
                >
                    <TbPlus size={20} /> เพิ่มกลุ่มใหม่
                </button>
            </div>

            {/* Table Section */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <DashboardMainTable
                    title="รายชื่อกลุ่มสินค้า"
                    icon={TbLayoutGrid}
                    data={groups.filter(g => g.name.toLowerCase().includes(search.toLowerCase()) || g.id.toLowerCase().includes(search.toLowerCase()))}
                    columns={[
                        { header: 'รหัสกลุ่ม', key: 'id', width: '120px', className: 'font-black text-primary-600' },
                        { header: 'ชื่อกลุ่มสินค้า', key: 'name', className: 'font-bold text-slate-700' },
                        { header: 'รหัสบัญชี', key: 'accountId', width: '150px', align: 'center', className: 'font-mono text-slate-500' },
                        { header: 'Limit ส่วนลด', key: 'limitDiscount', width: '120px', align: 'right', render: (v: any) => `${v}%` },
                        { header: 'ส่วนลดสั่งซื้อ', key: 'orderDiscount', width: '120px', align: 'right', render: (v: any) => `${v}%` },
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
                        <div className="relative w-full md:w-96">
                            <SearchBar
                                value={search}
                                onChange={(val) => setSearch(val)}
                                placeholder="ค้นหารหัส หรือ ชื่อกลุ่มสินค้า..."
                            />
                        </div>
                    }
                />
            </div>
        </div>
    );
};

export default ProductGroupHistory;
