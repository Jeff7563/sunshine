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
}

const ModalFrame = ({ title, onClose, children, maxWidth = '6xl' }: ModalFrameProps) => {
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 z-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
            <section
                className={`relative z-10 w-full ${maxWidthClass} bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200`}
                onClick={(e) => e.stopPropagation()}
            >
                <header className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
                    <h3 className="text-lg font-black text-gray-800">{title}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-9 h-9 rounded-lg hover:bg-gray-100 text-gray-500 flex items-center justify-center transition-all"
                        aria-label="Close modal"
                    >
                        <FaTimes className="w-4 h-4" />
                    </button>
                </header>
                <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
            </section>
        </div>
    );
};

export default ModalFrame;
