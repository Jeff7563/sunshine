import type { ReactNode } from 'react';

interface InquiryFilterCardProps {
  children: ReactNode;
  columns?: 2 | 3 | 4;
}

const columnClass: Record<2 | 3 | 4, string> = {
  2: 'lg:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'lg:grid-cols-4',
};

const InquiryFilterCard = ({ children, columns = 3 }: InquiryFilterCardProps) => (
  <section className="rounded-2xl border border-slate-200/90 bg-white shadow-sm overflow-hidden">
    <div className="px-5 py-3 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
        เงื่อนไขการค้นหา
      </p>
    </div>
    <div className={`p-5 grid grid-cols-1 md:grid-cols-2 ${columnClass[columns]} gap-x-5 gap-y-4`}>
      {children}
    </div>
  </section>
);

export default InquiryFilterCard;
