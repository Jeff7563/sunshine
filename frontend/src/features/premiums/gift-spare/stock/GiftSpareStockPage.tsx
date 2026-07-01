/**
 * หน้าหลัก "แดชบอร์ดจัดการสต็อกสินค้าพรีเมียม / อะไหล่" (Gift & Spare Stock Hub)
 * ทำหน้าที่เป็นศูนย์กลาง (Central Hub) สำหรับการบริหารจัดการคลังสินค้าพรีเมียมและอะไหล่ในระบบ Sunshine
 * คุณสมบัติหลัก:
 * 1. แดชบอร์ดสรุปภาพรวมสต็อก (Stock Dashboard) และสถิติด้านการจัดการสินค้า
 * 2. ทางเข้าสู่ระบบย่อย (Sub-modules) เช่น การบันทึกขาย, การจัดการสินค้า, และการติดตามใบสั่งซื้อ
 * 3. ระบบตรวจสอบสถานะคลังสินค้าแยกตามสาขา (Warehouse Status) แบบรวมศูนย์
 * 4. การจัดการรายการค้างจ่าย (Backlog) และการคำนวณค่าเสื่อมสภาพสินค้า (Depreciation)
 * 5. ระบบแจ้งเตือนสินค้าสต็อกต่ำ (Low Stock Alerts) และข้อมูลสรุปยอดเคลื่อนไหวล่าสุด
 */
