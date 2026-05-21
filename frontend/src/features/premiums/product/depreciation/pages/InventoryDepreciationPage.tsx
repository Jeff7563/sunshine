/**
 * หน้า "บันทึกตัดค่าเสื่อมสินค้า" (Inventory Depreciation Page) - V4 Standard (Split View)
 * ทำหน้าที่บันทึกและสอบถามรายการตัดค่าเสื่อมสินค้าพรีเมียม / อะไหล่
 * คุณสมบัติหลัก:
 * 1. แสดงประวัติการตัดค่าเสื่อม (List View) พร้อมค้นหาและสอบถาม (Inquiry)
 * 2. ฟอร์มบันทึก (Entry Form) แยก Tab ข้อมูลทั่วไปและรายการสินค้า
 * 3. เลือกสินค้าจาก Mock แล้วคำนวณมูลค่าตัดค่าเสื่อมอัตโนมัติ
 */
import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import { 
    TbTrendingDown, 
    TbFileText,
    TbBox
} from 'react-icons/tb';
import { ScrollToTop, StickyFormHeader } from '@/features/premiums/components';

const DEPRECIATION_RECORDS = [
    { docNo: 'DP-260400042', date: '2026-04-29', staff: 'SP137', branch: 'RT', itemsCount: 2, totalValue: 5770, status: 'สำเร็จ' },
    { docNo: 'DP-260400043', date: '2026-04-30', staff: 'SP102', branch: 'HQ', itemsCount: 1, totalValue: 950, status: 'รอดำเนินการ' },
];

const DEPRECIATION_PRODUCTS = [
    { code: 'GF-001', name: 'หมวกกันน็อก Premium', category: 'ของแถม', stock: 12, unitPrice: 1500 },
    { code: 'SP-002', name: 'ชุดเครื่องมืออเนกประสงค์', category: 'อะไหล่', stock: 8, unitPrice: 2200 },
];

// Import Modular Components
import DepreciationHistory from '../components/DepreciationHistory';
import DepreciationForm from '../components/DepreciationForm';
import DepreciationItems from '../components/DepreciationItems';
import InquiryModal from '../components/InquiryModal';

const InventoryDepreciationPage = () => {
    // Navigation State: 'list' or 'entry'
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('code');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');
    
    const [selectedItemCode, setSelectedItemCode] = useState('');
    const selectedProduct = useMemo(() => {
        return DEPRECIATION_PRODUCTS.find(p => p.code === selectedItemCode);
    }, [selectedItemCode]);

    const [form, setForm] = useState({
        branch: 'RT',
        employee: 'SP137',
        depDate: new Date().toISOString().split('T')[0],
        docNo: 'DP-260400042',
        warehouse: '01 (สำนักงานใหญ่)',
        remark: '',
        refDoc: '',
        depType: 'normal'
    });

    const submitDepreciation = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกค่าเสื่อม?',
            text: 'ระบบจะทำการปรับลดมูลค่าสินค้าและบันทึกประวัติทันที',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยันบันทึก',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-[2rem]',
                confirmButton: 'rounded-xl font-bold px-8',
                cancelButton: 'rounded-xl font-bold px-8'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({ 
                    title: 'สำเร็จ!', 
                    text: 'บันทึกรายการค่าเสื่อมสภาพเรียบร้อยแล้ว', 
                    icon: 'success', 
                    confirmButtonColor: '#ea580c',
                    customClass: {
                        popup: 'rounded-[2rem]',
                        confirmButton: 'rounded-xl font-bold px-8'
                    }
                });
                setView('list');
            }
        });
    };

    // --- VIEW: LIST (HISTORY) ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
                <DepreciationHistory 
                    records={DEPRECIATION_RECORDS}
                    search={search}
                    setSearch={setSearch}
                    onNewEntry={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    onRowClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                />
                <ScrollToTop />
            </div>
        );
    }

    // --- VIEW: ENTRY (FORM) ---
    return (
        <div className="bg-[#f8fafc] min-h-screen font-sans flex flex-col -mt-6 -mx-6">
            {/* 📍 Sticky Header Standard V4 */}
            <StickyFormHeader 
                title="บันทึกค่าเสื่อมสภาพสินค้า (Inventory Depreciation)"
                icon={TbTrendingDown}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'ตัดค่าเสื่อมสินค้า', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={submitDepreciation}
                onInquiry={() => setShowInquiryModal(true)}
                onExit={() => setView('list')}
                onNew={() => {
                    setSelectedItemCode('');
                    setForm({
                        ...form,
                        remark: '',
                        refDoc: '',
                        depDate: new Date().toISOString().split('T')[0]
                    });
                }} 
                recorderName="SP137 (แอดมิน)"
                recordDate={new Date().toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}
                docNo="DP-2604XXXX"
                docLabel="เลขที่เอกสาร"
            />

            {/* Tabs Section Standard V4 */}
            <div className="bg-white border-b border-gray-100 px-8 py-1 flex items-center gap-8 shadow-sm relative z-10">
                <button 
                    onClick={() => setEntryTab('info')}
                    className={`flex items-center gap-2 px-6 py-4 text-sm font-black transition-all relative ${entryTab === 'info' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    <TbFileText size={20} />
                    <span>ข้อมูลการตัดค่าเสื่อม</span>
                    {entryTab === 'info' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-t-full" />}
                </button>
                <button 
                    onClick={() => setEntryTab('items')}
                    className={`flex items-center gap-2 px-6 py-4 text-sm font-black transition-all relative ${entryTab === 'items' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                    <TbBox size={20} />
                    <span>รายการสินค้าที่เลือก (1)</span>
                    {entryTab === 'items' && <div className="absolute bottom-0 left-0 right-0 h-1 bg-orange-500 rounded-t-full" />}
                </button>
            </div>

            <div className="flex-1 p-10 overflow-y-auto max-w-[1600px] mx-auto w-full pb-24">
                {/* Body Content */}
                {entryTab === 'info' ? (
                    <DepreciationForm 
                        form={form}
                        setForm={setForm}
                        selectedItemCode={selectedItemCode}
                        selectedProduct={selectedProduct}
                        onItemSearch={() => setShowInquiryModal(true)}
                    />
                ) : (
                    <DepreciationItems />
                )}
            </div>

                {/* Inquiry Modal */}
                <InquiryModal 
                    isOpen={showInquiryModal}
                    onClose={() => setShowInquiryModal(false)}
                    searchQuery={inquirySearch}
                    setSearchQuery={setInquirySearch}
                    searchType={inquirySearchType}
                    setSearchType={setInquirySearchType}
                    products={DEPRECIATION_PRODUCTS}
                    onSelect={(p) => {
                        setSelectedItemCode(p.code);
                        setShowInquiryModal(false);
                    }}
                />
            </div>
        </div>
    );
};

export default InventoryDepreciationPage;
