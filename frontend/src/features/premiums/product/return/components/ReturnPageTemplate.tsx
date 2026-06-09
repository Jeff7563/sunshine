/**
 * Template สำหรับหน้า "บันทึกคืนสินค้า / เปลี่ยนสินค้า" และ "อนุมัติรับคืน / เปลี่ยนสินค้า"
 * รองรับ mode: 'entry' (บันทึกปกติ) | 'approve' (อนุมัติ)
 */
import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { TbArrowBackUp, TbFileText, TbLayoutGrid, TbCheck, TbX } from 'react-icons/tb';
import { LookupModal, ScrollToTop, StickyFormHeader, type LookupColumn } from '@/features/premiums/components';
import { MOCK_WAREHOUSES } from '@/features/premiums/mockData';

import ReturnHistory from './ReturnHistory';
import ReturnForm from './ReturnForm';
import ReturnSidebar from './ReturnSidebar';
import ReturnItemsView, { type ReturnLineItem } from './ReturnItemsView';
import ReturnInquiryModal from './ReturnInquiryModal';
import {
    INITIAL_FORM,
    RETURN_RECORDS_UI_ONLY,
    DEMO_RETURN_ITEMS,
    type ReturnRecord,
} from '../constants';

const MOCK_CUSTOMERS = [
    { code: '01ARS0010716', name: 'นางสาวดวงดาว ดาวค้างฟ้า', phone: '0812345678' },
    { code: '01ARS0010717', name: 'นายสมชาย ใจดี', phone: '0899999999' },
];

const MOCK_INVOICES = [
    { invoiceNo: 'INV-26040077', date: '2026-04-28', total: 999 },
    { invoiceNo: 'INV-26040079', date: '2026-04-29', total: 780 },
];

type LookupState = {
    open: boolean;
    title: string;
    columns: LookupColumn[];
    data: Record<string, unknown>[];
    onSelect: (row: Record<string, unknown>) => void;
};

interface ReturnPageTemplateProps {
    mode?: 'entry' | 'approve';
}

