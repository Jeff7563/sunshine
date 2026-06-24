import React from 'react';
import { TbPlus, TbTruckReturn } from 'react-icons/tb';
import { PremiumsInquiryModal } from '@/features/premiums/components';

interface ReturnVendorInquiryRecord {
    id: number;
    docNo: string;
    date: string;
    vendor: string;
    total: number;
}

interface InquiryModalProps {
    onClose: () => void;
    inquirySearchType: string;
    setInquirySearchType: (val: string) => void;
    inquirySearch: string;
    setInquirySearch: (val: string) => void;
    onEdit: (record: ReturnVendorInquiryRecord) => void;
    onNew: () => void;
    records: ReturnVendorInquiryRecord[];
}

export const InquiryModal: React.FC<InquiryModalProps> = ({
    onClose,
    inquirySearchType,
    setInquirySearchType,
    inquirySearch,
    setInquirySearch,
    onEdit,
    onNew,
    records,
}) => (
    <PremiumsInquiryModal
        onClose={onClose}
        icon={TbTruckReturn}
        title="สอบถามใบส่งคืนผู้จำหน่าย"
        subtitle="Inquiry History Records"
        searchType={inquirySearchType}
        setSearchType={setInquirySearchType}
        searchOptions={[
            { value: 'docNo', label: 'เลขที่ใบส่งคืน' },
            { value: 'date', label: 'วันที่ส่งคืน' },
            { value: 'vendor', label: 'ผู้จำหน่าย' },
        ]}
        searchQuery={inquirySearch}
        setSearchQuery={setInquirySearch}
        records={records}
        onRowSelect={onEdit}
        filterRecord={(r, q) =>
            r.docNo.toLowerCase().includes(q) || r.vendor.toLowerCase().includes(q)
        }
        headerActions={
            <>
                <div className="w-px h-8 bg-slate-200 mx-2 hidden sm:block" />
                <button
                    type="button"
                    onClick={onNew}
                    className="h-11 px-6 bg-primary-600 text-primary-text rounded-xl text-sm font-bold hover:bg-primary-700 transition-all flex items-center gap-3 shadow-lg shadow-primary-100"
                >
                    <TbPlus size={20} /> สร้างใบส่งคืนใหม่
                </button>
            </>
        }
        columns={[
            {
                id: 'docNo',
                header: 'เลขที่ใบส่งคืน',
                highlightWhen: 'docNo',
                render: r => <span className="font-bold text-slate-800">{r.docNo}</span>,
            },
            {
                id: 'date',
                header: 'วันที่ส่งคืน',
                highlightWhen: 'date',
                render: r => <span className="font-medium text-slate-500">{r.date}</span>,
            },
            {
                id: 'vendor',
                header: 'รายชื่อผู้จำหน่าย',
                highlightWhen: 'vendor',
                render: r => <span className="font-bold text-slate-800">{r.vendor}</span>,
            },
            {
                id: 'total',
                header: 'ยอดเงินรวม',
                align: 'right',
                render: r => (
                    <span className="font-black text-slate-900">฿{r.total.toLocaleString()}</span>
                ),
            },
        ]}
    />
);
