/**
 * หน้า "Setup แฟ้มสินค้าหลัก" (Product Master Setup Page)
 * ทำหน้าที่จัดการข้อมูลหลัก (Master Data) ของสินค้าพรีเมียมและอะไหล่ทั้งหมดในระบบ Sunshine
 */
import ProductMasterList from '@/features/parameters/setup-gift/product-master-list/pages/ProductMasterList';

const ProductMasterPage = () => {
    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
             <ProductMasterList />
        </div>
    );
};

export default ProductMasterPage;
