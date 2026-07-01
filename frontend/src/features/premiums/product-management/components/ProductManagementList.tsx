import React from 'react';
import { TbPackage, TbPlus } from 'react-icons/tb';
import { PageHeader, ScrollToTop } from '@/features/premiums/components';
import FeatureCard from '@/components/data-display/FeatureCard';
import { Product } from '@/regionAPI/pr/pageHooks/product-management/types';
import ProductTable from './ProductTable';

interface ProductManagementListProps {
    products: Product[];
    search: string;
    setSearch: (val: string) => void;
    filterCategory: string;
    setFilterCategory: (val: string) => void;
    onNew: () => void;
    onEdit: (product: Product) => void;
    onDelete: (id: number) => void;
    onExport: () => void;
    onBack?: () => void;
}

const ProductManagementList: React.FC<ProductManagementListProps> = ({
    products,
    search,
    setSearch,
    filterCategory,
    setFilterCategory,
    onNew,
    onEdit,
    onDelete,
    onExport,
    onBack,
}) => (
    <div className="p-4 sm:p-6 lg:p-8 bg-slate-50/50 min-h-screen font-sans">
        <div className="max-w-[1600px] mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
            <div className="bg-white p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-[2rem] lg:rounded-[2.5rem] border border-slate-100 shadow-sm">
                <PageHeader
                    icon={TbPackage}
                    title="จัดการข้อมูลสินค้า"
                    onBack={onBack}
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'จัดการข้อมูลสินค้า', active: true },
                    ]}
                    noIconBorder
                />
            </div>

            <div className="max-w-md">
                <FeatureCard
                    icon={TbPlus}
                    title="เพิ่มข้อมูลสินค้าใหม่"
                    description="ลงทะเบียนสินค้าพรีเมียมหรืออะไหล่ใหม่เข้าสู่ระบบ"
                    variant="accent"
                    onClick={onNew}
                />
            </div>

            <ProductTable
                products={products}
                onEdit={onEdit}
                onDelete={onDelete}
                search={search}
                setSearch={setSearch}
                filterCategory={filterCategory}
                setFilterCategory={setFilterCategory}
                onExport={onExport}
            />
        </div>
        <ScrollToTop />
    </div>
);

export default ProductManagementList;