import { useMemo, useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';

// Sub-components
import GiftSpareDashboard from '../depreciation/dashboard/GiftSpareDashboard';
import StockForms from './StockForms';
import ProductSalesPage from '../../sales/ProductSalesPage';
import ProductManagementPage from '../../product-management/pages/ProductManagementPage';
import OrderTrackingPage from '../pages/OrderTrackingPage';
import WarehouseStatusPage from '../warehouse-status/WarehouseStatusPage';

// Constants & Types
import { INITIAL_ITEMS, GiftStockItem } from '@/regionAPI/pr/pageHooks/gift-spare_stock/constants';
import { parseGiftSpareHubView, syncGiftSpareHubToUrl, type GiftSpareHubView } from '../giftSpareHubView';

const GiftSpareStockPage = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    // Navigation State
    const [view, setView] = useState<GiftSpareHubView>(() => parseGiftSpareHubView(searchParams.get('view')));

    // Data States
    const [items, setItems] = useState<GiftStockItem[]>(INITIAL_ITEMS);
    const [search, setSearch] = useState('');
    const [showDiscontinued, setShowDiscontinued] = useState(true);
    const [pageSize, setPageSize] = useState<number>(10);

    // Form States
    const [cutForm, setCutForm] = useState({ itemCode: '', qty: 1, contractNo: '', port: '' });
    const [depreciationForm, setDepreciationForm] = useState({ itemCode: '', qty: 1, rate: 0, reason: '' });

    // Sync view with URL params (รองรับปุ่มย้อนกลับของเบราว์เซอร์)
    useEffect(() => {
        setView(parseGiftSpareHubView(searchParams.get('view')));
    }, [searchParams]);

    // มุมมองที่ควรไปหน้าเต็ม — ไม่ปล่อยให้ค้างหน้าขาว
    useEffect(() => {
        if (view === 'import') {
            navigate('/premiums/receive', { replace: true });
        } else if (view === 'adjustment') {
            navigate('/premiums/adjustment', { replace: true });
        }
    }, [view, navigate]);

    const goDashboard = useCallback(() => {
        setSearchParams({});
    }, [setSearchParams]);

    // --- Handlers ---
    const handleStatusChange = (id: number, newStatus: string) => {
        setItems(prev => prev.map(item =>
            item.id === id
                ? { ...item, recommendation: newStatus as GiftStockItem['recommendation'], isDiscontinued: newStatus === 'discontinued' }
                : item
        ));
    };

    const updateStock = (code: string, qty: number) => {
        setItems(prev => prev.map(item => {
            if (item.code === code) return { ...item, stock: Math.max(0, item.stock - qty) };
            return item;
        }));
    };

    const filteredItems = useMemo(() => {
        const term = search.trim().toLowerCase();
        let list = items;
        if (!showDiscontinued) list = list.filter(item => !item.isDiscontinued);
        if (!term) return list;
        return list.filter((item) => item.code.toLowerCase().includes(term) || item.name.toLowerCase().includes(term));
    }, [items, search, showDiscontinued]);

    const getDaysSince = (dateString: string) => {
        if (!dateString) return 0;
        const diff = new Date().getTime() - new Date(dateString).getTime();
        return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
    };

    const handleExport = () => {
        const ws = XLSX.utils.json_to_sheet(filteredItems);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Stock');
        XLSX.writeFile(wb, `Stock_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    const handleAction = (title: string, callback: () => void) => {
        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: `คุณต้องการบันทึกรายการ ${title} ใช่หรือไม่?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580cff',
            confirmButtonText: 'ตกลง',
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                callback();
                void Swal.fire({ title: 'สำเร็จ!', text: 'บันทึกข้อมูลเรียบร้อยแล้ว', icon: 'success', confirmButtonColor: '#ea580c' });
                goDashboard();
            }
        });
    };

    // --- VIEW: DASHBOARD ---
    if (view === 'dashboard') {
        return (
            <GiftSpareDashboard
                items={items}
                filteredItems={filteredItems}
                search={search}
                onSearchChange={setSearch}
                showDiscontinued={showDiscontinued}
                onToggleDiscontinued={setShowDiscontinued}
                pageSize={pageSize}
                onPageSizeChange={setPageSize}
                onExport={handleExport}
                onStatusChange={handleStatusChange}
                getDaysSince={getDaysSince}
                onOrderNow={(alert) =>
                    alert.stock === 0
                        ? syncGiftSpareHubToUrl(setView, setSearchParams, 'track-order')
                        : navigate('/premiums/receive')
                }
                onManageItem={() => syncGiftSpareHubToUrl(setView, setSearchParams, 'management')}
            />
        );
    }

    // --- Navigation Views ---
    if (view === 'front-sale') return <ProductSalesPage onBack={goDashboard} />;
    if (view === 'management') return <ProductManagementPage onBack={goDashboard} />;
    if (view === 'track-order') return <OrderTrackingPage onBack={goDashboard} />;
    if (view === 'warehouse-status') return <WarehouseStatusPage onBack={goDashboard} />;

    // --- Form Views ---
    if (view === 'cut-pending' || view === 'depreciation') {
        return (
            <StockForms
                view={view}
                onBack={goDashboard}
                onSave={handleAction}
                cutForm={cutForm}
                setCutForm={setCutForm}
                depreciationForm={depreciationForm}
                setDepreciationForm={setDepreciationForm}
                onUpdateStock={updateStock}
            />
        );
    }

    if (view === 'import' || view === 'adjustment') {
        return (
            <div className="flex items-center justify-center min-h-[240px] text-sm text-slate-500">
                กำลังเปิดหน้า...
            </div>
        );
    }

    // --- VIEW: DASHBOARD (fallback สำหรับมุมมองที่ไม่รู้จัก) ---
    return (
        <GiftSpareDashboard
            items={items}
            filteredItems={filteredItems}
            search={search}
            onSearchChange={setSearch}
            showDiscontinued={showDiscontinued}
            onToggleDiscontinued={setShowDiscontinued}
            pageSize={pageSize}
            onPageSizeChange={setPageSize}
            onExport={handleExport}
            onStatusChange={handleStatusChange}
            getDaysSince={getDaysSince}
            onOrderNow={(alert) =>
                alert.stock === 0
                    ? syncGiftSpareHubToUrl(setView, setSearchParams, 'track-order')
                    : navigate('/premiums/receive')
            }
            onManageItem={() => syncGiftSpareHubToUrl(setView, setSearchParams, 'management')}
        />
    );
};

export default GiftSpareStockPage;
