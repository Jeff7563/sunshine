/**
 * หน้าต่างสอบถามประวัติใบปรับปรุงสต๊อก (Inquiry Modal)
 * ปรับปรุงตามมาตรฐาน PremiumsInquiryModal V4
 */
import React from 'react';
import { TbAdjustments } from 'react-icons/tb';
import { PremiumsInquiryModal } from '@/features/premiums/components';

interface InquiryModalProps {
    isOpen?: boolean;
    onClose: () => void;
    records: any[];
    onSelect: (record: any) => void;
}

export const InquiryModal: React.FC<InquiryModalProps> = ({ 
    isOpen = true, 
    onClose, 
    records, 
    onSelect 
}) => {
    const [searchType, setSearchType] = React.useState('docNo');
    const [searchQuery, setSearchQuery] = React.useState('');

    return (
        <PremiumsInquiryModal
            isOpen={isOpen}
            onClose={onClose}
            icon={TbAdjustments}
            title="สอบถามใบปรับปรุงสต๊อก"
            subtitle="กรอกเงื่อนไข ค้นหา แล้วเลือกข้อมูลที่ต้องการ"
            searchType={searchType}
            setSearchType={setSearchType}
            searchOptions={[
                { value: 'docNo', label: 'เลขที่เอกสาร' },
                { value: 'date', label: 'วันที่ทำรายการ' },
                { value: 'reason', label: 'เหตุผลการปรับปรุง' },
            ]}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            records={records}
            onRowSelect={onSelect}
            filterRecord={(r, q) => 
                r.docNo.toLowerCase().includes(q) || 
                r.reason.toLowerCase().includes(q)
            }
            columns={[
                {
                    id: 'docNo',
                    header: 'เลขที่เอกสาร',
                    highlightWhen: 'docNo',
                    render: (r) => <span className="text-primary-600 font-bold">{r.docNo}</span>
                },
                {
                    id: 'date',
                    header: 'วันที่',
                    highlightWhen: 'date',
                    render: (r) => <span className="text-slate-500 font-medium">{r.date}</span>
                },
                {
                    id: 'reason',
                    header: 'เหตุผลการปรับปรุง',
                    highlightWhen: 'reason',
                    render: (r) => <span className="text-slate-700 font-bold">{r.reason}</span>
                },
                {
                    id: 'totalValue',
                    header: 'มูลค่ารวม',
                    align: 'right',
                    render: (r) => <span className="font-black text-slate-900">฿{r.totalValue.toLocaleString()}</span>
                }
            ]}
        />
    );
};

export default InquiryModal;
