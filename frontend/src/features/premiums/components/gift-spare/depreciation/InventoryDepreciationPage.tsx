/**
 * หน้า "บันทึกตัดค่าเสื่อมสินค้า" (Inventory Depreciation Page)
 * ทำหน้าที่จัดการการบันทึกปรับลดมูลค่าสินค้าพรีเมียมและอะไหล่ตามสภาพการใช้งานหรือระยะเวลาที่ผ่านไป
 */
import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import { 
    TbTrendingDown, 
    TbFileText
} from 'react-icons/tb';
import { ScrollToTop, StickyFormHeader } from '../../../../stock/components';

// Import Mock Data & Types
import { 
    MOCK_RECORDS, MOCK_PRODUCTS 
} from './mockData';

// Import Modular Components
import DepreciationHistory from './components/DepreciationHistory';
import DepreciationForm from './components/DepreciationForm';
import DepreciationItems from './components/DepreciationItems';
import InquiryModal from './components/InquiryModal';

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
        return MOCK_PRODUCTS.find(p => p.code === selectedItemCode);
    }, [selectedItemCode]);

    const [form, setForm] = useState({
        branch: 'RT',
        employee: 'SP137',
        depDate: '2026-04-29',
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
            cancelButtonText: 'ยกเลิก'
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({ title: 'สำเร็จ!', text: 'บันทึกรายการค่าเสื่อมสภาพเรียบร้อยแล้ว', icon: 'success', confirmButtonColor: '#ea580c' });
                setView('list');
            }
        });
    };

    // --- VIEW: LIST (HISTORY) ---
    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans">
                <DepreciationHistory 
                    records={MOCK_RECORDS}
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
        <div className="bg-[#f8fafc] min-h-screen font-sans">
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
                onNew={() => {}} 
                recorderName="SP137 (แอดมิน)"
                recordDate="29 เม.ย. 2569"
                docNo="DP-2604XXXX"
                docLabel="เลขที่เอกสาร"
                topOffset="top-[64px]"
            />

            <div className="max-w-[1600px] mx-auto p-10 space-y-10 flex flex-col">
                {/* Tabs Section Standard V4 */}
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden flex">
                    <button 
                        onClick={() => {
                            setEntryTab('info');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`flex-1 py-6 flex items-center justify-center gap-3 text-base font-semibold transition-all border-b-4 ${entryTab === 'info' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                    >
                        <TbFileText size={22} /> ข้อมูลการตัดค่าเสื่อม
                    </button>
                    <button 
                        onClick={() => {
                            setEntryTab('items');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`flex-1 py-6 flex items-center justify-center gap-3 text-base font-semibold transition-all border-b-4 ${entryTab === 'items' ? 'border-orange-600 text-orange-600 bg-white' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                    >
                        <TbTrendingDown size={22} /> รายการสินค้า
                    </button>
                </div>

                {/* Body */}
                <div className="p-8 flex-1 overflow-y-auto min-h-[500px]">
                    {entryTab === 'info' ? (
                        <DepreciationForm 
                            form={form}
                            setForm={setForm}
                            selectedItemCode={selectedItemCode}
                            setSelectedItemCode={setSelectedItemCode}
                            selectedProduct={selectedProduct}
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
                    products={MOCK_PRODUCTS}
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
