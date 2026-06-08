/**
 * หน้า "บันทึกขายสินค้า / บริการหน้าร้าน" (Product Sales / POS Page)
 * ทำหน้าที่จัดการการขายสินค้าพรีเมียม อะไหล่ และงานบริการหน้าเคาน์เตอร์ (Point of Sale)
 */
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    TbBuildingStore, TbFileText, TbLayoutGrid, TbReceipt, TbChartBar
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader } from '@/components';
import { DashboardMainTable } from '@/features/premiums/components';

// Import ui Data & Types
import type { SaleItem, Product, InquiryRecord } from './types';
const PRODUCTS_UI_ONLY: Product[] = [];
const CUSTOMERS_UI_ONLY: any[] = [];
const INQUIRY_RECORDS_UI_ONLY: InquiryRecord[] = [];

type SalesReportRecord = {
    id: string;
    docNo: string;
    date: string;
    customer: string;
    items: string;
    total: number;
    status: string;
};

const SALES_REPORT_DATA: SalesReportRecord[] = [
    { id: '1', docNo: 'INV-260400042', date: '2024-04-11', customer: 'พระเจ้า จอร์จ', items: 'หมวกกันน็อก Index, น้ำมันเครื่อง 4T', total: 1250, status: 'ชำระแล้ว' },
    { id: '2', docNo: 'INV-260400041', date: '2024-04-10', customer: 'พระนเรศวร', items: 'ผ้าเบรกหน้า, ปะเก็นท่อไอเสีย', total: 850, status: 'ชำระแล้ว' },
    { id: '3', docNo: 'INV-260400040', date: '2024-04-09', customer: 'พระเครื่อง อัดกรอบ', items: 'เสื้อแจ็คเก็ต Sunshine, ถุงมือขี่รถ', total: 2400, status: 'รอดำเนินการ' },
    { id: '4', docNo: 'INV-260400039', date: '2024-04-08', customer: 'สมปอง ตำนาน', items: 'โซ่ DID 428H, น้ำมันเครื่อง 4T', total: 1400, status: 'ชำระแล้ว' },
];

// Import Modular Components
import SalesForm from './components/SalesForm';
import CartTable from './components/CartTable';
import ProductSearchModal from './components/ProductSearchModal';
import CustomerSearchModal from './components/CustomerSearchModal';
import InquiryModal from './components/InquiryModal';

interface ProductSalesPageProps {
    onBack?: () => void;
}

