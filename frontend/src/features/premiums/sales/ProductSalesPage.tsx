/**
 * หน้า "บันทึกขายสินค้า / บริการหน้าร้าน" (Product Sales / POS Page)
 * ทำหน้าที่จัดการการขายสินค้าพรีเมียม อะไหล่ และงานบริการหน้าเคาน์เตอร์ (Point of Sale)
 *
 * UI Pattern: StepFormLayout + StickyFormHeader (@/components/layout)
 * — ตามแบบหน้า StockReceivePage (stock/pd/stock-receive)
 */
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    TbBuildingStore, TbFileText, TbLayoutGrid, TbReceipt
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StepFormLayout, ScrollToTop } from '@/components/layout';
import { StickyFormHeader } from '@/features/premiums/components';
import { PageTitle } from '@/components';
import { BodyText } from '@/components/data-display/Typography';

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
import SalesForm from './components/sales/SalesForm';
import CartTable from './components/sales/CartTable';
import ProductSearchModal from './components/sales/ProductSearchModal';
import CustomerSearchModal from './components/sales/CustomerSearchModal';
import InquiryModal from './components/sales/InquiryModal';
import SalesHistory from './components/sales/SalesHistory';
import { useSetupWarehouse } from '@/features/parameters/setup-organization/warehouse';
import { useEmployee } from '@/features/parameters/setup-organization/employees';
import { useNumberSetup } from '@/features/parameters/setup-document/setup-number';
import { BranchModal, StaffModal, POModal } from './components/sales/BranchStaffPOModals';

interface ProductSalesPageProps {
    onBack?: () => void;
}

