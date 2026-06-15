/**
 * หน้า "จัดการข้อมูลสินค้า" (Product Management Page)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดสินค้าพรีเมียมและอะไหล่แบบครบวงจรในระบบสต็อก
 */
import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';

import { Product } from '../types';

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
    ScrollToTop 
} from '@/features/premiums/components';
import { TbPackage, TbUserCheck, TbPlus } from 'react-icons/tb';

// Import Modular Components
import ProductTable from '../components/ProductTable';
import ProductModal from '../components/ProductModal';

const ProductManagementPage = ({ onBack }: { onBack?: () => void }) => {
    // --- State Management ---
    const [role, setRole] = useState<'Admin' | 'Staff'>('Admin');
    const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
    const [search, setSearch] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    // --- Filter Logic ---
    const filteredProducts = useMemo(() => {
        return products.filter(p => {
            const term = search.toLowerCase();
            const matchSearch = p.name.toLowerCase().includes(term) || 
                                p.sku.toLowerCase().includes(term) ||
                                p.color.toLowerCase().includes(term) ||
                                p.size.toLowerCase().includes(term);
            const matchCategory = filterCategory === 'All' || p.category === filterCategory;
            
            // Search by price (if input is a number)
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

    const handleSave = (product: Product) => {
        if (product.id && products.some(p => p.id === product.id)) {
            // update
            setProducts(prev => prev.map(p => p.id === product.id ? product : p));
        } else {
            // add new (assign new id)
            const nextId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
            setProducts(prev => [{ ...product, id: nextId }, ...prev]);
        }

        void Swal.fire('สำเร็จ', 'บันทึกข้อมูลสินค้าเรียบร้อย', 'success');
        setIsModalOpen(false);
    };

    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
            <div className="max-w-[1600px] mx-auto space-y-8">
                {/* Standardized Header Card */}
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PremiumsPageHeader
                        icon={TbPackage}
                        title="จัดการข้อมูลสินค้า"
                        onBack={onBack}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'จัดการข้อมูลสินค้า', active: true }
                        ]}
                    >
                        <div className="flex items-center gap-3 bg-gray-50 p-1.5 rounded-2xl border border-gray-100 shadow-inner">
                            <button 
                                onClick={() => setRole('Admin')}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${role === 'Admin' ? 'bg-primary-600 text-white shadow-md' : 'text-gray-500 hover:bg-white'}`}
                            >
                                <TbUserCheck size={18} /> Admin Mode
                            </button>
                            <button 
                                onClick={() => setRole('Staff')}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${role === 'Staff' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-white'}`}
                            >
                                <TbUserCheck size={18} /> Staff Mode
                            </button>
                        </div>
                    </PremiumsPageHeader>
                </div>

                {/* Feature Card Section */}
                <div className="max-w-md">
                    <FeatureCard 
                        variant="accent"
                        icon={TbPlus}
                        title="เพิ่มข้อมูลสินค้าใหม่"
                        description="ลงทะเบียนสินค้าพรีเมียมหรืออะไหล่ใหม่เข้าสู่ระบบ"
                        onClick={() => {
                            setEditingProduct(null);
                            setIsModalOpen(true);
                        }}
                    />
                </div>

                {/* Product Table */}
                <ProductTable 
                    products={filteredProducts}
                    onEdit={(p) => {
                        setEditingProduct(p);
                        setIsModalOpen(true);
                    }}
                    onDelete={handleDelete}
                    search={search}
                    setSearch={setSearch}
                    filterCategory={filterCategory}
                    setFilterCategory={setFilterCategory}
                    onAddNew={() => {
                        setEditingProduct(null);
                        setIsModalOpen(true);
                    }}
                />
            </div>

            {/* Add/Edit Product Modal */}
            <ProductModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                editingProduct={editingProduct}
                onSave={handleSave}
            />

            <ScrollToTop />
        </div>
    );
};

export default ProductManagementPage;