const ReturnPageTemplate: React.FC<ReturnPageTemplateProps> = ({ mode = 'entry' }) => {
    const [view, setView] = useState<'list' | 'entry'>('list');
    const [entryTab, setEntryTab] = useState<'info' | 'items' | 'approve'>('info');
    const [search, setSearch] = useState('');
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [inquirySearch, setInquirySearch] = useState('');
    const [inquirySearchType, setInquirySearchType] = useState('docNo');
    const [editingId, setEditingId] = useState<number | null>(null);

    const [records] = useState<ReturnRecord[]>(RETURN_RECORDS_UI_ONLY);
    const [form, setForm] = useState({ ...INITIAL_FORM });
    const [items, setItems] = useState<ReturnLineItem[]>(DEMO_RETURN_ITEMS);

    const [lookup, setLookup] = useState<LookupState>({
        open: false,
        title: '',
        columns: [],
        data: [],
        onSelect: () => {},
    });

    const isApproveMode = mode === 'approve';
    const isReadOnly = isApproveMode;

    const tabs: { id: 'info' | 'items' | 'approve'; label: string; icon: typeof TbFileText }[] = [
        { id: 'info', label: 'ข้อมูลเอกสาร', icon: TbFileText },
        { id: 'items', label: 'รายการสินค้าคืน', icon: TbLayoutGrid },
        { id: 'approve', label: 'อนุมัติเอกสาร', icon: TbCheck },
    ];

    const openLookup = (
        title: string,
        columns: LookupColumn[],
        data: Record<string, unknown>[],
        onSelect: (row: Record<string, unknown>) => void
    ) => {
        if (isReadOnly) return;
        setLookup({ open: true, title, columns, data, onSelect });
    };

    const handleNew = () => {
        setEditingId(null);
        setForm({
            ...INITIAL_FORM,
            docNo: `RTN-${Date.now().toString().slice(-8)}`,
            date: new Date().toISOString().split('T')[0] ?? '',
            time: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
        });
        setItems([]);
        setEntryTab('info');
        setShowInquiryModal(false);
        setView('entry');
        window.scrollTo(0, 0);
    };

    const loadRecord = (record: ReturnRecord) => {
        setEditingId(record.id);
        setForm({
            docNo: record.docNo,
            date: record.date,
            time: record.time,
            customerCode: '',
            customerName: record.customerName ?? '',
            invoiceRef: record.invoiceRef ?? record.invoiceNo,
            reason: record.reason ?? '',
            warehouse: record.warehouse ?? '01',
            returnType: record.returnType ?? 'normal',
            status: record.status,
        });
        setItems(DEMO_RETURN_ITEMS);
        setEntryTab('info');
        setShowInquiryModal(false);
        setView('entry');
        window.scrollTo(0, 0);
    };

    const submitRecord = () => {
        if (!form.warehouse || !form.customerName) {
            void Swal.fire('กรอกข้อมูลไม่ครบ', 'กรุณาระบุคลังสินค้าและชื่อลูกค้า', 'warning');
            setEntryTab('info');
            return;
        }
        if (items.length === 0) {
            void Swal.fire('คำเตือน', 'กรุณาเพิ่มรายการสินค้าอย่างน้อย 1 รายการ', 'warning');
            setEntryTab('items');
            return;
        }
        void Swal.fire({
            title: 'ยืนยันการบันทึกรายการ?',
            text: `คุณต้องการบันทึกใบรับคืน/เปลี่ยนสินค้าเลขที่ ${form.docNo} ใช่หรือไม่?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ea580c',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'ยืนยันการบันทึก',
            cancelButtonText: 'ยกเลิก',
        }).then(result => {
            if (result.isConfirmed) {
                void Swal.fire('สำเร็จ', 'บันทึกข้อมูลเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    const handleApprove = () => {
        void Swal.fire({
            title: 'ยืนยันการอนุมัติ?',
            text: `คุณต้องการอนุมัติใบรับคืนเลขที่ ${form.docNo} ใช่หรือไม่?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'อนุมัติ',
            cancelButtonText: 'ยกเลิก',
        }).then(result => {
            if (result.isConfirmed) {
                void Swal.fire('อนุมัติสำเร็จ', 'ทำรายการเรียบร้อยแล้ว', 'success');
                setView('list');
            }
        });
    };

    const handleReject = () => {
        void Swal.fire({
            title: 'ไม่อนุมัติรายการ',
            input: 'textarea',
            inputLabel: 'เหตุผลที่ไม่อนุมัติ',
            inputPlaceholder: 'ระบุเหตุผล...',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'ยืนยันไม่อนุมัติ',
            cancelButtonText: 'ยกเลิก',
        }).then(result => {
            if (result.isConfirmed) {
                void Swal.fire('ไม่อนุมัติเรียบร้อย', 'สถานะถูกอัปเดตเป็นไม่อนุมัติ', 'success');
                setView('list');
            }
        });
    };

    if (view === 'list') {
        return (
            <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
                <main className="flex-1">
                    <ReturnHistory
                        mode={mode}
                        records={records}
                        search={search}
                        setSearch={setSearch}
                        onNew={handleNew}
                        onRowClick={loadRecord}
                    />
                </main>
                <ScrollToTop />
            </div>
        );
    }

    const title = isApproveMode ? "อนุมัติรับคืน / เปลี่ยนสินค้า" : "บันทึกรับคืน / เปลี่ยนสินค้า";

    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
            <StickyFormHeader
                title={title}
                icon={TbArrowBackUp}
                breadcrumbs={[
                    { label: 'พรีเมียม / ของแถม' },
                    { label: isApproveMode ? 'อนุมัติคืนสินค้า' : 'คืน/เปลี่ยนสินค้า', onClick: () => setView('list') },
                    { label: editingId ? (isApproveMode ? 'รายละเอียด' : 'แก้ไขเอกสาร') : 'สร้างเอกสารใหม่', active: true },
                ]}
                onBack={() => setView('list')}
                onSave={!isApproveMode ? submitRecord : undefined}
                onNew={!isApproveMode ? handleNew : undefined}
                onInquiry={!isApproveMode ? () => setShowInquiryModal(true) : undefined}
                extraActions={isApproveMode ? (
                    <>
                        <button
                            type="button"
                            onClick={handleReject}
                            className="flex items-center gap-2 px-5 py-2 border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg text-sm font-bold transition-all shadow-sm"
                        >
                            <TbX size={18} /> ไม่อนุมัติ
                        </button>
                        <button
                            type="button"
                            onClick={handleApprove}
                            className="flex items-center gap-2 px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-bold transition-all shadow-sm"
                        >
                            <TbCheck size={18} /> อนุมัติรายการ
                        </button>
                    </>
                ) : undefined}
                recorderName="SP137 (แอดมิน)"
                recordDate={`${form.date} ${form.time}`}
                docNo={form.docNo}
                docLabel="เลขที่เอกสารคืน"
                topOffset="top-[64px]"
            />

            <div className="flex gap-8 px-10 border-b border-gray-200 bg-white shrink-0">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                            setEntryTab(tab.id);
                            window.scrollTo(0, 0);
                        }}
                        className={`flex items-center gap-3 px-4 py-5 text-sm font-black border-b-[3px] transition-all uppercase tracking-widest ${
                            entryTab === tab.id
                                ? 'text-orange-600 border-orange-600'
                                : 'text-slate-400 border-transparent hover:text-slate-600'
                        }`}
                    >
                        <tab.icon size={20} />
                        {tab.label}
                    </button>
                ))}
            </div>

            <main
                className={`flex-1 overflow-auto min-h-0 ${
                    entryTab === 'items' ? 'px-10 pt-4 pb-10' : 'p-10'
                }`}
            >
                {entryTab === 'info' ? (
                    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        <div className="lg:col-span-8">
                            <ReturnForm
                                form={form}
                                setForm={patch => setForm(f => ({ ...f, ...patch }))}
                                readOnly={isReadOnly}
                                onLookupWarehouse={() =>
                                    openLookup(
                                        'เลือกคลังสินค้า',
                                        [
                                            { key: 'code', label: 'รหัส' },
                                            { key: 'name', label: 'ชื่อคลัง' },
                                            { key: 'location', label: 'ที่ตั้ง' },
                                        ],
                                        MOCK_WAREHOUSES,
                                        row => {
                                            setForm(f => ({ ...f, warehouse: String(row.code) }));
                                            setLookup(l => ({ ...l, open: false }));
                                        }
                                    )
                                }
                                onLookupCustomer={() =>
                                    openLookup(
                                        'เลือกลูกค้า',
                                        [
                                            { key: 'code', label: 'รหัสลูกค้า' },
                                            { key: 'name', label: 'ชื่อลูกค้า' },
                                            { key: 'phone', label: 'เบอร์โทร' },
                                        ],
                                        MOCK_CUSTOMERS,
                                        row => {
                                            setForm(f => ({
                                                ...f,
                                                customerCode: String(row.code),
                                                customerName: String(row.name),
                                            }));
                                            setLookup(l => ({ ...l, open: false }));
                                        }
                                    )
                                }
                                onLookupInvoice={() =>
                                    openLookup(
                                        'เลือกใบกำกับ',
                                        [
                                            { key: 'invoiceNo', label: 'เลขที่ใบกำกับ' },
                                            { key: 'date', label: 'วันที่' },
                                            { key: 'total', label: 'ยอดรวม' },
                                        ],
                                        MOCK_INVOICES,
                                        row => {
                                            setForm(f => ({ ...f, invoiceRef: String(row.invoiceNo) }));
                                            setLookup(l => ({ ...l, open: false }));
                                        }
                                    )
                                }
                            />
                        </div>
                        <div className="lg:col-span-4">
                            <ReturnSidebar 
                                form={form} 
                                setForm={patch => setForm(f => ({ ...f, ...patch }))} 
                                readOnly={isReadOnly}
                            />
                        </div>
                    </div>
                ) : entryTab === 'items' ? (
                    <div className="w-full flex flex-col flex-1 min-h-[calc(100vh-220px)]">
                        <ReturnItemsView
                            items={items}
                            readOnly={isReadOnly}
                            onAddItem={() => {
                                setEntryTab('info');
                                window.scrollTo(0, 0);
                            }}
                        />
                    </div>
                ) : (
                    <div className="w-full max-w-4xl mx-auto">
                        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
                            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                                <TbCheck size={28} className="text-emerald-500" />
                                อนุมัติเอกสาร
                            </h2>
                            
                            <div className="bg-gray-50 rounded-lg p-6 mb-6 border border-gray-200">
                                <h3 className="text-lg font-semibold text-gray-700 mb-4">สรุปข้อมูลเอกสาร</h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-500">เลขที่เอกสาร:</span>
                                        <span className="ml-2 font-semibold text-gray-800">{form.docNo}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">วันที่:</span>
                                        <span className="ml-2 font-semibold text-gray-800">{form.date}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">ลูกค้า:</span>
                                        <span className="ml-2 font-semibold text-gray-800">{form.customerName}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-500">จำนวนรายการ:</span>
                                        <span className="ml-2 font-semibold text-gray-800">{items.length} รายการ</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-4 justify-end">
                                <button
                                    type="button"
                                    onClick={handleReject}
                                    className="flex items-center gap-2 px-6 py-3 border border-red-200 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg text-sm font-bold transition-all shadow-sm"
                                >
                                    <TbX size={20} /> ไม่อนุมัติ
                                </button>
                                <button
                                    type="button"
                                    onClick={handleApprove}
                                    className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-sm font-bold transition-all shadow-sm"
                                >
                                    <TbCheck size={20} /> อนุมัติรายการ
                                </button>
                            </div>
                        </div>
                    </div>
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
                onSelect={loadRecord}
            />

            <LookupModal
                open={lookup.open}
                title={lookup.title}
                columns={lookup.columns}
                data={lookup.data}
                onSelect={lookup.onSelect}
                onClose={() => setLookup(l => ({ ...l, open: false }))}
                selectOnRowClick
            />

            <ScrollToTop />
        </div>
    );
};

export default ReturnPageTemplate;
