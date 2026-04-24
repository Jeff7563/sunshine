/**
 * คอมโพเนนต์ "โครงสร้างหน้าต่าง (Modal Frame)"
 * ทำหน้าที่เป็นแม่แบบ (Template) สำหรับหน้าต่าง Pop-up ทั้งหมดในส่วนของงานโอนย้ายสินค้า เพื่อความสม่ำเสมอของ UI
 */
// หน้า: โครงป็อปอัพกลางสำหรับหน้าโอนย้ายสินค้า
import type { ReactNode } from 'react';
import { FaTimes } from 'react-icons/fa';

interface TransferModalFrameProps {
    title: string;
    onClose: () => void;
    children: ReactNode;
}

const TransferModalFrame = ({ title, onClose, children }: TransferModalFrameProps) => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 z-0 bg-black/40" onClick={onClose} />
            <section
                className="relative z-10 w-full max-w-6xl bg-white rounded-2xl border border-gray-100 shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="text-lg font-black text-gray-800">{title}</h3>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-9 h-9 rounded-lg hover:bg-gray-100 text-gray-500 flex items-center justify-center"
                    >
                        <FaTimes />
                    </button>
                </header>
                <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
            </section>
        </div>
    );
};

export default TransferModalFrame;
