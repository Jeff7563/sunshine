/**
 * คอมโพเนนต์ประวัติสินค้าหลัก (Product Master History)
 * ทำหน้าที่แสดงรายการข้อมูลสินค้าหลัก (Master Data) ทั้งหมดในระบบ
 */
import React from 'react';
import { TbBox, TbDownload, TbPlus, TbEdit, TbTrash } from 'react-icons/tb';
import { DashboardMainTable, SearchBar } from '@/components';
import { ProductMaster } from '../types';

interface ProductMasterHistoryProps {
    products: ProductMaster[];
    search: string;
    setSearch: (val: string) => void;
    onNew: () => void;
    onEdit: (item: ProductMaster) => void;
}

const ProductMasterHistory: React.FC<ProductMasterHistoryProps> = ({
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
                    <div className="w-16 h-16 bg-orange-600 text-white rounded-2xl flex items-center justify-center shadow-xl shadow-orange-200">
                        <TbBox size={32} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-semibold text-slate-800 tracking-tight">แฟ้มสินค้าหลัก</h1>
                        <p className="text-sm font-medium text-slate-400 mt-1 uppercase tracking-widest italic">Central Product Master Repository</p>
                    </div>
                </div>
                <div className="flex gap-3">
                     <button className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 text-slate-600 rounded-2xl font-semibold text-sm hover:bg-slate-50 transition-all shadow-sm">
                        <TbDownload size={20} /> Export Excel
                    </button>
                    <button 
                        onClick={onNew}
                        className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-semibold text-sm hover:bg-orange-600 transition-all shadow-xl active:scale-95"
                    >
                        <TbPlus size={20} /> เพิ่มสินค้าใหม่
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <DashboardMainTable 
                    title="รายการแฟ้มสินค้าหลัก"
                    icon={TbBox}
                    data={products.filter(p => p.nameTh.toLowerCase().includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase()))}
                    columns={[
<<<<<<< HEAD
                        { header: 'รหัสสินค้า', key: 'id', width: '180px', className: 'font-semibold text-orange-600' },
                        { header: 'ชื่อสินค้า (ไทย)', key: 'nameTh', className: 'font-semibold text-slate-800' },
                        { header: 'กลุ่ม', key: 'group', width: '120px', align: 'center', className: 'font-semibold text-indigo-600', render: (v: any) => MOCK_PREMIUM_GROUPS.find(g => g.id === v || g.group_code === v)?.group_name || v },
                        { header: 'ยี่ห้อ', key: 'brand', width: '120px', align: 'center', className: 'font-semibold text-emerald-600', render: (v: any) => MOCK_BRANDS.find(b => b.id === v || b.brand_id === v)?.brand_name || v },
=======
                        { header: 'รหัสสินค้า', key: 'id', width: '180px', className: 'font-black text-orange-600' },
                        { header: 'ชื่อสินค้า (ไทย)', key: 'nameTh', className: 'font-bold text-slate-800' },
                        { header: 'กลุ่ม', key: 'group', width: '120px', align: 'center', className: 'font-bold text-indigo-600', render: (v: any) => v },
                        { header: 'ยี่ห้อ', key: 'brand', width: '120px', align: 'center', className: 'font-bold text-emerald-600', render: (v: any) => v },
>>>>>>> 17290431f394845f9f24a020e89262576de91300
                        { header: 'ราคาซื้อ', key: 'buyPrice', width: '120px', align: 'right', render: (v:any) => `฿${v.toLocaleString()}` },
                        { header: 'สต็อกคงเหลือ', key: 'stock', width: '120px', align: 'right', render: () => '1,240' },
                        { 
                            header: 'จัดการ', 
                            key: 'actions', 
                            width: '120px', 
                            align: 'center',
                            render: (item: any) => (
                                <div className="flex justify-center gap-2">
                                    <button onClick={() => onEdit(item)} className="p-2 text-slate-400 hover:text-orange-600 hover:bg-orange-50 rounded-lg transition-all">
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
                                placeholder="ค้นหารหัสสินค้า หรือ ชื่อสินค้า..."
                            />
                        </div>
                    }
                />
            </div>
        </div>
    );
};

export default ProductMasterHistory;
