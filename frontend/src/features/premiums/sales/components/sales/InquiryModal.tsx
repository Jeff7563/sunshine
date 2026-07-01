/**
 * คอมโพเนนต์หน้าต่างสอบถามข้อมูล (Inquiry Modal)
 * ทำหน้าที่แสดงหน้าต่างสำหรับค้นหาประวัติการขายหรือใบเสร็จรับเงิน
 * ปรับปรุงตามมาตรฐาน PremiumsInquiryModal V4
 */
import React from 'react';
import { TbReceipt } from 'react-icons/tb';
import { InquiryRecord } from '@/regionAPI/pr/pageHooks/sales/types';
import { PremiumsInquiryModal } from '@/features/premiums/components';

interface InquiryModalProps {
    isOpen: boolean;
    onClose: () => void;
    searchQuery: string;
    setSearchQuery: (val: string) => void;
    searchType: string;
    setSearchType: (val: string) => void;
    records: InquiryRecord[];
    onSelect: (record: InquiryRecord) => void;
}

const InquiryModal: React.FC<InquiryModalProps> = ({
    isOpen,
    onClose,
    searchQuery,
    setSearchQuery,
    searchType,
    setSearchType,
    records,
    onSelect
}) => {
    return (
        <PremiumsInquiryModal
            isOpen={isOpen}
            onClose={onClose}
            icon={TbReceipt}
            title="สอบถามรายการขาย / ใบเสร็จ"
            subtitle="กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ"
            searchType={searchType}
            setSearchType={setSearchType}
            searchOptions={[
                { value: 'docNo', label: 'เลขที่ใบเสร็จ' },
                { value: 'date', label: 'วันที่ขาย' },
                { value: 'customer', label: 'ชื่อลูกค้า' },
            ]}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            records={records}
            onRowSelect={onSelect}
            filterRecord={(r, q) => 
                r.docNo.toLowerCase().includes(q) || 
                r.customer.toLowerCase().includes(q)
            }
            columns={[
                {
                    id: 'docNo',
                    header: 'เลขที่ใบเสร็จ',
                    highlightWhen: 'docNo',
                    render: (r) => <span className="text-primary-600 font-bold">{r.docNo}</span>
                },
                {
                    id: 'date',
                    header: 'วันที่ขาย',
                    highlightWhen: 'date',
                    render: (r) => <span className="text-slate-500 font-medium">{r.date}</span>
                },
                {
                    id: 'customer',
                    header: 'รายชื่อลูกค้า',
                    highlightWhen: 'customer',
                    render: (r) => <span className="text-slate-800 font-bold">{r.customer}</span>
                },
                {
                    id: 'amount',
                    header: 'ยอดเงินรวม',
                    align: 'right',
                    render: (r) => <span className="font-black text-slate-900">฿{r.amount.toLocaleString()}</span>
                }
            ]}
        />
    );
};

export default InquiryModal;
