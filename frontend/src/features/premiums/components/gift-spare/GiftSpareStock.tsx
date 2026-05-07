/**
 * หน้า "สต๊อกของแถม + อะไหล่" (Gift & Spare Parts Stock Dashboard)
 * Refactored into modular components for better maintainability.
 */
import { useMemo, useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
    TbBox, TbTruckReturn, TbBuildingWarehouse,
    TbShoppingCart, TbFileExport, TbArrowsRightLeft
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';   

// Sub-components
import StockAlerts from './stock/StockAlerts';
import StockTable from './stock/StockTable';
import StockForms from './stock/StockForms';
import ProductSalesPage from '../sales/ProductSalesPage';
import ProductManagementPage from './ProductManagementPage';
import OrderTrackingPage from './OrderTrackingPage';
import WarehouseStatusPage from './WarehouseStatusPage';
import { PageHeader } from '../../../stock/components';

// Constants & Types
import { INITIAL_ITEMS, GiftStockItem } from './stock/constants';

const GiftSpareStockPage = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const initialView = (searchParams.get('view') as any) || 'dashboard';
    
    // Navigation State
    const [view, setView] = useState<'dashboard' | 'cut-pending' | 'front-sale' | 'depreciation' | 'import' | 'management' | 'track-order' | 'warehouse-status'>(initialView);
    
    // Data States
    const [items, setItems] = useState<GiftStockItem[]>(INITIAL_ITEMS);
    const [search, setSearch] = useState('');
    const [showDiscontinued, setShowDiscontinued] = useState(true);
    const [pageSize, setPageSize] = useState<number>(10);
    const [alertPageSize, setAlertPageSize] = useState<number>(5);

    // Form States
    const [cutForm, setCutForm] = useState({ itemCode: '', qty: 1, contractNo: '', port: '' });
    const [depreciationForm, setDepreciationForm] = useState({ itemCode: '', qty: 1, rate: 0, reason: '' });

    // Sync view with URL params
    useEffect(() => {
        const v = searchParams.get('view');
        if (v) setView(v as any);
        else setView('dashboard');
    }, [searchParams]);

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
                setView('dashboard');
            }
        });
    };

    // --- VIEW: DASHBOARD ---
    if (view === 'dashboard') {
        return (
            <div className="flex flex-col gap-10">
                <PageHeader 
                    icon={TbBox} 
                    title="สต็อกของแถม + อะไหล่" 
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'สต็อกของแถม + อะไหล่', active: true }
                    ]} 
                />

                {/* Quick Actions */}
                <div className="space-y-4">
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-1.5 h-6 bg-orange-600 rounded-full" />
                        <h2 className="text-2xl font-bold text-gray-800">บันทึกด่วน</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { label: 'รับสินค้าเข้าสต็อก', icon: TbBuildingWarehouse, desc: 'บันทึกรับของแถมใหม่เข้าสู่คลัง', path: '/premiums/receive' },
                            { label: 'ขายสินค้าหน้าร้าน', icon: TbShoppingCart, desc: 'ขายปลีกตัดสต๊อกทันที', path: '/premiums/sales' },
                            { label: 'ติดตามใบสั่งซื้อ', icon: TbShoppingCart, desc: 'ตรวจสอบสถานะการสั่งซื้อและกำหนดรับของ', view: 'track-order' },
                            { label: 'เบิกสินค้า (Picking Slip)', icon: TbFileExport, desc: 'จ่ายของตามสัญญา/Port', path: '/premiums/withdrawal' },
                            { label: 'ส่งคืนผู้จำหน่าย', icon: TbTruckReturn, desc: 'บันทึกส่งของคืน Vendor', path: '/premiums/return-vendor' },
                            { label: 'รับคืน/เปลี่ยนสินค้า', icon: TbArrowsRightLeft, desc: 'บันทึกรับคืนหรือเปลี่ยนสินค้า', path: '/premiums/return-exchange' },
                            { label: 'สถานะคลังสินค้าทั้งหมด', icon: TbBuildingWarehouse, desc: 'ตรวจสอบสถานะและรายการสินค้าในแต่ละคลัง', view: 'warehouse-status' },
                        ].map((act, i) => (
                            <button 
                                key={i} 
                                onClick={() => {
                                    if (act.view) setView(act.view as any);
                                    else navigate(act.path!);
                                }} 
                                className="flex flex-col text-left p-6 bg-white border border-gray-100 rounded-[2rem] transition-all hover:shadow-xl hover:border-orange-200 hover:-translate-y-1 active:scale-95 group"
                            >
                                <div className="flex items-center gap-5">
                                    <div className="w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center bg-orange-50 text-orange-600 border border-orange-100 shadow-sm transition-all group-hover:bg-orange-600 group-hover:text-white group-hover:scale-110">
                                        <act.icon size={28} />
                                    </div>
                                    <div className="flex flex-col">
                                        <h4 className="text-lg font-black text-gray-800 group-hover:text-orange-700 transition-colors leading-tight">{act.label}</h4>
                                        <p className="text-[11px] font-bold mt-1 text-gray-400 uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">Quick Action</p>
                                    </div>
                                </div>
                                <p className="text-sm font-bold mt-5 text-gray-400 leading-relaxed group-hover:text-gray-500">{act.desc}</p>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Alerts Section */}
                <StockAlerts 
                    items={items}
                    pageSize={alertPageSize}
                    setPageSize={setAlertPageSize}
                    onOrderNow={(alert) => alert.stock === 0 ? setView('track-order') : navigate('/premiums/receive')}
                    onManageItem={() => setView('management')}
                    getDaysSince={getDaysSince}
                />

                {/* Inventory Table */}
                <StockTable 
                    data={filteredItems}
                    pageSize={pageSize}
                    onPageSizeChange={setPageSize}
                    search={search}
                    onSearchChange={setSearch}
                    showDiscontinued={showDiscontinued}
                    onToggleDiscontinued={setShowDiscontinued}
                    onExport={handleExport}
                    onStatusChange={handleStatusChange}
                />
                <div className="pb-10" />
            </div>
        );
    }

    // --- Navigation Views ---
    if (view === 'front-sale') return <ProductSalesPage onBack={() => { setSearchParams({}); setView('dashboard'); }} />;
    if (view === 'management') return <ProductManagementPage onBack={() => { setSearchParams({}); setView('dashboard'); }} />;
    if (view === 'track-order') return <OrderTrackingPage onBack={() => { setSearchParams({}); setView('dashboard'); }} />;
    if (view === 'warehouse-status') return <WarehouseStatusPage onBack={() => { setSearchParams({}); setView('dashboard'); }} />;

    // --- Form Views ---
    if (view === 'cut-pending' || view === 'depreciation') {
        return (
            <StockForms 
                view={view}
                onBack={() => { setSearchParams({}); setView('dashboard'); }}
                onSave={handleAction}
                cutForm={cutForm}
                setCutForm={setCutForm}
                depreciationForm={depreciationForm}
                setDepreciationForm={setDepreciationForm}
                onUpdateStock={updateStock}
            />
        );
    }

    return null;
};

export default GiftSpareStockPage;
