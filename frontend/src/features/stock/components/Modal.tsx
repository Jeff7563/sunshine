import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FaXmark } from 'react-icons/fa6';
import { TbPackage } from 'react-icons/tb';

interface ModalProps {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
  icon?: React.ReactNode;
  fullScreen?: boolean;
}

const Modal = ({ 
  title, 
  open, 
  onClose, 
  children, 
  maxWidth = 'max-w-2xl',
  icon = <TbPackage className="text-accent-500 w-5 h-5" />,
  fullScreen = false
}: ModalProps) => {
  // Lock body scroll when any modal is open
  useEffect(() => {
    if (open) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [open]);

  if (!open) return null;

  const modalContent = (
    <div className={`fixed inset-0 z-[60] flex items-center justify-center ${fullScreen ? '' : 'p-4'}`}>
      {!fullScreen && (
        <div 
          className="absolute inset-0 bg-black/50 backdrop-blur-[3px] animate-in fade-in duration-300" 
          onClick={onClose} 
        />
      )}
      <section 
        className={`relative flex flex-col bg-white shadow-2xl animate-in fade-in zoom-in duration-200 ${
          fullScreen 
            ? 'h-screen w-screen rounded-none' 
            : `w-full ${maxWidth} rounded-2xl border border-gray-100 max-h-[90vh]`
        }`}
      >
        <header className={`px-6 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 sticky top-0 z-[60] bg-white ${fullScreen ? '' : 'rounded-t-2xl bg-gray-50/50'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${fullScreen ? 'bg-accent-50 text-accent-600' : 'bg-white shadow-sm text-accent-500'}`}>
              {icon}
            </div>
            <h3 className="text-xl font-black text-gray-800 tracking-tight">
              {title}
            </h3>
          </div>
          <button 
            onClick={onClose} 
            className="w-10 h-10 rounded-xl hover:bg-rose-50 border border-transparent hover:border-gray-200 transition-all flex items-center justify-center text-gray-400 hover:text-rose-500 bg-gray-100/50"
          >
            <FaXmark size={18} />
          </button>
        </header>
        <div className="p-0 overflow-y-auto flex-1 custom-scrollbar">
          {children}
        </div>
      </section>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default Modal;
