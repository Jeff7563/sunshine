/**
 * หน้า "Setup ยี่ห้อสินค้า" (Brand Setup Page)
 * ทำหน้าที่จัดการข้อมูลยี่ห้อ (Brand) ของสินค้าพรีเมียมและอะไหล่ในระบบ
 */
import BrandSetup from '@/features/parameters/setup-product/product-brand/pages/BrandSetup';

const BrandSetupPage = () => {
    return (
        <div className="p-8 bg-slate-50/50 min-h-screen font-sans animate-in fade-in duration-700">
             <BrandSetup />
        </div>
    );
};

export default BrandSetupPage;
