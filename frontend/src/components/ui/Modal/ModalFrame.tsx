import React from 'react';

export interface ModalFrameProps {
  title?: string;
  subtitle?: string;
  onClose?: () => void;
  maxWidthClass?: string; // e.g. 'max-w-3xl'
  headerContent?: React.ReactNode;
  footerContent?: React.ReactNode;
  children?: React.ReactNode;
}

const ModalFrame: React.FC<ModalFrameProps> = ({
  title,
  subtitle,
  onClose,
  maxWidthClass = 'max-w-6xl',
  headerContent,
  footerContent,
  children,
}) => {
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/60" onClick={onClose} />

      <div className={`relative w-full ${maxWidthClass} bg-white rounded-2xl shadow-2xl overflow-hidden`}>
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <div>
            {title && <h3 className="text-lg font-bold text-slate-800">{title}</h3>}
            {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
          </div>
          <div>{headerContent}</div>
        </div>

        <div className="p-6">{children}</div>

        {footerContent && <div className="px-6 py-4 border-t">{footerContent}</div>}
      </div>
    </div>
  );
};

export default ModalFrame;
