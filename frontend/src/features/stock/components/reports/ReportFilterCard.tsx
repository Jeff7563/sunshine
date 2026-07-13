import type { ReactNode } from 'react';
import { SectionTitle } from '@/components';
import { TbFilter, TbChevronDown, TbChevronUp } from 'react-icons/tb';

export type ReportCardTone = 'slate' | 'zinc';

interface ReportFilterCardProps {
  isExpanded: boolean;
  onToggle: () => void;
  tone?: ReportCardTone;
  children: ReactNode;
}

const TONE_CLASSES: Record<ReportCardTone, { border: string; borderB: string; hoverBg: string }> = {
  slate: { border: 'border-slate-200 rounded-2xl', borderB: 'border-slate-100', hoverBg: 'hover:bg-slate-50/50' },
  zinc: { border: 'border-zinc-200 rounded-xl', borderB: 'border-zinc-100', hoverBg: 'hover:bg-zinc-50/50' },
};

/** การ์ด "เงื่อนไขการออกรายงาน" แบบพับได้ ใช้ร่วมกันในหน้ารายงาน stock ทุกหน้า */
export function ReportFilterCard({ isExpanded, onToggle, tone = 'slate', children }: ReportFilterCardProps) {
  const t = TONE_CLASSES[tone];
  return (
    <div className={`bg-white ${t.border} border shadow-sm overflow-hidden transition-all duration-300`}>
      <div
        onClick={onToggle}
        className={`px-6 py-4 border-b ${t.borderB} flex items-center justify-between cursor-pointer ${t.hoverBg} transition-colors`}
      >
        <div className="flex items-center gap-2 text-slate-700">
          <TbFilter className="text-primary-500" size={20} />
          <SectionTitle as="h3" className="text-sm font-bold m-0 uppercase tracking-wider">
            เงื่อนไขการออกรายงาน
          </SectionTitle>
        </div>
        <button className="text-slate-400 hover:text-slate-600 transition-colors">
          {isExpanded ? <TbChevronUp size={20} /> : <TbChevronDown size={20} />}
        </button>
      </div>

      {isExpanded && <div className="p-6 space-y-6">{children}</div>}
    </div>
  );
}
