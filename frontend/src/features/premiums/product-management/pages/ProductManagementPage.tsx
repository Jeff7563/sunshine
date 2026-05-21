/**
 * หน้า "จัดการข้อมูลสินค้า" (Product Management Page)
 * ทำหน้าที่จัดการข้อมูลรายละเอียดสินค้าพรีเมียมและอะไหล่แบบครบวงจรในระบบสต็อก
 */
import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';

<<<<<<< HEAD:frontend/src/features/premiums/gift-spare/product-management/ProductManagementPage.tsx
// Import Mock Data & Types
import { MOCK_PREMIUM_PRODUCTS_EXTENDED as MOCK_PRODUCTS } from '@/mocks';

import { Product } from './types';
=======
interface Product {
    id: number;
    name: string;
    sku: string;
    category: string;
    description: string;
    stock: number;
    retailPrice: number;
    specialPrice: number;
    couponDiscount: number;
    isFlashSale: boolean;
    bundlePromotion: string;
    color: string;
    size: string;
    orderStatus: 'pending' | 'processing' | 'shipped' | 'none';
}
>>>>>>> 17290431f394845f9f24a020e89262576de91300:frontend/src/features/premiums/product-management/pages/ProductManagementPage.tsx

const INITIAL_PRODUCTS: Product[] = [
    {
        id: 1,
        name: 'หมวกกันน็อกเต็มใบ Premium',
        sku: 'GIFT-001',
        category: 'ของแถม',
        description: 'หมวกกันน็อกมาตรฐานเต็มใบ',
        stock: 120,
        retailPrice: 1200,
        specialPrice: 999,
        couponDiscount: 50,
        isFlashSale: true,
        bundlePromotion: 'ซื้อคู่ลด 10%',
        color: 'Black',
        size: 'L',
        orderStatus: 'processing'
    },
    {
        id: 2,
        name: 'ถุงมือขี่รถกันลื่น',
        sku: 'SPARE-021',
        category: 'อะไหล่',
        description: 'ถุงมือสำหรับขับขี่ทั่วไป',
        stock: 45,
        retailPrice: 450,
        specialPrice: 390,
        couponDiscount: 0,
        isFlashSale: false,
        bundlePromotion: '-',
        color: 'Gray',
        size: 'M',
        orderStatus: 'pending'
    }
];

// Import Modular Components
import Header from '../components/Header';
import FilterBar from '../components/FilterBar';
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
            const priceSearch = !isNaN(Number(search)) && search !== '' ? 
                                p.retailPrice <= Number(search) || p.specialPrice <= Number(search) : true;

            return matchSearch && matchCategory && priceSearch;
        });
    }, [products, search, filterCategory]);

    // --- Actions ---
    const handleDelete = (id: number) => {
        if (role !== 'Admin') {
            void Swal.fire('ไม่มีสิทธิ์', 'เฉพาะ Admin เท่านั้นที่สามารถลบสินค้าได้', 'error');
            return;
        }
        void Swal.fire({
            title: 'ยืนยันการลบ?',
            text: 'ข้อมูลสินค้าจะหายไปจากระบบทันที',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            confirmButtonText: 'ลบรายการ'
        }).then(res => {
            if (res.isConfirmed) {
                setProducts(prev => prev.filter(p => p.id !== id));
                void Swal.fire('สำเร็จ', 'ลบข้อมูลเรียบร้อย', 'success');
            }
        });
    };

    const handleSave = () => {
        void Swal.fire('สำเร็จ', 'บันทึกข้อมูลสินค้าเรียบร้อย', 'success');
        setIsModalOpen(false);
    };

    return (
        <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header with Role Selector */}
            <Header role={role} setRole={setRole} onBack={onBack} />

            {/* Filter Bar */}
            <FilterBar 
                search={search}
                setSearch={setSearch}
                filterCategory={filterCategory}
                setFilterCategory={setFilterCategory}
                onAddNew={() => {
                    setEditingProduct(null);
                    setIsModalOpen(true);
                }}
            />

            {/* Product Table */}
            <ProductTable 
                products={filteredProducts}
                onEdit={(p) => {
                    setEditingProduct(p);
                    setIsModalOpen(true);
                }}
                onDelete={handleDelete}
            />

            {/* Add/Edit Product Modal */}
            <ProductModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                editingProduct={editingProduct}
                onSave={handleSave}
            />
        </div>
    );
};

export default ProductManagementPage;
