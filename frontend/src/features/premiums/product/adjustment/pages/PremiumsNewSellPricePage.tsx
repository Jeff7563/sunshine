/**
 * หน้า "บันทึกราคาขายใหม่" — กำหนดราคาขายใหม่ตามวันที่ Update
 * อิง UI ตาม premiums/price-update และ premiums/receive
 */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { TbCurrencyDollar, TbPlus, TbTrash } from 'react-icons/tb';
import { StepFormLayout, ScrollToTop, LookupModal, FormField } from '@/components';
import DatePicker from '@/components/forms/DatePicker';
import { StickyFormHeader } from '@/features/premiums/components';
import { ProductLookupModal } from '../components/ProductLookupModal';
import NewSellPriceTable from '../components/NewSellPriceTable';
import {
    toIsoDate,
    formatDisplayDate,
    INITIAL_UPDATE_DATE,
    type NewSellPriceInquiryRecord,
    type NewSellPriceRow,
} from '../newSellPriceConstants';

export default function PremiumsNewSellPricePage() {
    const navigate = useNavigate();
    const currentDate = formatDisplayDate(toIsoDate());

    const [updateDate, setUpdateDate] = useState(INITIAL_UPDATE_DATE);
    const [items, setItems] = useState<NewSellPriceRow[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [showProductModal, setShowProductModal] = useState(false);
    const [showInquiryModal, setShowInquiryModal] = useState(false);

    const pendingCount = items.filter(item => item.status === 'W').length;
    const canSave = pendingCount > 0;

    const inquiryData = useMemo(
        () => [] as Array<{
            code: string;
            name: string;
            location: string;
            _original: NewSellPriceInquiryRecord;
        }>,
        [],
    );

    const handleAdd = () => setShowProductModal(true);

    const handleProductSelect = (product: { code: string; cost?: number }) => {
        const row: NewSellPriceRow = {
            id: `row-${Date.now()}`,
            code: product.code,
            newPrice: product.cost ?? 0,
            updateDate,
            oldPrice: product.cost ?? 0,
            recordDate: toIsoDate(),
            status: 'W',
        };
        setItems(prev => [...prev, row]);
        setSelectedId(row.id);
    };

    const handleDelete = () => {
        if (!selectedId) {
            void Swal.fire('เลือกรายการ', 'กรุณาเลือกรายการที่ต้องการลบ', 'info');
            return;
        }
        const target = items.find(item => item.id === selectedId);
        if (target?.status === 'U') {
            void Swal.fire('ไม่สามารถลบได้', 'รายการที่ Update แล้วไม่สามารถลบได้', 'warning');
            return;
        }
        setItems(prev => prev.filter(item => item.id !== selectedId));
        setSelectedId(null);
    };

    const handleInquiry = () => setShowInquiryModal(true);

    const handleLoadByUpdateDate = (date: string) => {
        const rows: NewSellPriceRow[] = [];
        setUpdateDate(date);
        setItems(rows);
        setSelectedId(rows[0]?.id ?? null);
        setShowInquiryModal(false);
        if (rows.length === 0) {
            void Swal.fire('ไม่พบข้อมูล', `ไม่พบรายการราคาขายใหม่สำหรับวันที่ Update ${formatDisplayDate(date)}`, 'info');
        }
    };

    const handleInquirySelect = (row: { code: string; _original: NewSellPriceInquiryRecord }) => {
        handleLoadByUpdateDate(row._original.updateDate);
    };

    const handleQueryCurrentDate = () => {
        handleLoadByUpdateDate(updateDate);
    };

    const handleChangeItem = (id: string, patch: Partial<NewSellPriceRow>) => {
        setItems(prev => prev.map(item => (item.id === id ? { ...item, ...patch } : item)));
    };

    const handleSave = () => {
        if (!canSave) {
            void Swal.fire('ข้อมูลไม่ครบ', 'ไม่มีรายการที่รอ Update ราคา', 'warning');
            return;
        }

        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            text: `บันทึกราคาขายใหม่ ${pendingCount} รายการสำหรับวันที่ Update ${formatDisplayDate(updateDate)} ใช่หรือไม่?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'บันทึก',
            cancelButtonText: 'ยกเลิก',
        }).then(result => {
            if (result.isConfirmed) {
                setItems(prev =>
                    prev.map(item =>
                        item.status === 'W' ? { ...item, status: 'U' as const } : item,
                    ),
                );
                void Swal.fire({
                    title: 'สำเร็จ',
                    text: 'บันทึกราคาขายใหม่เรียบร้อยแล้ว',
                    icon: 'success',
                    confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
                });
            }
        });
    };

    const steps = [
        {
            id: 'new-sell-price',
            title: 'บันทึกราคาขายใหม่',
            subtitle: `${items.length} รายการ`,
            isActive: true,
            onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
        },
    ];

    const tools = (
        <div className="space-y-3">
            <button
                type="button"
                onClick={handleAdd}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPlus size={18} />
                    </div>
                    <div>
                        <p className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700 leading-none">เพิ่มรายการ</p>
                        <p className="text-[11px] text-zinc-500 mt-1.5 leading-none">เลือกสินค้าและกำหนดราคาใหม่</p>
                    </div>
                </div>
            </button>
            <button
                type="button"
                onClick={handleDelete}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-rose-400 hover:bg-rose-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center group-hover:bg-rose-500 group-hover:text-white transition-colors">
                        <TbTrash size={18} />
                    </div>
                    <div>
                        <p className="text-[13px] font-medium text-zinc-700 group-hover:text-rose-600 leading-none">ลบรายการ</p>
                        <p className="text-[11px] text-zinc-500 mt-1.5 leading-none">ลบรายการที่เลือก (สถานะ W เท่านั้น)</p>
                    </div>
                </div>
            </button>
        </div>
    );

    return (
        <>
            <StepFormLayout
                header={
                    <StickyFormHeader
                        title="บันทึกราคาขายใหม่"
                        icon={TbCurrencyDollar}
                        onBack={() => navigate(-1)}
                        onSave={canSave ? handleSave : undefined}
                        onInquiry={handleInquiry}
                        saveLabel="บันทึก"
                        docNo={formatDisplayDate(updateDate)}
                        docLabel="วันที่ Update"
                        leftActions={null}
                    />
                }
                steps={steps}
                tools={tools}
            >
                <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                    <div className="p-6 space-y-6">
                        <div className="flex flex-col md:flex-row md:items-end gap-6 justify-between">
                            <div className="text-sm text-slate-600">
                                <span className="text-slate-400 font-medium">วันที่ปัจจุบัน</span>
                                <span className="ml-3 font-bold text-slate-800">{currentDate}</span>
                            </div>
                            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                                <FormField label="วันที่ Update" className="min-w-[200px]">
                                    <DatePicker
                                        value={updateDate}
                                        onChange={val => setUpdateDate(val ?? updateDate)}
                                    />
                                </FormField>
                                <button
                                    type="button"
                                    onClick={handleQueryCurrentDate}
                                    className="h-11 px-6 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold hover:bg-primary-50 hover:text-primary-600 transition-all shrink-0"
                                >
                                    สอบถามตามวันที่นี้
                                </button>
                            </div>
                        </div>

                        <NewSellPriceTable
                            items={items}
                            selectedId={selectedId}
                            onSelectRow={setSelectedId}
                            onChangeItem={handleChangeItem}
                            onSetUpdateDateToday={() => setUpdateDate(toIsoDate())}
                        />
                    </div>
                </div>
            </StepFormLayout>

            <ProductLookupModal
                isOpen={showProductModal}
                onClose={() => setShowProductModal(false)}
                onSelect={handleProductSelect}
            />

            <LookupModal
                open={showInquiryModal}
                title="สอบถามราคาขายใหม่ตามวันที่ Update"
                columns={[
                    { key: 'code', label: 'วันที่ Update', width: '30%' },
                    { key: 'name', label: 'จำนวนรายการ', width: '35%' },
                    { key: 'location', label: 'สถานะ W / U', width: '35%' },
                ]}
                data={inquiryData}
                onSelect={handleInquirySelect}
                onClose={() => setShowInquiryModal(false)}
            />

            <ScrollToTop />
        </>
    );
}
