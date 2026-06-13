/**
 * หน้าต่างสอบถามประวัติใบปรับปรุงสต๊อก (Inquiry Modal)
 */
import React from 'react';
import { TbX } from 'react-icons/tb';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';

interface InquiryModalProps {
    onClose: () => void;
}

export const InquiryModal: React.FC<InquiryModalProps> = ({ onClose }) => {
    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-8 animate-in fade-in duration-300">
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" onClick={onClose} />
            <div className="relative w-full max-w-5xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden">
                <div className="p-10 border-b border-slate-100 flex justify-between items-center bg-slate-900 text-white">
                    <SectionTitle as="h3" className="text-xl font-black uppercase tracking-tight">สอบถามใบปรับปรุงสต๊อก</SectionTitle>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-xl transition-all">
                        <TbX size={24} />
                    </button>
                </div>
                <div className="p-10 bg-slate-50 min-h-[400px] flex items-center justify-center">
                    <BodyText className="text-slate-400 font-medium italic">Inquiry Table logic here...</BodyText>
                </div>
            </div>
        </div>
    );
};