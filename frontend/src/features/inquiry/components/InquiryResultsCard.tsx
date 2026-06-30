import type { ReactNode } from 'react';

interface InquiryResultsCardProps {
  count: number;
  children: ReactNode;
  footer?: ReactNode;
}

const InquiryResultsCard = ({ count, children, footer }: InquiryResultsCardProps) => (
  <section className="rounded-2xl border border-slate-200/90 bg-white shadow-sm overflow-hidden">
    <div className="px-5 py-3.5 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex items-center justify-between gap-3">
      <h3 className="text-sm font-bold text-slate-800">
        ผลการค้นหา
        <span className="ml-2 text-slate-400 font-semibold">({count} รายการ)</span>
      </h3>
    </div>
    <div className="divide-y divide-slate-100">{children}</div>
    {footer && <div className="border-t border-slate-100 bg-slate-50/40">{footer}</div>}
  </section>
);

export default InquiryResultsCard;
