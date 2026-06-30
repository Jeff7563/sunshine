import React, { useEffect, useState } from 'react';
import type { IconType } from 'react-icons';
import { TbArrowLeft, TbRotate, TbSearch } from 'react-icons/tb';
import PageHeader from '@/components/layout/PageHeader';
import Button from '@/components/forms/Button';

interface InquiryStickyFormHeaderProps {
  title: string;
  icon: IconType;
  onBack: () => void;
  onSearch: () => void;
  onReset: () => void;
  loading?: boolean;
  searchLabel?: string;
  extraActions?: React.ReactNode;
}

const InquiryStickyFormHeader: React.FC<InquiryStickyFormHeaderProps> = ({
  title,
  icon,
  onBack,
  onSearch,
  onReset,
  loading = false,
  searchLabel = 'ค้นหา',
  extraActions,
}) => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isScrolled = scrollY > 100;

  return (
    <>
      {isScrolled && <div className="h-[68px] w-full shrink-0" />}
      <div
        className={`
          ${isScrolled
            ? 'fixed top-0 left-[72px] right-0 z-[100] px-6 rounded-none animate-in slide-in-from-top-2'
            : 'relative z-30 max-w-[calc(1600px-3rem)] mx-auto w-[calc(100%-3rem)] px-5 rounded-2xl'
          }
          bg-white/95 backdrop-blur-xl border border-zinc-200/90 shadow-sm
          py-3 flex items-center justify-between gap-4 shrink-0 transition-all duration-300
        `}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-all shrink-0"
            title="กลับหน้ารวมเมนู"
          >
            <TbArrowLeft size={16} />
          </button>
          <div className="h-5 w-px bg-gray-200 shrink-0" />
          <PageHeader icon={icon} title={title} />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {extraActions}
          <Button variant="outline" onClick={onReset} icon={TbRotate} disabled={loading}>
            รีเซ็ต
          </Button>
          <Button variant="dark" onClick={onSearch} icon={TbSearch} disabled={loading}>
            {loading ? 'กำลังค้นหา...' : searchLabel}
          </Button>
        </div>
      </div>
    </>
  );
};

export default InquiryStickyFormHeader;
