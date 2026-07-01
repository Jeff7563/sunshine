import React from 'react';
import { TbArrowBackUp } from 'react-icons/tb';
import { PremiumsInquiryModal } from '@/features/premiums/components';
import type { ReturnRecord } from '@/regionAPI/pr/pageHooks/product_return/constants';

interface ReturnInquiryModalProps {
    isOpen: boolean;
    onClose: () => void;
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    searchType: string;
    setSearchType: (val: string) => void;
    records: ReturnRecord[];
    onSelect: (record: ReturnRecord) => void;
}

const ReturnInquiryModal: React.FC<ReturnInquiryModalProps> = ({
    isOpen,
    onClose,
    searchQuery,
    setSearchQuery,
    searchType,
    setSearchType,
    records,
    onSelect,
}) => (
    <PremiumsInquiryModal
        isOpen={isOpen}
        onClose={onClose}
        icon={TbArrowBackUp}
        title="สอบถามรายการใบรับคืน"
        subtitle="Return & Exchange Documents"
        searchType={searchType}
        setSearchType={setSearchType}
        searchOptions={[
            { value: 'docNo', label: 'เลขที่ใบรับคืน' },
            { value: 'date', label: 'วันที่และเวลา' },
            { value: 'customer', label: 'ชื่อลูกค้า' },
        ]}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        records={records}
        onRowSelect={onSelect}
        filterRecord={(r, q) =>
            r.docNo.toLowerCase().includes(q) ||
            (r.customerName?.toLowerCase().includes(q) ?? false)
        }
        columns={[
            {
                id: 'docNo',
                header: 'เลขที่ใบรับคืน',
                highlightWhen: 'docNo',
                render: r => <span className="font-bold text-slate-800">{r.docNo}</span>,
            },
            {
                id: 'date',
                header: 'วันที่และเวลา',
                highlightWhen: 'date',
                render: r => (
                    <div className="flex flex-col">
                        <span>{r.date}</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase">{r.time}</span>
                    </div>
                ),
            },
            {
                id: 'customer',
                header: 'รายชื่อลูกค้า',
                highlightWhen: 'customer',
                render: r => <span className="font-bold text-slate-800">{r.customerName ?? '-'}</span>,
            },
            {
                id: 'amount',
                header: 'ยอดเงินรวม',
                align: 'right',
                render: r => (
                    <span className="font-black text-slate-900">฿{r.amount.toLocaleString()}</span>
                ),
            },
        ]}
    />
);

export default ReturnInquiryModal;
