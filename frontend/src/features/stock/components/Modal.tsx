import { useState, useEffect } from 'react';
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
  // Lock body scroll when modal is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center ${fullScreen ? '' : 'p-4'}`}>
      {!fullScreen && (
        <div 
          className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" 
          onClick={onClose} 
        />
      )}
      <section 
        className={`relative w-full flex flex-col animate-in fade-in zoom-in duration-200 bg-white ${
          fullScreen 
            ? 'h-full w-full' 
            : `${maxWidth} rounded-2xl border border-gray-100 shadow-2xl overflow-hidden max-h-[90vh]`
        }`}
      >
        <header className={`px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 ${fullScreen ? 'bg-white' : 'bg-gray-50/50'}`}>
          <div className="flex items-center gap-2">
            {icon}
            <h3 className="text-lg font-black text-gray-800 tracking-tight">
              {title}
            </h3>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 shadow-sm transition-all flex items-center justify-center text-gray-400 hover:text-rose-500 bg-gray-100/50"
          >
            <FaXmark size={14} />
          </button>
        </header>
        <div className="p-0 overflow-y-auto flex-1 custom-scrollbar">
          {children}
        </div>
      </section>
    </div>
  );
};

export default Modal;