const ProductSalesPage: React.FC<ProductSalesPageProps> = ({ onBack }) => {
    const navigate = useNavigate();

    // View States
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'form' | 'items'>('form');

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
    
    // API Data Hooks
    const { items: warehouses } = useSetupWarehouse();
    const { data: employees } = useEmployee();
    const { activeDocumentCodes: setupDocumentCodes } = useNumberSetup();

    // Modal States
    const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
    const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
    const [isPOModalOpen, setIsPOModalOpen] = useState(false);

    // Search States for Modals
    const [branchSearchQuery, setBranchSearchQuery] = useState('');
    const [staffSearchQuery, setStaffSearchQuery] = useState('');
    const [poSearchQuery, setPOSearchQuery] = useState('');

    const handleBranchSearch = () => setIsBranchModalOpen(true);
    const handlePOSearch = () => setIsPOModalOpen(true);
    const handleStaffSearch = () => setIsStaffModalOpen(true);

    // Map Warehouse items to Modal format (code, name)
    const branchOptions = useMemo(() => 
        (warehouses || []).map(w => ({
            code: w.warehouse_code,
            name: `${w.warehouse_name} (${w.branch_name || 'ไม่ทราบสาขา'})`,
            original: w
        })), [warehouses]);

    const staffOptions = useMemo(() => 
        (employees || []).map(emp => ({
            code: emp.employee_code,
            name: `${emp.first_name} ${emp.last_name}`,
            original: emp
        })), [employees]);

    // Map Setup Document Codes to PO Modal format
    const poOptions = useMemo(() => 
        (setupDocumentCodes || []).map(doc => ({
            no: doc.code,
            supplier: doc.label,
            date: '-',
            amount: 0,
            status: 'รหัสเอกสาร'
        })), [setupDocumentCodes]);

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

    const handleProductSearch = () => {
        const term = productSearchQuery.toLowerCase();
        const filtered = PRODUCTS_UI_ONLY.filter(p => {
            return p.name.toLowerCase().includes(term) || p.code.toLowerCase().includes(term);
        });
        setProductSearchResults(filtered);
    };

    const handleNew = () => {
        setCart([]);
        setHeaderForm({
            customerName: '',
            customerId: '',
            saleDate: new Date().toISOString().split('T')[0],
            invoiceNo: `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
            poNo: '',
            paymentMethod: 'cash',
            vatType: 'exclude',
            vatRate: 7,
            isItemDiscountBaht: true,
            remark: '',
            branch: 'RT',
            salesPerson: 'SP137'
        });
        setEntryTab('form');
    };

    const handleSave = () => {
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
                setView('list');
            }
        });
    };

    // Step items for StepFormLayout sidebar
    const stepItems = [
        {
            id: 'form',
            title: 'ฟอร์มการขาย',
            subtitle: 'ข้อมูลหัวเอกสารและสินค้า',
            isActive: entryTab === 'form',
            onClick: () => setEntryTab('form'),
        },
        {
            id: 'items',
            title: 'รายการในตะกร้า',
            subtitle: `${cart.length} รายการที่เลือกแล้ว`,
            isActive: entryTab === 'items',
            onClick: () => setEntryTab('items'),
        },
    ];

    return (
        <>
            {view === 'list' ? (
                <SalesHistory
                    records={filteredSalesReport.map(item => ({
                        ...item,
                        total: `฿${item.total.toLocaleString()}`
                    }))}
                    search={reportFilter}
                    setSearch={setReportFilter}
                    dateFilter={reportDateFilter}
                    setDateFilter={setReportDateFilter}
                    setView={setView}
                    onAsk={handleAsk}
                    onBack={handleBack}
                />
            ) : (
                <StepFormLayout
                    header={
                        <StickyFormHeader
                            title="บันทึกขายสินค้า / บริการหน้าร้าน"
                            icon={TbReceipt}
                            onBack={() => setView('list')}
                            onSave={handleSave}
                            onNew={handleNew}
                            onInquiry={() => setShowInquiryModal(true)}
                            recorderName={headerForm.salesPerson}
                            recordDate={headerForm.saleDate}
                            docNo={headerForm.invoiceNo}
                            docLabel="เลขที่ใบกำกับ/ใบเสร็จ"
                        />
                    }
                    steps={stepItems}
                >
                    {/* Main Content Card */}
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                        {/* Card Header */}
                        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-zinc-800">
                                {entryTab === 'form' ? (
                                    <><TbFileText className="text-primary-500 w-6 h-6" /> <PageTitle>ฟอร์มการขาย</PageTitle></>
                                ) : (
                                    <><TbLayoutGrid className="text-primary-500 w-6 h-6" /> <PageTitle>รายการสินค้าในตะกร้า</PageTitle></>
                                )}
                            </div>
                            <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
                                {headerForm.invoiceNo || 'รายการใหม่'}
                            </BodyText>
                        </div>

                        {/* Card Body */}
                        <div className="p-6">
                            {entryTab === 'form' ? (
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
                                />
                            ) : (
                                <CartTable
                                    cart={cart}
                                    onRemove={(id) => setCart(cart.filter(c => c.id !== id))}
                                />
                            )}
                        </div>
                    </div>

                    <ScrollToTop />
                </StepFormLayout>
            )}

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

            <BranchModal
                isOpen={isBranchModalOpen}
                onClose={() => setIsBranchModalOpen(false)}
                searchQuery={branchSearchQuery}
                setSearchQuery={setBranchSearchQuery}
                branches={branchOptions}
                onSelect={(b) => setHeaderForm({ ...headerForm, branch: b.code })}
            />

            <StaffModal
                isOpen={isStaffModalOpen}
                onClose={() => setIsStaffModalOpen(false)}
                searchQuery={staffSearchQuery}
                setSearchQuery={setStaffSearchQuery}
                staffs={staffOptions}
                onSelect={(s) => setHeaderForm({ ...headerForm, salesPerson: s.code })}
            />

            <POModal
                isOpen={isPOModalOpen}
                onClose={() => setIsPOModalOpen(false)}
                searchQuery={poSearchQuery}
                setSearchQuery={setPOSearchQuery}
                poNumbers={poOptions}
                onSelect={(po) => setHeaderForm({ ...headerForm, poNo: po.no })}
            />
        </>
    );
};

export default ProductSalesPage;
