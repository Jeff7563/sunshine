/**
 * หน้า "บันทึกคืนสินค้า / เปลี่ยนสินค้า" (Premiums Return & Exchange Page)
 * ทำหน้าที่จัดการการรับคืนสินค้าพรีเมียมจากลูกค้า หรือการเปลี่ยนสินค้าในกรณีชำรุดหรือผิดพลาด
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { 
    TbArrowBackUp, 
    TbFileText,
    TbLayoutGrid
} from 'react-icons/tb';

// Standard Components
import { 
    ScrollToTop, 
    StickyFormHeader
} from '../../../../stock/components';

// Import Mock Data & Components
import { MOCK_RECORDS, INITIAL_FORM_STATE, ReturnRecord } from './mockData';
import ReturnHistory from './components/ReturnHistory';
import ReturnForm from './components/ReturnForm';
import ReturnSidebar from './components/ReturnSidebar';
import ReturnItemsView from './components/ReturnItemsView';
import ReturnInquiryModal from './components/ReturnInquiryModal';

const PremiumsReturnPage = () => {
    // Navigation State
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    
    // Data State
    const [records] = useState<ReturnRecord[]>(MOCK_RECORDS);
    const [form, setForm] = useState(INITIAL_FORM_STATE);

    const submitRecord = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกรายการ?',
            text: 'คุณต้องการบันทึกใบรับคืน/เปลี่ยนสินค้าเลขที่ ' + form.docNo + ' ใช่หรือไม่?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#f97316',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'ยืนยันการบันทึก',
            cancelButtonText: 'ยกเลิก',
            customClass: {
                popup: 'rounded-3xl',
                confirmButton: 'rounded-xl px-8 py-3 font-bold',
                cancelButton: 'rounded-xl px-8 py-3 font-bold'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    if (view === 'list') {
        return (
            <div className="p-8 bg-[#f8fafc] min-h-screen font-sans space-y-8">
                <ReturnHistory 
                    records={records}
                    search={search}
                    setSearch={setSearch}
                    onNew={() => {
                        setForm({
                            ...INITIAL_FORM_STATE,
                            docNo: `RTN-${Date.now().toString().slice(-8)}`,
                        });
                        setView('entry');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onRowClick={() => { setView('entry'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                />
                <ScrollToTop />
            </div>
        );
    }

    return (
        <div className="bg-[#f8fafc] min-h-screen font-sans">
            <StickyFormHeader 
                title="บันทึกรับคืน / เปลี่ยนสินค้า"
                icon={TbArrowBackUp}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: 'คืน/เปลี่ยนสินค้า', onClick: () => setView('list') },
                    { label: 'แบบฟอร์มบันทึก', active: true }
                ]}
                onBack={() => setView('list')}
                onSave={submitRecord}
                onExit={() => setView('list')}
                onNew={() => {}}
                onInquiry={() => setShowInquiryModal(true)}
                recorderName="SP137 (แอดมิน)"
                recordDate={form.date + ' ' + form.time}
                docNo={form.docNo}
                docLabel="เลขที่เอกสารคืน"
                topOffset="top-[64px]"
            />

            {/* Navigation Tabs */}
            <div className="flex gap-8 px-14 border-b border-slate-200 bg-white shadow-sm">
                {[
                    { id: 'info', label: 'ข้อมูลเอกสาร', icon: TbFileText },
                    { id: 'items', label: 'รายการสินค้าคืน', icon: TbLayoutGrid }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => {
                            setEntryTab(tab.id as any);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${entryTab === tab.id ? 'text-orange-600 border-orange-600' : 'text-slate-400 border-transparent hover:text-slate-600'}`}
                    >
                        <tab.icon size={20} />
                        {tab.label}
                    </button>
                ))}
            </div>

            <main className="max-w-[1600px] mx-auto p-10 space-y-10">
                {entryTab === 'info' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                        <div className="lg:col-span-8">
                            <ReturnForm form={form} setForm={setForm} />
                        </div>
                        <div className="lg:col-span-4">
                            <ReturnSidebar form={form} setForm={setForm} />
                        </div>
                    </div>
                ) : (
                    <ReturnItemsView />
                )}
            </main>

            <ReturnInquiryModal 
                isOpen={showInquiryModal}
                onClose={() => setShowInquiryModal(false)}
                searchQuery={inquirySearch}
                setSearchQuery={setInquirySearch}
                searchType={inquirySearchType}
                setSearchType={setInquirySearchType}
                records={records}
                onSelect={() => setShowInquiryModal(false)}
            />

            <ScrollToTop />
        </div>
    );
};

export default PremiumsReturnPage;
