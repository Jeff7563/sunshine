/**
 * ModalFrame Component
 * * หน้าที่หลัก: 
 * เป็น Wrapper Component สำหรับสร้างหน้าต่าง Popup (Modal) แบบอเนกประสงค์
 * ช่วยให้ไม่ต้องเขียนโค้ดจัดการ Backdrop, การล็อก Scroll, และการแสดงผลทับซ้อนบ่อยๆ
 * * การทำงาน:
 * 1. ใช้ createPortal เพื่อย้าย Modal ไปอยู่ที่ระดับ body ป้องกันปัญหา Z-index ซ้อนทับ
 * 2. จัดการ Overflow: ล็อก Scroll ของหน้าเว็บหลักอัตโนมัติเมื่อ Modal เปิด และคืนค่าเมื่อปิด
 * 3. มีระบบ Click Outside: กดคลิกที่พื้นหลัง (Backdrop) เพื่อปิด Modal ได้
 * 4. ยืดหยุ่น: ปรับขนาดความกว้างได้ผ่าน maxWidth และใส่เนื้อหาอะไรก็ได้ผ่าน children
 * * วิธีใช้:
 * <ModalFrame title="หัวข้อ" onClose={() => setOpen(false)}>
 * <YourContent />
 * </ModalFrame>
 */

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaTimes } from 'react-icons/fa';
import { TbMaximize, TbMinimize } from 'react-icons/tb';
import { PageTitle, BodyText } from '@/components/data-display/Typography';

export interface ModalFrameProps {
    title: string | ReactNode;
    onClose: () => void;
    children: ReactNode;
    maxWidth?: string;
    subtitle?: string;
    headerContent?: ReactNode;
    footerContent?: ReactNode;
    flexBody?: boolean;
    // ปิด animation ตอนเปิด modal (fade/zoom) — ใช้กับ popup ที่สลับเนื้อหาบ่อยๆ แล้วรู้สึกยืดหด/กระตุก
    disableAnimation?: boolean;
}

const ModalFrame = ({ title, onClose, children, maxWidth = '6xl', subtitle, headerContent, footerContent, flexBody = false, disableAnimation = false }: ModalFrameProps) => {
    const [mounted, setMounted] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // ── ล็อก scroll ของ body เมื่อ Modal เปิด และปลดล็อกเมื่อปิด ──────────
    useEffect(() => {
        setMounted(true);
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = '';
        };
    }, []);

    const maxWidthClass = {
        'sm': 'max-w-sm',
        'md': 'max-w-md',
        'lg': 'max-w-lg',
        'xl': 'max-w-xl',
        '2xl': 'max-w-2xl',
        '3xl': 'max-w-3xl',
        '4xl': 'max-w-4xl',
        '5xl': 'max-w-5xl',
        '6xl': 'max-w-6xl',
        '7xl': 'max-w-7xl',
        '8xl': 'max-w-[1680px]',
        'full': 'max-w-[96vw]',
    }[maxWidth] || 'max-w-6xl';

    if (!mounted) return null;

    return createPortal(
        <div className={`fixed inset-0 z-[9999] flex items-center justify-center ${isFullscreen ? 'p-0' : 'p-3 sm:p-4'}`}>
            <div className="absolute inset-0 z-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} />
            <section
                className={`relative z-10 w-full bg-white border border-primary-100 shadow-[0_20px_55px_rgba(15,23,42,0.16)] flex flex-col ${disableAnimation ? '' : 'animate-in fade-in zoom-in duration-200'} ${
                    isFullscreen
                        ? 'h-full max-h-none max-w-none rounded-none'
                        : `${maxWidthClass} rounded-2xl max-h-[90vh]`
                }`}
                onClick={(e) => e.stopPropagation()}
            >
                <header className={`shrink-0 px-5 sm:px-6 py-4 border-b border-primary-100 flex items-center justify-between gap-3 bg-gradient-to-r from-primary-50 via-white to-slate-50 ${isFullscreen ? '' : 'rounded-t-2xl'}`}>
                    <div className="flex-1 flex items-center gap-6">
                        <div>
                            <PageTitle as="h3" className="text-lg font-semibold text-slate-900 leading-tight">{title}</PageTitle>
                            {subtitle && <BodyText className="text-sm text-slate-500 mt-1">{subtitle}</BodyText>}
                        </div>
                        {headerContent && (
                            <div className="flex-1 flex justify-end">
                                {headerContent}
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => setIsFullscreen((prev) => !prev)}
                            className="w-9 h-9 rounded-lg hover:bg-primary-100 text-slate-500 hover:text-primary-700 flex items-center justify-center transition-all"
                            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                        >
                            {isFullscreen ? <TbMinimize className="w-4 h-4" /> : <TbMaximize className="w-4 h-4" />}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-9 h-9 rounded-lg hover:bg-primary-100 text-slate-500 hover:text-primary-700 flex items-center justify-center transition-all"
                            aria-label="Close modal"
                        >
                            <FaTimes className="w-4 h-4" />
                        </button>
                    </div>
                </header>
                <div className={`flex-1 overflow-y-auto p-5 sm:p-6 bg-gradient-to-b from-white to-slate-50/40 ${!footerContent && !isFullscreen ? 'rounded-b-2xl' : ''} ${flexBody ? 'flex flex-col' : ''}`}>
                    {children}
                </div>
                {footerContent && (
                    <footer className={`shrink-0 px-5 sm:px-6 py-4 border-t border-primary-100 bg-slate-50 flex items-center justify-end gap-3 ${isFullscreen ? '' : 'rounded-b-2xl'}`}>
                        {footerContent}
                    </footer>
                )}
            </section>
        </div>,
        document.body
    );
};

export default ModalFrame;
