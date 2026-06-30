import { TbSearchOff } from 'react-icons/tb';

interface InquiryEmptyStateProps {
  title?: string;
  description?: string;
}

const InquiryEmptyState = ({
  title = 'ไม่พบข้อมูลที่ค้นหา',
  description = 'ลองปรับเงื่อนไขการค้นหาแล้วกดค้นหาอีกครั้ง',
}: InquiryEmptyStateProps) => (
  <section className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
      <TbSearchOff size={26} />
    </div>
    <h3 className="text-base font-bold text-slate-800">{title}</h3>
    <p className="mt-1.5 text-sm text-slate-500">{description}</p>
  </section>
);

export default InquiryEmptyState;
