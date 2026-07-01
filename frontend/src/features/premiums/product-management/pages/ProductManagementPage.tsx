/**
 * หน้า "จัดการข้อมูลสินค้า" (Product Management Page)
 * โครงหน้าอิง PremiumsReceivePage — list + entry
 */
import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import { TbPackage } from 'react-icons/tb';

import { Product } from '@/regionAPI/pr/pageHooks/product-management/types';
import { StepFormLayout, ScrollToTop } from '@/components/layout';
import { StickyFormHeader } from '@/features/premiums/components';

import ProductManagementList from '../components/ProductManagementList';
import ProductMasterList from '@/features/parameters/setup-gift/product-master-list/pages/ProductMasterList';

const INITIAL_PRODUCTS: Product[] = [];

const ProductManagementPage = ({ onBack }: { onBack?: () => void }) => {
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const onBackAction = onBack ?? (() => window.history.back());

    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const term = search.toLowerCase();
            const matchSearch =
                p.name.toLowerCase().includes(term) ||
                p.sku.toLowerCase().includes(term) ||
                p.color.toLowerCase().includes(term) ||
                p.size.toLowerCase().includes(term);
            const matchCategory = filterCategory === 'All' || p.category === filterCategory;

            const priceSearch =
                !Number.isNaN(Number(search)) && search !== ''
                    ? p.retailPrice <= Number(search) || p.salesPrice <= Number(search)
                    : true;

            return matchSearch && matchCategory && priceSearch;
        });
    }, [products, search, filterCategory]);

    const exportToExcel = () => {
        const rows = filteredProducts.map(p => ({
            SKU: p.sku,
            ชื่อสินค้า: p.name,
            หมวดหมู่: p.category,
            'ราคาขาย': p.salesPrice,
            'ราคาปลีก': p.retailPrice,
            VAT: p.vatRate,
            สต็อก: p.stock,
        }));
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'Products');
        XLSX.writeFile(wb, 'product-management.xlsx');
    };

    const handleDelete = async (id: number) => {
        const res = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: 'ข้อมูลสินค้าจะหายไปจากระบบทันที',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'ลบรายการ',
            cancelButtonText: 'ยกเลิก',
        });
        if (res.isConfirmed) {
            setProducts(prev => prev.filter(p => p.id !== id));
            void Swal.fire('สำเร็จ', 'ลบข้อมูลเรียบร้อย', 'success');
        }
    };

    const handleNewProduct = () => {
        setEditingProduct(null);
        setView('entry');
    };

    const handleEditProduct = (product: Product) => {
        setEditingProduct(product);
        setView('entry');
    };

    const steps = [
        {
            id: 'entry',
            title: 'ข้อมูลสินค้า',
            subtitle: editingProduct ? 'แก้ไขข้อมูล' : 'เพิ่มสินค้าใหม่',
            isActive: true,
            onClick: () => undefined,
        },
    ];

    if (view === 'list') {
        return (
            <ProductManagementList
                products={filteredProducts}
                search={search}
                setSearch={setSearch}
                filterCategory={filterCategory}
                setFilterCategory={setFilterCategory}
                onNew={handleNewProduct}
                onEdit={handleEditProduct}
                onDelete={handleDelete}
                onExport={exportToExcel}
                onBack={onBackAction}
            />
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title={editingProduct ? 'แก้ไขข้อมูลสินค้า' : 'เพิ่มสินค้าใหม่'}
                        icon={TbPackage}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'จัดการข้อมูลสินค้า', onClick: () => setView('list') },
                            { label: editingProduct ? 'แก้ไขข้อมูล' : 'เพิ่มสินค้าใหม่', active: true },
                        ]}
                        onBack={() => setView('list')}
                        onNew={handleNewProduct}
                        newLabel="เพิ่มสินค้าใหม่"
                        topOffset="top-[64px]"
                    />
                }
                steps={steps}
                tools={null}
            >
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                    <div className="p-6">
                        <ProductMasterList hideTable={true} onBack={() => setView('list')} />
                    </div>
                </div>
            </StepFormLayout>
            <ScrollToTop />
        </div>
    );
};

export default ProductManagementPage;
