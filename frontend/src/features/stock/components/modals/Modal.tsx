import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { FaXmark } from 'react-icons/fa6';
import { TbMaximize, TbMinimize } from 'react-icons/tb';
import { TbPackage } from 'react-icons/tb';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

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
  icon = <TbPackage size={24} />,
  fullScreen = false
}: ModalProps) => {
  const [isFullscreen, setIsFullscreen] = useState(fullScreen);

  useEffect(() => {
    if (open) {
      setIsFullscreen(fullScreen);
    }
  }, [open, fullScreen]);

  if (!open) return null;

  const content = (
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center ${isFullscreen ? '' : 'p-4'}`}>
      {/* Premium Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-950/80 backdrop-blur-md animate-in fade-in duration-300" 
        onClick={onClose} 
        aria-hidden="true"
      />

      {/* Premium Modal Container */}
      <section 
        className={`relative z-10 flex flex-col bg-white shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 ${
          isFullscreen 
            ? 'h-full w-full rounded-none' 
            : `w-full ${maxWidth} rounded-[2rem] border border-gray-100 max-h-[90vh]`
        }`}
      >
        {/* Modal Header - Premium Dark Style */}
        <header className="bg-gray-950 px-8 py-6 flex items-center justify-between shrink-0 relative overflow-hidden border-b-2 border-primary-500">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

          <div className="relative z-10 flex items-center gap-5">
            <div className="p-3 bg-gray-900 rounded-2xl text-primary-500 shadow-inner border border-gray-800">
              {icon}
            </div>
            <div>
              <SectionTitle as="h3" className="text-xl font-bold text-white tracking-tight">{title}</SectionTitle>
              <BodyText as="p" className="text-[11px] font-medium text-gray-500 mt-1 uppercase tracking-[0.2em] opacity-80 leading-none">Sunshine Stock Management V4</BodyText>
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-2">
            <button
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="p-2.5 bg-gray-900 hover:bg-gray-800 text-gray-500 hover:text-white rounded-xl transition-all border border-gray-800 shadow-lg active:scale-95"
              aria-label={isFullscreen ? 'ออกจากโหมดเต็มจอ' : 'ขยายเต็มจอ'}
            >
              {isFullscreen ? <TbMinimize size={20} /> : <TbMaximize size={20} />}
            </button>
            <button 
              onClick={onClose} 
              className="p-2.5 bg-gray-900 hover:bg-gray-800 text-gray-500 hover:text-white rounded-xl transition-all border border-gray-800 shadow-lg active:scale-95"
              aria-label="ปิด"
            >
              <FaXmark size={20} />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="p-0 overflow-y-auto flex-1 custom-scrollbar bg-white">
          {children}
        </div>
      </section>
    </div>
  );

  return createPortal(content, document.body);
};

export default Modal;
