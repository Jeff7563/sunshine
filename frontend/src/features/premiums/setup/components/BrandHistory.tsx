/**
 * คอมโพเนนต์ประวัติยี่ห้อสินค้า (Brand History)
 * ทำหน้าที่แสดงรายการยี่ห้อสินค้าทั้งหมดในระบบพร้อมเวลาที่อัปเดตล่าสุด
 */
import React from 'react';
import { TbBookmark, TbPlus, TbEdit, TbTrash } from 'react-icons/tb';
import { DashboardMainTable, SearchBar, PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';
import { Brand } from '../types';

interface BrandHistoryProps {
    brands: Brand[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onEdit: (item: Brand) => void;
}

const BrandHistory: React.FC<BrandHistoryProps> = ({
    brands,
    search,
    setSearch,
    onNew,
    onEdit
}) => {
    return (
        <div className="max-w-[1400px] mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-primary-50 text-primary-600 border border-primary-100 rounded-2xl flex items-center justify-center shadow-sm">
                        <TbBookmark size={32} />
                    </div>
                    <div>
                        <PageTitle className="text-2xl font-bold text-gray-950 tracking-tight">Setup ยี่ห้อสินค้า</PageTitle>
                        <BodyText className="text-sm font-semibold text-gray-400 mt-1 uppercase tracking-widest opacity-80">PRODUCT BRAND CONFIGURATION</BodyText>
                    </div>
                </div>
                <button
                    onClick={onNew}
                    className="flex items-center gap-3 px-8 py-2.5 bg-primary-500 text-white rounded-xl font-bold text-sm hover:bg-primary-600 transition-all shadow-lg shadow-primary-200/50 active:scale-95"
                >
                    <TbPlus size={20} /> เพิ่มยี่ห้อใหม่
                </button>
            </div>

            {/* Table Section */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <DashboardMainTable
                    title="รายชื่อยี่ห้อสินค้า"
                    icon={TbBookmark}
                    data={brands.filter(b => b.name.toLowerCase().includes(search.toLowerCase()) || String(b.id).toLowerCase().includes(search.toLowerCase()))}
                    columns={[
                        { header: 'รหัสยี่ห้อ', key: 'id', width: '150px', className: 'font-black text-primary-600' },
                        { header: 'ชื่อยี่ห้อสินค้า', key: 'name', className: 'font-bold text-slate-700' },
                        { header: 'แก้ไขล่าสุดโดย', key: 'updatedUser', width: '200px', align: 'center' },
                        { header: 'วันที่แก้ไข', key: 'updatedDate', width: '200px', align: 'center' },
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
                                placeholder="ค้นหารหัส หรือ ชื่อยี่ห้อ..."
                            />
                        </div>
                    }
                />
            </div>
        </div>
    );
};

export default BrandHistory;
