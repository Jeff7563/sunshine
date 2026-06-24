/**
 * หน้า "จัดการข้อมูลสินค้า" (Product Management Page)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดสินค้าพรีเมียมและอะไหล่แบบครบวงจรในระบบสต็อก
 */
import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';

import { Product } from '../types';
import { StepFormLayout, ScrollToTop } from '@/components/layout';
import { StickyFormHeader } from '@/features/premiums/components';
import { BodyText } from '@/components/data-display/Typography';

const INITIAL_PRODUCTS: Product[] = [
    {
        id: 1,
        name: 'หมวกกันน็อกเต็มใบ Premium',
        sku: 'GIFT-001',
        category: 'ของแถม',
        description: 'หมวกกันน็อกมาตรฐานเต็มใบ',
        stock: 120,
        retailPrice: 1200,
        salesPrice: 999,
        vatRate: 7,
        color: 'Black',
        size: 'L',
        orderStatus: 'processing'
            ,warehouse_id: 1,
            warehouse_name: 'คลังหลัก (Main)'
    },
    {
        id: 2,
        name: 'ถุงมือขี่รถกันลื่น',
        sku: 'SPARE-021',
        category: 'อะไหล่',
        description: 'ถุงมือสำหรับขับขี่ทั่วไป',
        stock: 45,
        retailPrice: 450,
        salesPrice: 390,
        vatRate: 7,
        color: 'Gray',
        size: 'M',
        orderStatus: 'pending'
            ,warehouse_id: 2,
            warehouse_name: 'คลังหน้าร้าน (Showroom)'
    }
];

import {
    PremiumsPageHeader,
    FeatureCard,
} from '@/features/premiums/components';
import { TbPackage, TbUserCheck, TbPlus } from 'react-icons/tb';

// Import Modular Components
import ProductTable from '../components/ProductTable';
import ProductMasterList from '@/features/parameters/setup-gift/product-master-list/pages/ProductMasterList';

const ProductManagementPage = ({ onBack }: { onBack?: () => void }) => {
    // --- State Management ---
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [role, setRole] = useState<'Admin' | 'Staff'>('Admin');
    const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const onBackAction = onBack ?? (() => window.history.back());

    // --- Filter Logic ---
    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const term = search.toLowerCase();
            const matchSearch = p.name.toLowerCase().includes(term) ||
                                p.sku.toLowerCase().includes(term) ||
                                p.color.toLowerCase().includes(term) ||
                                p.size.toLowerCase().includes(term);
            const matchCategory = filterCategory === 'All' || p.category === filterCategory;

            const priceSearch = !Number.isNaN(Number(search)) && search !== '' ?
                                p.retailPrice <= Number(search) || p.salesPrice <= Number(search) : true;

            return matchSearch && matchCategory && priceSearch;
        });
    }, [products, search, filterCategory]);

    // --- Actions ---
    const handleDelete = async (id: number) => {
        if (role !== 'Admin') {
            void Swal.fire('ไม่มีสิทธิ์', 'เฉพาะ Admin เท่านั้นที่สามารถลบสินค้าได้', 'error');
            return;
        }
        const res = await Swal.fire({
            title: 'ยืนยันการลบ?',
            text: 'ข้อมูลสินค้าจะหายไปจากระบบทันที',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'ลบรายการ'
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

    const steps = view === 'list' ? [
        {
            id: 'products',
            title: 'รายการสินค้า',
            subtitle: `${filteredProducts.length} รายการ`,
            isActive: true,
            onClick: () => undefined,
        },
    ] : [
        {
            id: 'entry',
            title: 'ข้อมูลสินค้า',
            subtitle: editingProduct ? 'แก้ไขข้อมูล' : 'เพิ่มสินค้าใหม่',
            isActive: true,
            onClick: () => undefined,
        }
    ];

    const tools = (
        <>
            <div className="bg-white rounded-xl shadow-sm border border-zinc-200 p-5">
                <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center text-lg">
                        <TbPackage />
                    </div>
                    <div className="min-w-0">
                        <BodyText className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-500">จัดการสินค้า</BodyText>
                        <BodyText className="mt-2 text-sm font-semibold text-slate-900">ควบคุมสินค้าพรีเมียมและอะไหล่</BodyText>
                        <BodyText className="mt-2 text-xs text-zinc-500">เพิ่ม แก้ไข หรือดูรายการข้อมูลสินค้าในสต๊อกของแถม</BodyText>
                    </div>
                </div>
            </div>

            {view === 'list' && (
                <FeatureCard
                    variant="accent"
                    icon={TbPlus}
                    title="เพิ่มข้อมูลสินค้าใหม่"
                    description="ลงทะเบียนสินค้าพรีเมียมหรืออะไหล่ใหม่เข้าสู่ระบบ"
                    onClick={handleNewProduct}
                />
            )}
        </>
    );

    return (
        <div className="min-h-screen bg-slate-50 font-sans">
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title={view === 'list' ? "จัดการข้อมูลสินค้า" : (editingProduct ? "แก้ไขข้อมูลสินค้า" : "เพิ่มสินค้าใหม่")}
                        icon={TbPackage}
                        onBack={view === 'list' ? onBackAction : () => setView('list')}
                        onNew={view === 'list' ? handleNewProduct : undefined}
                        newLabel="เพิ่มสินค้าใหม่"
                        leftActions={
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setRole('Admin')}
                                    className={`px-4 py-2 rounded-2xl text-xs font-semibold transition ${role === 'Admin' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                                >
                                    Admin
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRole('Staff')}
                                    className={`px-4 py-2 rounded-2xl text-xs font-semibold transition ${role === 'Staff' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                                >
                                    Staff
                                </button>
                            </div>
                        }
                        topOffset="top-[64px]"
                    />
                }
                steps={steps}
                tools={tools}
            >
                <div className="space-y-6">
                    {view === 'list' ? (
                        <>
                            <div className="bg-white rounded-xl shadow-sm border border-zinc-200 p-6">
                                <PremiumsPageHeader
                                    icon={TbPackage}
                                    title="จัดการข้อมูลสินค้า"
                                    onBack={onBackAction}
                                    breadcrumbs={[
                                        { label: 'พรีเมียม / ของแถม' },
                                        { label: 'จัดการข้อมูลสินค้า', active: true }
                                    ]}
                                >
                                    <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                                        <button
                                            type="button"
                                            onClick={() => setRole('Admin')}
                                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${role === 'Admin' ? 'bg-primary-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                                        >
                                            Admin Mode
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setRole('Staff')}
                                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${role === 'Staff' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}
                                        >
                                            Staff Mode
                                        </button>
                                    </div>
                                </PremiumsPageHeader>
                            </div>

                            <div className="bg-white rounded-xl shadow-sm border border-zinc-200 p-6">
                                <ProductTable
                                    products={filteredProducts}
                                    onEdit={(p) => {
                                        setEditingProduct(p);
                                        setView('entry');
                                    }}
                                    onDelete={handleDelete}
                                    search={search}
                                    setSearch={setSearch}
                                    filterCategory={filterCategory}
                                    setFilterCategory={setFilterCategory}
                                    onAddNew={handleNewProduct}
                                />
                            </div>
                        </>
                    ) : (
                        <div>
                            <ProductMasterList 
                                hideTable={true} 
                                onBack={() => setView('list')}
                            />
                        </div>
                    )}
                </div>
            </StepFormLayout>

            <ScrollToTop />
        </div>
    );
};

export default ProductManagementPage;
