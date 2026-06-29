/**
 * หน้า "บันทึกตัดค่าเสื่อมสินค้า" (Inventory Depreciation Page)
 * ทำหน้าที่จัดการการบันทึกปรับลดมูลค่าสินค้าพรีเมียมและอะไหล่ตามสภาพการใช้งานหรือระยะเวลาที่ผ่านไป
 */
import { useState, useMemo } from 'react';
import Swal from 'sweetalert2';
import { TbTrendingDown, TbFileText } from 'react-icons/tb';
import { StepFormLayout } from '@/components/layout';
import { StickyFormHeader } from '@/features/premiums/components';

import DepreciationHistory from '../components/DepreciationHistory';
import DepreciationForm from '../components/DepreciationForm';
import DepreciationItems, { DepreciationItem } from '../components/DepreciationItems';
import InquiryModal from '../components/InquiryModal';

const DEPRECIATION_RECORDS: Array<{
    id?: number;
    docNo: string;
    date: string;
    staff: string;
    branch: string;
    itemsCount: number;
    totalValue: number;
    status: string;
}> = [];

const DEPRECIATION_PRODUCTS: Array<{
    code: string;
    name: string;
    category: string;
    stock: number;
    unitPrice: number;
}> = [];

const InventoryDepreciationPage = () => {
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('code');
    const [entryTab, setEntryTab] = useState<'info' | 'items'>('info');
    const [items, setItems] = useState<DepreciationItem[]>([]);

    const [selectedItemCode, setSelectedItemCode] = useState('');
    const selectedProduct = useMemo(
        () => DEPRECIATION_PRODUCTS.find((p) => p.code === selectedItemCode),
        [selectedItemCode],
    );

    const [form, setForm] = useState({
        branch: '',
        employee: '',
        depDate: new Date().toISOString().split('T')[0] ?? '',
        docNo: '',
        warehouse: '',
        remark: '',
        refDoc: '',
        depType: 'normal',
    });

    const handleNew = () => {
        setForm({
            branch: '',
            employee: '',
            depDate: new Date().toISOString().split('T')[0] ?? '',
            docNo: '',
            warehouse: '',
            remark: '',
            refDoc: '',
            depType: 'normal',
        });
        setSelectedItemCode('');
        setItems([]);
        setEntryTab('info');
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEdit = () => {
        setEntryTab('info');
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const exportToExcel = () => {
        window.alert('Export ข้อมูลตัดค่าเสื่อม');
    };

    const submitDepreciation = () => {
        void Swal.fire({
            title: 'ยืนยันการบันทึกค่าเสื่อม?',
            text: 'ระบบจะทำการปรับลดมูลค่าสินค้าและบันทึกประวัติทันที',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            confirmButtonText: 'ยืนยันบันทึก',
            cancelButtonText: 'ยกเลิก',
        }).then((result) => {
            if (result.isConfirmed) {
                void Swal.fire({
                    title: 'สำเร็จ!',
                    text: 'บันทึกรายการค่าเสื่อมสภาพเรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: '#ea580c',
                });
                setView('list');
            }
        });
    };

    if (view === 'list') {
        return (
            <DepreciationHistory
                records={DEPRECIATION_RECORDS}
                search={search}
                setSearch={setSearch}
                onNew={handleNew}
                onEdit={handleEdit}
                onExport={exportToExcel}
                onBack={() => window.history.back()}
            />
        );
    }

    const steps = [
        {
            id: 'info',
            title: 'ข้อมูลการตัดค่าเสื่อม',
            subtitle: 'ระบุรายละเอียดเอกสาร',
            isActive: entryTab === 'info',
            onClick: () => {
                setEntryTab('info');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            },
        },
        {
            id: 'items',
            title: 'รายการสินค้า',
            subtitle: 'ระบุสินค้าที่ต้องการตัดค่าเสื่อม',
            isActive: entryTab === 'items',
            onClick: () => {
                setEntryTab('items');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            },
        },
    ];

    return (
        <div className="bg-slate-50/50 min-h-screen font-sans">
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title="บันทึกค่าเสื่อมสภาพสินค้า"
                        icon={TbTrendingDown}
                        onBack={() => setView('list')}
                        onSave={submitDepreciation}
                        onInquiry={() => setShowInquiryModal(true)}
                        onNew={handleNew}
                        recorderName="-"
                        recordDate={form.depDate || '-'}
                        docNo={form.docNo || '--'}
                        docLabel="เลขที่เอกสาร"
                        saveLabel="บันทึกข้อมูล"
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
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                    <div className="p-6">
                        {entryTab === 'info' ? (
                            <DepreciationForm
                                form={form}
                                setForm={setForm}
                                selectedItemCode={selectedItemCode}
                                selectedProduct={selectedProduct}
                                onItemSearch={() => setShowInquiryModal(true)}
                                onLookupBranch={() => {}}
                                onLookupEmployee={() => {}}
                                onLookupWarehouse={() => {}}
                            />
                        ) : (
                            <DepreciationItems
                                items={items}
                                onAddItem={() => setShowInquiryModal(true)}
                                onEditItem={() => {}}
                                onDeleteItem={(id) =>
                                    setItems(items.filter((it) => it.id !== id))
                                }
                            />
                        )}
                    </div>
                </div>
            </StepFormLayout>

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
