import React from 'react';
import { TbClipboardList } from 'react-icons/tb';
import { PremiumsInquiryModal } from '@/features/premiums/components';

interface WithdrawalRecord {
    docNo: string;
    date: string;
    customer: string;
    total: number;
}

interface WithdrawalInquiryModalProps {
    isOpen: boolean;
    onClose: () => void;
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    searchType: string;
    setSearchType: (val: string) => void;
    records: WithdrawalRecord[];
    onSelect: (record: WithdrawalRecord) => void;
}

const WithdrawalInquiryModal: React.FC<WithdrawalInquiryModalProps> = ({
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
        icon={TbClipboardList}
        title="สอบถามใบเบิกสินค้า (Picking Slip)"
        subtitle="กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ"
        searchType={searchType}
        setSearchType={setSearchType}
        searchOptions={[
            { value: 'docNo', label: 'เลขที่ใบเบิก' },
            { value: 'date', label: 'วันที่เบิก' },
            { value: 'customer', label: 'ชื่อลูกค้า' },
        ]}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        records={records}
        onRowSelect={onSelect}
        filterRecord={(r, q) =>
            r.docNo.toLowerCase().includes(q) || r.customer.toLowerCase().includes(q)
        }
        columns={[
            {
                id: 'docNo',
                header: 'เลขที่ใบเบิก',
                highlightWhen: 'docNo',
                render: r => <span className="font-bold text-slate-800">{r.docNo}</span>,
            },
            {
                id: 'date',
                header: 'วันที่เบิก',
                highlightWhen: 'date',
                render: r => <span className="font-medium text-slate-500">{r.date}</span>,
            },
            {
                id: 'customer',
                header: 'รายชื่อลูกค้า',
                highlightWhen: 'customer',
                render: r => <span className="font-bold text-slate-800">{r.customer}</span>,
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
        zIndexClass="z-[100]"
    />
);

export default WithdrawalInquiryModal;
