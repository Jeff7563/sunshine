/**
 * หน้า "บันทึกผลต่างจากการตรวจนับสต็อก"
 * อิง UI ตาม premiums/return-exchange — List + Entry + StepFormLayout (2 tabs)
 */
import { useState } from 'react';
import Swal from 'sweetalert2';
import { TbClipboardCheck, TbPrinter, TbRefresh, TbTrash } from 'react-icons/tb';
import { StepFormLayout, ScrollToTop, LookupModal } from '@/components';
import { StickyFormHeader, LookupColumn } from '@/features/premiums/components';
import { BodyText } from '@/components/data-display/Typography';
import StockCountVarianceList from '../components/StockCountVarianceList';
import StockCountVarianceHeaderForm from '../components/StockCountVarianceHeaderForm';
import StockCountVarianceItems from '../components/StockCountVarianceItems';
import { ProductLookupModal } from '../components/ProductLookupModal';
import {
    INITIAL_STOCK_COUNT_VARIANCE_FORM,
    toIsoDate,
    type StockCountVarianceItem,
    type StockCountVarianceRecord,
} from '../stockCountVarianceConstants';

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

type ActiveTab = 'header' | 'items';

export default function PremiumsStockCountVariancePage() {
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [records, setRecords] = useState<StockCountVarianceRecord[]>([]);
    const [form, setForm] = useState(INITIAL_STOCK_COUNT_VARIANCE_FORM);
    const [items, setItems] = useState<StockCountVarianceItem[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<ActiveTab>('header');
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [selectedCode, setSelectedCode] = useState('');
    const [partNoSearch, setPartNoSearch] = useState('');
    const [status, setStatus] = useState<'draft' | 'confirmed'>('draft');

    const [lookup, setLookup] = useState<LookupState>({
        open: false,
        title: '',
        columns: [],
        data: [],
        onSelect: () => {},
    });

    const openLookup = (
        title: string,
        columns: LookupColumn[],
        data: Record<string, unknown>[],
        onSelect: (row: Record<string, unknown>) => void,
    ) => setLookup({ open: true, title, columns, data, onSelect });

    const closeLookup = () => setLookup(prev => ({ ...prev, open: false }));

    const lookupColumns = [
        { key: 'code', label: 'รหัส', width: '30%' },
        { key: 'name', label: 'ชื่อ', width: '70%' },
    ];

    const handleNew = () => {
        setEditingId(null);
        setForm({
            ...INITIAL_STOCK_COUNT_VARIANCE_FORM,
            docDate: toIsoDate(),
            docNo: `SCV-${Date.now().toString().slice(-8)}`,
        });
        setItems([]);
        setStatus('draft');
        setActiveTab('header');
        setSelectedCode('');
        setPartNoSearch('');
        setView('entry');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleEdit = (record: StockCountVarianceRecord) => {
        setEditingId(record.id);
        setForm(record);
        setItems(record.items ?? []);
        setStatus(record.status);
        setActiveTab('header');
        setView('entry');
    };

    const handleInquiry = () => {
        openLookup(
            'สอบถามผลต่างตรวจนับสต็อก',
            [
                { key: 'code', label: 'เลขที่เอกสาร', width: '30%' },
                { key: 'name', label: 'สาขา', width: '40%' },
                { key: 'location', label: 'วันที่', width: '30%' },
            ],
            records.map(r => ({
                code: r.docNo,
                name: r.branchName || '-',
                location: r.docDate,
                _original: r,
            })),
            row => {
                handleEdit(row._original as StockCountVarianceRecord);
                closeLookup();
            },
        );
    };

    const handleSave = () => {
        if (!form.branchCode && !form.branchName) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณาเลือกสาขา', 'warning');
            return;
        }
        if (items.length === 0) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณาเพิ่มรายการสินค้าที่เช็คสต็อก', 'warning');
            return;
        }

        void Swal.fire({
            title: 'ยืนยันการบันทึก?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: localStorage.getItem('primaryColor') || '#f97316',
            confirmButtonText: 'บันทึก',
            cancelButtonText: 'ยกเลิก',
        }).then(res => {
            if (!res.isConfirmed) return;

            const record: StockCountVarianceRecord = {
                ...form,
                id: editingId ?? Date.now(),
                items,
                status,
                recordedAt: new Date().toLocaleString('th-TH'),
            };

            if (editingId) {
                setRecords(prev => prev.map(r => (r.id === editingId ? record : r)));
            } else {
                setRecords(prev => [record, ...prev]);
            }

            void Swal.fire('สำเร็จ', 'บันทึกผลต่างตรวจนับสต็อกเรียบร้อยแล้ว', 'success');
            setView('list');
        });
    };

    const handleCancel = () => {
        void Swal.fire({
            title: 'ยกเลิกเอกสาร?',
            text: 'ข้อมูลที่ยังไม่ได้บันทึกจะถูกละทิ้ง',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'ยกเลิกเอกสาร',
            cancelButtonText: 'กลับ',
        }).then(res => {
            if (res.isConfirmed) setView('list');
        });
    };

    const handleConfirmAdjustment = () => {
        if (items.length === 0) {
            void Swal.fire('ข้อมูลไม่ครบ', 'กรุณาเพิ่มรายการสินค้าก่อนยืนยันปรับยอด', 'warning');
            return;
        }
        void Swal.fire({
            title: 'ยืนยันปรับยอดสินค้า?',
            text: 'ระบบจะปรับยอดสต็อกตามผลต่างที่บันทึก',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'ยืนยัน',
            cancelButtonText: 'ยกเลิก',
        }).then(res => {
            if (res.isConfirmed) {
                setStatus('confirmed');
                void Swal.fire('สำเร็จ', 'ยืนยันปรับยอดสินค้าเรียบร้อยแล้ว', 'success');
            }
        });
    };

    const handleReCheck = () => {
        void Swal.fire({
            title: 'Re-Check',
            text: 'ดึงยอดในเครื่องล่าสุดจากระบบ (รอเชื่อม API)',
            icon: 'info',
        });
    };

    const handleProductSelect = (product: { code: string; name: string; cost?: number }) => {
        if (items.some(i => i.code === product.code)) {
            void Swal.fire('ซ้ำ', 'รหัสสินค้านี้มีในรายการแล้ว', 'warning');
            return;
        }
        const newItem: StockCountVarianceItem = {
            id: String(Date.now()),
            code: product.code,
            name: product.name,
            systemQty: 0,
            countedQty: 0,
            unitCost: product.cost ?? 0,
        };
        setItems(prev => [...prev, newItem]);
        setSelectedCode(product.code);
        setIsProductModalOpen(false);
        setActiveTab('items');
    };

    const handleSelectItem = (item: StockCountVarianceItem) => {
        setSelectedCode(item.code);
    };

    const handleChangeItem = (id: string, patch: Partial<StockCountVarianceItem>) => {
        setItems(prev => prev.map(i => (i.id === id ? { ...i, ...patch } : i)));
    };

    const handleDeleteItem = (id: string) => {
        setItems(prev => prev.filter(i => i.id !== id));
        if (selectedCode === items.find(i => i.id === id)?.code) {
            setSelectedCode('');
        }
    };

    const handlePartNoSearch = (value: string) => {
        setPartNoSearch(value);
        const found = items.find(i => i.code.toLowerCase() === value.trim().toLowerCase());
        if (found) setSelectedCode(found.code);
    };

    const stepItems = [
        {
            id: 'header',
            title: 'เลขที่ใบเช็คสต็อก',
            subtitle: 'ข้อมูลเอกสารตรวจนับ',
            isActive: activeTab === 'header',
            onClick: () => setActiveTab('header'),
        },
        {
            id: 'items',
            title: 'รายการสินค้าที่เช็คสต็อก',
            subtitle: `${items.length} รายการ`,
            isActive: activeTab === 'items',
            onClick: () => setActiveTab('items'),
        },
    ];

    const tools = (
        <div className="space-y-3">
            <button
                type="button"
                onClick={() => {
                    setActiveTab('items');
                    window.print();
                }}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbPrinter size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700 leading-none">
                            พิมพ์
                        </BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500 mt-1.5 leading-none">
                            พิมพ์รายงานผลต่างตรวจนับ
                        </BodyText>
                    </div>
                </div>
            </button>
            <button
                type="button"
                onClick={handleReCheck}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors">
                        <TbRefresh size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-primary-700 leading-none">
                            Re-Check
                        </BodyText>
                        <BodyText as="p" className="text-[11px] text-zinc-500 mt-1.5 leading-none">
                            ดึงยอดในเครื่องล่าสุด
                        </BodyText>
                    </div>
                </div>
            </button>
            <button
                type="button"
                onClick={handleCancel}
                className="w-full text-left p-3 rounded-xl border border-zinc-200 hover:border-rose-400 hover:bg-rose-50 transition-all group"
            >
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center group-hover:bg-rose-500 group-hover:text-white transition-colors">
                        <TbTrash size={18} />
                    </div>
                    <div>
                        <BodyText as="p" className="text-[13px] font-medium text-zinc-700 group-hover:text-rose-600 leading-none">
                            ยกเลิกเอกสาร
                        </BodyText>
                    </div>
                </div>
            </button>
        </div>
    );

    const canConfirm = items.length > 0 && status !== 'confirmed';

    return (
        <>
            {view === 'list' ? (
                <StockCountVarianceList
                    records={records}
                    search={search}
                    setSearch={setSearch}
                    onNew={handleNew}
                    onEdit={handleEdit}
                    onBack={() => window.history.back()}
                />
            ) : (
                <StepFormLayout
                    header={
                        <StickyFormHeader
                            title="บันทึกผลต่างจากการตรวจนับสต็อก"
                            icon={TbClipboardCheck}
                            onBack={() => setView('list')}
                            onSave={handleSave}
                            onInquiry={handleInquiry}
                            onNew={handleNew}
                            docNo={form.docNo || '--'}
                            docLabel="เลขที่เอกสาร"
                        />
                    }
                    steps={stepItems}
                    tools={tools}
                >
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                        <div className="p-6">
                            {activeTab === 'header' ? (
                                <StockCountVarianceHeaderForm
                                    form={form}
                                    setForm={setForm}
                                    onConfirmAdjustment={handleConfirmAdjustment}
                                    canConfirm={canConfirm}
                                    onLookupBranch={() =>
                                        openLookup('เลือกสาขา', lookupColumns, [], row => {
                                            const b = row._original as { code: string; name: string };
                                            setForm(f => ({
                                                ...f,
                                                branchCode: b.code,
                                                branchName: b.name,
                                            }));
                                            closeLookup();
                                        })
                                    }
                                    onLookupEmployee={() =>
                                        openLookup('เลือกพนักงาน', lookupColumns, [], row => {
                                            const e = row._original as { code: string; name: string };
                                            setForm(f => ({
                                                ...f,
                                                employeeCode: e.code,
                                                employeeName: e.name,
                                            }));
                                            closeLookup();
                                        })
                                    }
                                />
                            ) : (
                                <StockCountVarianceItems
                                    items={items}
                                    selectedCode={selectedCode}
                                    partNoSearch={partNoSearch}
                                    onPartNoSearchChange={handlePartNoSearch}
                                    onSelectItem={handleSelectItem}
                                    onAddItem={() => setIsProductModalOpen(true)}
                                    onDeleteItem={handleDeleteItem}
                                    onChangeItem={handleChangeItem}
                                />
                            )}
                        </div>
                    </div>
                </StepFormLayout>
            )}

            <ProductLookupModal
                isOpen={isProductModalOpen}
                onClose={() => setIsProductModalOpen(false)}
                onSelect={handleProductSelect}
            />

            <LookupModal
                open={lookup.open}
                title={lookup.title}
                columns={lookup.columns}
                data={lookup.data}
                onSelect={row => lookup.onSelect(row)}
                onClose={closeLookup}
            />

            <ScrollToTop />
        </>
    );
}
