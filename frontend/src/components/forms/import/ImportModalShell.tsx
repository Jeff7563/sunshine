import type { ReactNode } from 'react';
import { ModalFrame } from '@/components/ui/Modal';

export interface ImportModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  mainContent: ReactNode;
  sidebarContent: ReactNode;
  footerContent?: ReactNode;
  maxWidth?: string;
  sidebarWidthClassName?: string;
}

const ImportModalShell = ({
  title,
  subtitle,
  onClose,
  mainContent,
  sidebarContent,
  footerContent,
  maxWidth = 'full',
  sidebarWidthClassName = 'w-full md:w-[300px]',
}: ImportModalShellProps) => (
  <ModalFrame onClose={onClose} title={title} subtitle={subtitle} maxWidth={maxWidth}>
    <div className="flex flex-col md:flex-row w-full bg-slate-50 min-h-[500px] h-[75vh] overflow-hidden rounded-xl border border-slate-200">
      <div className="flex-1 flex flex-col bg-white border-r border-slate-200 overflow-hidden min-w-0">
        {mainContent}
      </div>
      <div className={`${sidebarWidthClassName} shrink-0 bg-white flex flex-col`}>
        <div className="p-5 flex-1 space-y-5 overflow-y-auto">{sidebarContent}</div>
        {footerContent && (
          <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col gap-2 shrink-0">
            {footerContent}
          </div>
        )}
      </div>
    </div>
  </ModalFrame>
);

export default ImportModalShell;
