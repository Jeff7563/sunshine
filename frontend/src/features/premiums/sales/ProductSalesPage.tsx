/**
 * หน้า "บันทึกขายสินค้า / บริการหน้าร้าน" (Product Sales / POS Page)
 * ทำหน้าที่จัดการการขายสินค้าพรีเมียม อะไหล่ และงานบริการหน้าเคาน์เตอร์ (Point of Sale)
 */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    TbBuildingStore, TbFileText, TbReceipt
} from 'react-icons/tb';
import Swal from 'sweetalert2';
import { StickyFormHeader, BodyText } from '@/features/premiums/components';

// Import Mock Data & Types
import {
    MOCK_BRANCHES, MOCK_EMPLOYEES, MOCK_PO_NUMBERS
} from '../mockData';
import type { SaleItem, Product, InquiryRecord } from './types';
const PRODUCTS_UI_ONLY: Product[] = [];
const CUSTOMERS_UI_ONLY: any[] = [];
const INQUIRY_RECORDS_UI_ONLY: InquiryRecord[] = [];

// Import Modular Components
import SalesForm from './components/SalesForm';
import CartTable from './components/CartTable';
import SalesSummary from './components/SalesSummary';
import ProductSearchModal from './components/ProductSearchModal';
import CustomerSearchModal from './components/CustomerSearchModal';
import InquiryModal from './components/InquiryModal';
import { BranchModal, StaffModal, POModal } from './components/BranchStaffPOModals';

interface ProductSalesPageProps {
    onBack?: () => void;
}

const ProductSalesPage: React.FC<ProductSalesPageProps> = ({ onBack }) => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'form' | 'items' | 'vendor'>('form');
    const [cart, setCart] = useState<SaleItem[]>([]);

    // Main Form State
    const [headerForm, setHeaderForm] = useState({
        customerName: 'สมชาย สายลม',
        customerId: 'CUST-001',
        saleDate: new Date().toISOString().split('T')[0],
        invoiceNo: 'INV-260400042',
        paymentMethod: 'credit',
        vatType: 'exclude',
        vatRate: 7,
        isItemDiscountBaht: true,
        remark: '',
        branch: 'RT',
        salesPerson: 'SP137',
        poNo: ''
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
    const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
    const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
    const [isPOModalOpen, setIsPOModalOpen] = useState(false);

    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    const [productSearchQuery, setProductSearchQuery] = useState('');
    const [customerSearchQuery, setCustomerSearchQuery] = useState('');
    const [branchSearchQuery, setBranchSearchQuery] = useState('');
    const [staffSearchQuery, setStaffSearchQuery] = useState('');
    const [poSearchQuery, setPOSearchQuery] = useState('');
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
                            salesPerson: 'SP137',
                            poNo: ''
                        });
                    }}
                    onInquiry={() => setShowInquiryModal(true)}
                    recorderName={headerForm.salesPerson}
                    recordDate={headerForm.saleDate}
                    docNo={headerForm.invoiceNo}
                    docLabel="เลขที่ใบกำกับ/ใบเสร็จ"
                    newButtonClassName="px-4 py-2 bg-orange-500 hover:bg-black text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                    saveButtonClassName="px-5 py-2 bg-orange-500 hover:bg-black text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm"
                    topOffset="top-[64px]"
                    breadcrumbs={[
                        { label: 'พรีเมียม / ของแถม' },
                        { label: 'ขายสินค้า/บริการ' },
                        { label: 'แบบฟอร์มบันทึก', active: true }
                    ]}
                />

                {/* Navigation Tabs */}
                <div className="flex gap-8 px-10 border-b border-gray-200">
                    {[
                        { id: 'form', label: 'ฟอร์มการขาย', icon: TbReceipt },
                        { id: 'items', label: 'รายการในตะกร้า', icon: TbFileText },
                        { id: 'vendor', label: 'ผู้จัดจำหน่าย', icon: TbBuildingStore }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => {
                                setActiveTab(tab.id as any);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className={`flex items-center gap-3 px-4 py-5 text-sm font-bold border-b-[3px] transition-all ${activeTab === tab.id ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                        >
                            <tab.icon size={20} />
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Main Content Area */}
                <main className="flex-1 p-10 overflow-auto">
                    {activeTab === 'form' ? (
                        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                            <div className="lg:col-span-8">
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
                                    onBranchSearch={() => { setBranchSearchQuery(''); setIsBranchModalOpen(true); }}
                                    onPOSearch={() => { setPOSearchQuery(''); setIsPOModalOpen(true); }}
                                    onStaffSearch={() => { setStaffSearchQuery(''); setIsStaffModalOpen(true); }}
                                    addToCart={addToCart}
                                />
                            </div>

                            <div className="lg:col-span-4">
                                <SalesSummary
                                    headerForm={headerForm}
                                    setHeaderForm={setHeaderForm}
                                    cart={cart}
                                    onCustomerSearch={() => setIsCustomerSearchOpen(true)}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="w-full space-y-8">
                            {activeTab === 'items' ? (
                                <CartTable
                                    cart={cart}
                                    onRemove={(id) => setCart(cart.filter(c => c.id !== id))}
                                />
                            ) : (
                                <div className="py-16 text-center">
                                    <TbBuildingStore size={72} className="mx-auto text-slate-200 mb-4" />
                                    <h3 className="text-2xl font-bold text-slate-800 mb-2 tracking-tight">ข้อมูลผู้จัดจำหน่าย</h3>
                                    <BodyText className="text-sm text-slate-400 font-bold max-w-xs mx-auto tracking-wide">กรุณาเลือกรหัสสินค้าเพื่อตรวจสอบข้อมูลผู้จำหน่ายหลัก</BodyText>
                                </div>
                            )}
                        </div>
                    )}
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

            <BranchModal
                isOpen={isBranchModalOpen}
                onClose={() => setIsBranchModalOpen(false)}
                searchQuery={branchSearchQuery}
                setSearchQuery={setBranchSearchQuery}
                branches={MOCK_BRANCHES}
                onSelect={(b) => setHeaderForm({ ...headerForm, branch: b.code })}
            />

            <StaffModal
                isOpen={isStaffModalOpen}
                onClose={() => setIsStaffModalOpen(false)}
                searchQuery={staffSearchQuery}
                setSearchQuery={setStaffSearchQuery}
                staffs={MOCK_EMPLOYEES}
                onSelect={(s) => setHeaderForm({ ...headerForm, salesPerson: s.code })}
            />

            <POModal
                isOpen={isPOModalOpen}
                onClose={() => setIsPOModalOpen(false)}
                searchQuery={poSearchQuery}
                setSearchQuery={setPOSearchQuery}
                poNumbers={MOCK_PO_NUMBERS}
                onSelect={(po) => setHeaderForm({ ...headerForm, poNo: po.no })}
            />
        </>
    );
};

export default ProductSalesPage;