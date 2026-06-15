import { SectionTitle } from '@/components';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { TbUsers } from 'react-icons/tb';
import { FaTimes } from 'react-icons/fa';

// ไฟล์: CustomerModal.tsx
// คำอธิบาย: โมดัลทั่วไปที่ใช้ในหน้า Customer สำหรับเปิดฟอร์ม/เลือกข้อมูล
// - กำหนดการจัดการ overflow ของ body เมื่อเปิด modal
// - ห่อ children และมี header/title พร้อมปุ่มปิด

interface ModalProps {
    title: string;
    open: boolean;
    onClose: () => void;
    children: React.ReactNode;
    maxWidth?: string;
}

const CustomerModal = ({ title, open, onClose, children, maxWidth = 'max-w-2xl' }: ModalProps) => {
    useEffect(() => {
        if (!open) return undefined;
        const html = document.documentElement;
        const body = document.body;
        const prevHtmlOverflow = html.style.overflow;
        const prevBodyOverflow = body.style.overflow;
        const prevBodyOverscroll = body.style.overscrollBehavior;
        html.style.overflow = 'hidden';
        body.style.overflow = 'hidden';
        body.style.overscrollBehavior = 'none';
        return () => {
            html.style.overflow = prevHtmlOverflow;
            body.style.overflow = prevBodyOverflow;
            body.style.overscrollBehavior = prevBodyOverscroll;
        };
    }, [open]);

    if (!open) return null;
    return createPortal(
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40" onClick={onClose} />
            <section
                onWheel={(e) => e.stopPropagation()}
                className={`relative w-full ${maxWidth} rounded-2xl bg-white border border-gray-100 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col`}
            >
                <header className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-gray-50">
                    <SectionTitle as="h3" className="text-lg font-black text-gray-800 flex items-center gap-2">
                        <TbUsers className="text-accent-500 w-5 h-5" /> {title}
                    </SectionTitle>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 shadow-sm transition-all flex items-center justify-center text-gray-500 bg-gray-100"
                    >
                        <FaTimes />
                    </button>
                </header>
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">{children}</div>
            </section>
        </div>,
        document.body
    );
};

export default CustomerModal;
