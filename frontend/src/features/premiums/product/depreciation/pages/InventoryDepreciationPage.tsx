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
import { ScrollToTop, StepFormLayout } from '@/components/layout';
import { StickyFormHeader } from '@/features/premiums/components';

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
    const steps = [
        {
            id: 'info',
            title: 'ข้อมูลการตัดค่าเสื่อม',
            subtitle: 'ระบุรายละเอียดเอกสาร',
            isActive: entryTab === 'info',
            onClick: () => { setEntryTab('info'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
        },
        {
            id: 'items',
            title: 'รายการสินค้า',
            subtitle: 'ระบุสินค้าที่ต้องการตัดค่าเสื่อม',
            isActive: entryTab === 'items',
            onClick: () => { setEntryTab('items'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
        }
    ];

    return (
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            <StepFormLayout
                header={
                    <StickyFormHeader 
                        title="บันทึกค่าเสื่อมสภาพสินค้า (Inventory Depreciation)"
                        icon={TbTrendingDown}
                        onBack={() => setView('list')}
                        onSave={submitDepreciation}
                        onInquiry={() => setShowInquiryModal(true)}
                        onNew={() => {}} 
                        recorderName="SP137 (แอดมิน)"
                        recordDate="29 เม.ย. 2569"
                        docNo="DP-2604XXXX"
                        docLabel="เลขที่เอกสาร"
                        topOffset="top-[64px]"
                    />
                }
                steps={steps}
                tools={
                    <button 
                        onClick={() => setShowInquiryModal(true)} 
                        className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:border-primary-500 hover:text-primary-600 transition-all flex items-center justify-center gap-2"
                    >
                        <TbFileText size={18} />
                        ค้นหาเอกสารอ้างอิง
                    </button>
                }
            >
                <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8 flex-1 animate-fadeIn">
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
            </StepFormLayout>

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
    );
};

export default InventoryDepreciationPage;
