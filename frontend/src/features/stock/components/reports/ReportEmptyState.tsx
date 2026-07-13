import type { ReactNode, ComponentType } from 'react';
import { BodyText, SectionTitle } from '@/components';
import type { ReportCardTone } from './ReportFilterCard';

interface ReportEmptyStateProps {
  icon: ComponentType<{ className?: string }>;
  description: ReactNode;
  tone?: ReportCardTone;
}

const TONE_CLASSES: Record<ReportCardTone, { border: string; circleBg: string; circleBorder: string }> = {
  slate: { border: 'border-slate-200 rounded-2xl', circleBg: 'bg-slate-50', circleBorder: 'border-slate-200/50' },
  zinc: { border: 'border-zinc-200 rounded-xl', circleBg: 'bg-zinc-50', circleBorder: 'border-zinc-200/50' },
};

/** placeholder "กรุณาเลือกเงื่อนไขและเริ่มประมวลผล" ใช้ร่วมกันในหน้ารายงาน stock ทุกหน้า */
export function ReportEmptyState({ icon: Icon, description, tone = 'slate' }: ReportEmptyStateProps) {
  const t = TONE_CLASSES[tone];
  return (
    <div className={`bg-white ${t.border} border py-28 text-center shadow-sm`}>
      <div className={`w-20 h-20 ${t.circleBg} rounded-full flex items-center justify-center mx-auto mb-4 border ${t.circleBorder} shadow-inner`}>
        <Icon className="w-10 h-10 text-slate-300" />
      </div>
      <SectionTitle as="h4" className="text-lg font-bold text-slate-700">
        กรุณาเลือกเงื่อนไขและเริ่มประมวลผล
      </SectionTitle>
      <BodyText as="p" className="text-xs text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed">
        {description}
      </BodyText>
    </div>
  );
}