const ProductSalesPage: React.FC<ProductSalesPageProps> = ({ onBack }) => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'report' | 'form' | 'items' | 'vendor'>('report');
    const [cart, setCart] = useState<SaleItem[]>([]);
    const [salesReport] = useState<SalesReportRecord[]>(SALES_REPORT_DATA);
    const [reportFilter, setReportFilter] = useState('');
    const [reportDateFilter, setReportDateFilter] = useState({ mode: 'range', from: '', to: '' });

    const filteredSalesReport = useMemo(() => {
        const term = reportFilter.toLowerCase();
        return salesReport.filter((item) => {
            const normalized = `${item.docNo} ${item.customer} ${item.items}`.toLowerCase();
            if (!normalized.includes(term)) return false;
            if (reportDateFilter.mode === 'range' && reportDateFilter.from && reportDateFilter.to) {
                const itemDate = new Date(item.date);
                const fromDate = new Date(reportDateFilter.from);
                const toDate = new Date(reportDateFilter.to);
                return itemDate >= fromDate && itemDate <= toDate;
            }
            return true;
        });
    }, [salesReport, reportFilter, reportDateFilter]);

    const handleAsk = () => setShowInquiryModal(true);
    const handleBranchSearch = () => { };
    const handlePOSearch = () => { };
    const handleStaffSearch = () => { };

    // Main Form State
    const [headerForm, setHeaderForm] = useState({
        customerName: 'สมชาย สายลม',
        customerId: 'CUST-001',
        saleDate: new Date().toISOString().split('T')[0],
        invoiceNo: 'INV-260400042',
        poNo: '',
        paymentMethod: 'credit',
        vatType: 'exclude',
        vatRate: 7,
        isItemDiscountBaht: true,
        remark: '',
        branch: 'RT',
        salesPerson: 'SP137'
    });

    const [entryForm, setEntryForm] = useState({
        code: '',
        qty: 1,
        price: 0,
        name: '',
        category: 'ชุดส่งกำลัง',
        cost: 0,
        discount: 0,
        stock: 0
    });

    // UI States
    const [isProductSearchOpen, setIsProductSearchOpen] = useState(false);
    const [isCustomerSearchOpen, setIsCustomerSearchOpen] = useState(false);
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    const [productSearchQuery, setProductSearchQuery] = useState('');
    const [customerSearchQuery, setCustomerSearchQuery] = useState('');
    const [productSearchResults, setProductSearchResults] = useState<Product[]>([]);

    // Handlers
    const handleBack = () => {
        if (onBack) {
            onBack();
        } else {
            navigate('/premiums');
        }
    };

    const handleCodeChange = (code: string) => {
        const found = PRODUCTS_UI_ONLY.find(p => p.code === code);
        if (found) {
            setEntryForm(prev => ({
                ...prev, code, name: found.name, price: found.price, category: found.category, cost: found.cost, stock: found.stock
            }));
        } else {
            setEntryForm(prev => ({ ...prev, code, name: '', price: 0, cost: 0, stock: 0 }));
        }
    };

    const addToCart = () => {
        if (!entryForm.code || !entryForm.name || entryForm.qty <= 0) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณาระบุรหัสสินค้าที่ถูกต้องและจำนวน', 'warning');
            return;
        }
        const newItem: SaleItem = {
            id: Date.now().toString(),
            code: entryForm.code,
            name: entryForm.name,
            category: entryForm.category,
            qty: entryForm.qty,
            price: entryForm.price,
            cost: entryForm.cost,
            total: (entryForm.qty * entryForm.price) - entryForm.discount
        };
        setCart([...cart, newItem]);
        setEntryForm({ code: '', qty: 1, price: 0, name: '', category: 'ชุดส่งกำลัง', cost: 0, discount: 0, stock: 0 });
    };

    const handleProductSearch = () => {
        const term = productSearchQuery.toLowerCase();
        const filtered = PRODUCTS_UI_ONLY.filter(p => {
            return p.name.toLowerCase().includes(term) || p.code.toLowerCase().includes(term);
        });
        setProductSearchResults(filtered);
    };

    return (
        <>
            <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
                <StickyFormHeader
                    title="บันทึกขายสินค้า / บริการหน้าร้าน"
                    icon={TbReceipt}
                    onBack={handleBack}
                    onSave={() => {
                        if (cart.length === 0) return void Swal.fire('ตะกร้าว่าง', 'กรุณาเพิ่มสินค้าก่อนบันทึก', 'warning');
                        void Swal.fire({
                            title: 'ยืนยันการบันทึก',
                            text: 'คุณต้องการบันทึกรายการขายนี้ใช่หรือไม่?',
                            icon: 'question',
                            showCancelButton: true,
                            confirmButtonColor: '#ea580c',
                            confirmButtonText: 'บันทึกรายการ'
                        }).then((result) => {
                            if (result.isConfirmed) {
                                void Swal.fire('สำเร็จ', 'บันทึกรายการขายเรียบร้อยแล้ว', 'success');
                                setCart([]);
                            }
                        });
                    }}
                    onExit={handleBack}
                    onNew={() => {
                        setCart([]);
                        setHeaderForm({
                            customerName: '',
                            customerId: '',
                            saleDate: new Date().toISOString().split('T')[0],
                            invoiceNo: `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
                            paymentMethod: 'cash',
                            vatType: 'exclude',
                            vatRate: 7,
                            isItemDiscountBaht: true,
                            remark: '',
                            branch: 'RT',
                            salesPerson: 'SP137'
                        });
                    }}
                    onInquiry={() => setShowInquiryModal(true)}
                    recorderName={headerForm.salesPerson}
                    recordDate={headerForm.saleDate}
                    docNo={headerForm.invoiceNo}
                    docLabel="เลขที่ใบกำกับ/ใบเสร็จ"
                    topOffset="top-[64px]"
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'ขายสินค้า/บริการ' },
                        { label: 'แบบฟอร์มบันทึก', active: true }
                    ]}
                />

                {/* Navigation Tabs */}
                <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm">
                    {[
                        { id: 'report', label: 'รายงานการขาย', icon: TbChartBar },
                        { id: 'form', label: 'ฟอร์มการขาย', icon: TbFileText },
                        { id: 'items', label: 'รายการในตะกร้า', icon: TbLayoutGrid, count: cart.length }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === tab.id ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                        >
                            <tab.icon size={20} />
                            {tab.label}
                            {tab.count !== undefined && <span className="ml-1 bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-[10px]">{tab.count}</span>}
                        </button>
                    ))}
                </div>

                {/* Main Content Area */}
                <main className="flex-1 p-10 overflow-auto">
                    <div className="max-w-[1600px] mx-auto">
                        {/* Content Section */}
                        <div className="flex flex-col gap-8">
                            {activeTab === 'report' ? (
                                <DashboardMainTable
                                    title="รายงานการขาย"
                                    subtitle="สรุปยอดขายและรายการสินค้าที่ขายล่าสุด"
                                    icon={TbChartBar}
                                    searchConfig={{
                                        value: reportFilter,
                                        onChange: setReportFilter,
                                        placeholder: 'ค้นหาเลขที่ใบ, ลูกค้า, หรือรายการ'
                                    }}
                                    dateFilter={{
                                        value: reportDateFilter,
                                        onChange: setReportDateFilter,
                                        label: 'วันที่ขาย'
                                    }}
                                    onAsk={handleAsk}
                                    headerActions={(
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab('form')}
                                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-orange-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-black"
                                        >
                                            บันทึกขายสินค้า
                                        </button>
                                    )}
                                    columns={[
                                        { header: 'วันที่', key: 'date', width: '120px', className: 'text-slate-700' },
                                        { header: 'เลขที่ใบ', key: 'docNo', className: 'text-slate-700' },
                                        { header: 'ลูกค้า', key: 'customer', className: 'text-slate-700' },
                                        { header: 'รายการ', key: 'items', className: 'text-slate-700' },
                                        { header: 'ยอดรวม', key: 'total', align: 'right', className: 'text-slate-700' },
                                        { header: 'สถานะ', key: 'status', className: 'text-slate-700' },
                                    ]}
                                    data={filteredSalesReport.map(item => ({
                                        ...item,
                                        total: `฿${item.total.toLocaleString()}`
                                    }))}
                                    emptyMessage="ยังไม่มีบันทึกรายงานการขาย"
                                    onRowClick={() => setActiveTab('form')}
                                />
                            ) : activeTab === 'form' ? (
                                <SalesForm
                                    headerForm={headerForm}
                                    setHeaderForm={setHeaderForm}
                                    entryForm={entryForm}
                                    setEntryForm={setEntryForm}
                                    handleCodeChange={handleCodeChange}
                                    onProductSearch={() => {
                                        setProductSearchQuery('');
                                        setProductSearchResults([]);
                                        setIsProductSearchOpen(true);
                                    }}
                                    onCustomerSearch={() => setIsCustomerSearchOpen(true)}
                                    onBranchSearch={handleBranchSearch}
                                    onPOSearch={handlePOSearch}
                                    onStaffSearch={handleStaffSearch}
                                    addToCart={addToCart}
                                />
                            ) : activeTab === 'items' ? (
                                <CartTable
                                    cart={cart}
                                    onRemove={(id) => setCart(cart.filter(c => c.id !== id))}
                                />
                            ) : (
                                <div className="bg-white rounded-[40px] border border-slate-200 shadow-sm p-24 text-center">
                                    <TbBuildingStore size={100} className="mx-auto text-slate-100 mb-6" />
                                    <h3 className="text-2xl font-bold text-slate-800 mb-2 tracking-tight">ข้อมูลผู้จัดจำหน่าย</h3>
                                    <p className="text-sm text-slate-400 font-bold max-w-xs mx-auto italic underline decoration-slate-200 underline-offset-4 tracking-wide">กรุณาเลือกรหัสสินค้าเพื่อตรวจสอบข้อมูลผู้จำหน่ายหลัก</p>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>

            {/* Modals */}
            <ProductSearchModal
                isOpen={isProductSearchOpen}
                onClose={() => setIsProductSearchOpen(false)}
                searchQuery={productSearchQuery}
                setSearchQuery={setProductSearchQuery}
                searchResults={productSearchResults}
                handleSearch={handleProductSearch}
                handleCodeChange={handleCodeChange}
            />

            <CustomerSearchModal
                isOpen={isCustomerSearchOpen}
                onClose={() => setIsCustomerSearchOpen(false)}
                searchQuery={customerSearchQuery}
                setSearchQuery={setCustomerSearchQuery}
                customers={CUSTOMERS_UI_ONLY}
                onSelect={(customer) => setHeaderForm({ ...headerForm, customerId: customer.id, customerName: customer.name })}
            />

            <InquiryModal
                isOpen={showInquiryModal}
                onClose={() => setShowInquiryModal(false)}
                searchQuery={inquirySearch}
                setSearchQuery={setInquirySearch}
                searchType={inquirySearchType}
                setSearchType={setInquirySearchType}
                records={INQUIRY_RECORDS_UI_ONLY}
                onSelect={(r) => {
                    setHeaderForm(prev => ({
                        ...prev,
                        invoiceNo: r.docNo,
                        customerName: r.customer,
                        saleDate: r.date
                    }));
                    setShowInquiryModal(false);
                }}
            />
        </>
    );
};

export default ProductSalesPage;