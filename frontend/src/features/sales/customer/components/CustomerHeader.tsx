import { SectionTitle } from '@/components';
import { TbUsers } from 'react-icons/tb';
import { MdOutlinePersonAdd } from 'react-icons/md';

interface CustomerHeaderProps {
  onOpenNew: () => void;
}

export const CustomerHeader = ({ onOpenNew }: CustomerHeaderProps) => {
  return (
    <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
            <TbUsers size={28} />
          </div>
          <div>
            <SectionTitle className="text-2xl font-black text-gray-800">การจัดการข้อมูลลูกค้า</SectionTitle>
            <p className="mt-1 text-sm font-medium text-gray-500">
              ศูนย์กลางการบันทึกและจัดการประวัติลูกค้า ที่อยู่ และข้อมูล CRM
            </p>
          </div>
        </div>

        <SectionTitle as="h3" className="text-sm font-bold text-gray-700 mb-4 px-1">รายการบันทึกด่วน</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <button
            onClick={onOpenNew}
            className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600">
                <MdOutlinePersonAdd size={18} />
              </div>
              <p className="font-black text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">
                เพิ่มลูกค้าใหม่
              </p>
            </div>
            <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">
              บันทึกประวัติลูกค้าใหม่ ที่อยู่ และข้อมูลสำหรับ CRM
            </p>
          </button>
        </div>
      </div>
    </section>
  );
};
