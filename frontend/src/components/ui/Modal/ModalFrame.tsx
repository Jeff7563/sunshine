/**
 * Generic Modal Frame Component
 * Reusable modal wrapper for all features in the application
 */
import type { ReactNode } from 'react';
import { FaTimes } from 'react-icons/fa';

export interface ModalFrameProps {
    title: string;
    onClose: () => void;
    children: ReactNode;
    maxWidth?: string;
    subtitle?: string;
}

const ModalFrame = ({ title, onClose, children, maxWidth = '6xl', subtitle }: ModalFrameProps) => {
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
        'full': 'max-w-full',
    }[maxWidth] || 'max-w-6xl';

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4">
            <div className="absolute inset-0 z-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} />
            <section
                className={`relative z-10 w-full ${maxWidthClass} bg-white rounded-2xl border border-orange-100 shadow-[0_20px_55px_rgba(15,23,42,0.16)] overflow-hidden animate-in fade-in zoom-in duration-200`}
                onClick={(e) => e.stopPropagation()}
            >
                <header className="sticky top-0 z-10 px-5 sm:px-6 py-4 border-b border-orange-100 flex items-start justify-between gap-3 bg-gradient-to-r from-orange-50 via-white to-slate-50">
                    <div>
                        
                        <h3 className="text-lg font-black text-slate-900 leading-tight mt-1">{title}</h3>
                        {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-9 h-9 rounded-lg hover:bg-orange-100 text-slate-500 hover:text-orange-700 flex items-center justify-center transition-all"
                        aria-label="Close modal"
                    >
                        <FaTimes className="w-4 h-4" />
                    </button>
                </header>
                <div className="p-5 sm:p-6 max-h-[80vh] overflow-y-auto bg-gradient-to-b from-white to-slate-50/40">{children}</div>
            </section>
        </div>
    );
};

export default ModalFrame;
