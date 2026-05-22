/**
 * หน้า "Setup กลุ่มสินค้า" (Product Group Setup Page)
 * ทำหน้าที่จัดการข้อมูลกลุ่มสินค้า (Category) และการเชื่อมโยงทางบัญชีสำหรับสินค้าพรีเมียมและอะไหล่
 */
import { useState } from 'react';
import {
    TbLayoutGrid
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader, ScrollToTop } from '@/features/premiums/components';

// Import ui Data & Components
import type { ProductGroup } from './types';
const GROUPS_UI_ONLY: ProductGroup[] = [];
const INITIAL_GROUP_FORM = {
    id: '',
    accountId: '',
    name: '',
    limitDiscount: 0,
    orderDiscount: 0,
    group_code: '',
    group_name: '',
    is_active: true
};
import ProductGroupHistory from './components/ProductGroupHistory';
import ProductGroupForm from './components/ProductGroupForm';

const ProductGroupSetupPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');

    // Data State
    const [groups] = useState<ProductGroup[]>(GROUPS_UI_ONLY);
    const [form, setForm] = useState<ProductGroup>(INITIAL_GROUP_FORM as any);

    const handleSave = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: 'คุณต้องการบันทึกข้อมูลกลุ่มสินค้านี้ใช่หรือไม่',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'บันทึกข้อมูล',
            cancelButtonText: 'ยกเลิก',
            confirmButtonColor: '#ea580c',
            customClass: {
                popup: 'rounded-[2.5rem]',
                confirmButton: 'rounded-xl px-8 py-3 font-bold',
                cancelButton: 'rounded-xl px-8 py-3 font-bold'
            }
        }).then(res => {
            if (res.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลกลุ่มสินค้าเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
                <ProductGroupHistory
                    groups={groups}
                    search={search}
                    setSearch={setSearch}
                    onNew={() => {
                        setForm(INITIAL_GROUP_FORM as any);
                        setView('entry');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onEdit={(item) => {
                        setForm(item);
                        setView('entry');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                />
                <ScrollToTop />
            </div>
        );
    }

    return (
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            <StickyFormHeader
                title="Setup กลุ่มสินค้า"
                icon={TbLayoutGrid}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ตั้งค่าระบบ' },
                    { label: 'กลุ่มสินค้า', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={handleSave}
                onExit={() => setView('list')}
                onNew={() => setForm(INITIAL_GROUP_FORM as any)}
                onInquiry={() => setView('list')}
                topOffset="top-[64px]"
            />

            <main className="max-w-[1400px] mx-auto p-12">
                <ProductGroupForm form={form} setForm={setForm} />
            </main>
            <ScrollToTop />
        </div>
    );
};

export default ProductGroupSetupPage;
