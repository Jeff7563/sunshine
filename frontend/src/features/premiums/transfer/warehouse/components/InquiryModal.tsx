import React from 'react';
import { TbSearch, TbArrowsLeftRight, TbX, TbCalendar, TbChevronRight } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface InquiryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (record: any) => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
}

export const MOCK_TRANSFER_RECORDS = [
    { id: 1, docNo: 'TR-29040001', date: '2026-04-29', from: 'คลังสินค้าหลัก', to: 'คลังหน้าร้าน', staff: 'สมพร ใจดี', items: 5, status: 'สมบูรณ์' },
    { id: 2, docNo: 'TR-29040002', date: '2026-04-29', from: 'คลังสินค้าหลัก', to: 'คลังหน้าร้าน', staff: 'สมชาย รักดี', items: 10, status: 'สมบูรณ์' },
    { id: 3, docNo: 'TR-30040001', date: '2026-04-30', from: 'คลังสินค้าหลัก', to: 'คลังอะไหล่', staff: 'วิไลวรรณ ขยัน', items: 3, status: 'ระหว่างทาง' },
    { id: 4, docNo: 'TR-01050001', date: '2026-05-01', from: 'คลังหน้าร้าน', to: 'คลังสินค้าหลัก', staff: 'สมพร ใจดี', items: 2, status: 'สมบูรณ์' },
    { id: 5, docNo: 'TR-02050001', date: '2026-05-02', from: 'คลังสินค้าหลัก', to: 'คลังสินค้าพรีเมียม', staff: 'สมชาย รักดี', items: 8, status: 'ร่าง' },
];

const InquiryModal: React.FC<InquiryModalProps> = ({
    isOpen,
    onClose,
    onSelect,
    searchQuery,
    setSearchQuery
}) => {
    if (!isOpen) return null;

    const filteredRecords = MOCK_TRANSFER_RECORDS.filter(r => 
        r.docNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.to.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
            
            <div className="relative bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                {/* Header */}
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary-500 text-primary-text rounded-2xl shadow-lg shadow-primary-200">
                            <TbSearch size={24} />
                        </div>
                        <div>
                            <SectionTitle className="text-xl font-semibold text-slate-800 tracking-tight">ตัวสอบถามรายการโอนย้าย</SectionTitle>
                            <BodyText className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Inquiry Warehouse Transfers</BodyText>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400">
                        <TbX size={24} />
                    </button>
                </div>

                {/* Search Bar */}
                <div className="p-8 bg-white border-b border-slate-50">
                    <div className="relative group">
                        <TbSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={20} />
                        <input 
                            type="text"
                            placeholder="ค้นหาเลขที่ใบโอน, คลังสินค้า..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-normal text-slate-700 outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all shadow-inner"
                            autoFocus
                        />
                    </div>
                </div>

                {/* Results List */}
                <div className="max-h-[500px] overflow-y-auto p-4 space-y-3 bg-slate-50/30">
                    {filteredRecords.length > 0 ? (
                        filteredRecords.map((record) => (
                            <button
                                key={record.id}
                                onClick={() => onSelect(record)}
                                className="w-full p-6 bg-white border border-slate-100 rounded-[2rem] hover:border-primary-200 hover:shadow-lg hover:shadow-primary-900/5 transition-all flex items-center justify-between group"
                            >
                                <div className="flex items-center gap-6">
                                    <div className="p-4 bg-slate-50 text-slate-400 rounded-2xl group-hover:bg-primary-50 group-hover:text-primary-500 transition-colors">
                                        <TbArrowsLeftRight size={24} />
                                    </div>
                                    <div className="text-left">
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="text-base font-semibold text-slate-800">{record.docNo}</span>
                                            <span className={`px-3 py-0.5 rounded-full text-[9px] font-semibold uppercase tracking-widest border ${
                                                record.status === 'สมบูรณ์' ? 'bg-primary-50 text-primary-600 border-primary-100' :
                                                record.status === 'ระหว่างทาง' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                                'bg-primary-50 text-primary-600 border-primary-100'
                                            }`}>
                                                {record.status}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                                            <span className="flex items-center gap-1.5"><TbCalendar size={14} /> {record.date}</span>
                                            <span className="w-1 h-1 bg-slate-200 rounded-full" />
                                            <span>{record.from} → {record.to}</span>
                                            <span className="w-1 h-1 bg-slate-200 rounded-full" />
                                            <span>{record.items} รายการ</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-2 text-slate-200 group-hover:text-primary-500 transition-colors">
                                    <TbChevronRight size={24} />
                                </div>
                            </button>
                        ))
                    ) : (
                        <div className="py-20 text-center space-y-4">
                            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300">
                                <TbSearch size={40} />
                            </div>
                            <BodyText className="text-sm font-medium text-slate-400">ไม่พบข้อมูลที่ค้นหา</BodyText>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-slate-50 bg-slate-50/50 flex justify-end">
                    <button onClick={onClose} className="px-8 py-3 text-sm font-semibold text-slate-400 hover:text-slate-600 transition-colors">
                        ปิดหน้าต่าง
                    </button>
                </div>
            </div>
        </div>
    );
};

export default InquiryModal;

