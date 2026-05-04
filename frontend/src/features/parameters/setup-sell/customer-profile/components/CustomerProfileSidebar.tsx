import { TbCamera, TbMapPin, TbPhotoPlus } from 'react-icons/tb';
import SectionHeader from './SectionHeader';

const CustomerProfileSidebar = () => (
    <aside className="space-y-6">
        <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <SectionHeader title="Profile Picture" icon={TbCamera} />
            <div className="bg-white p-5">
                <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 p-4">
                    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-gray-100 bg-white text-center">
                        <TbPhotoPlus size={38} className="text-gray-300" />
                        <p className="mt-3 text-sm font-semibold text-gray-400">No Photo Available</p>
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                        <button className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold transition-all active:scale-95 shadow-lg shadow-orange-200/50">
                            เลือกรูป
                        </button>
                        <span className="text-xs font-semibold text-gray-400">Format: Jpeg</span>
                    </div>
                </div>
            </div>
        </section>

        <section className="rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <SectionHeader title="ลำดับที่อยู่" icon={TbMapPin} />
            <div className="bg-white p-5 space-y-3">
                {[
                    { label: 'ที่อยู่ส่งจดหมาย', order: 1 },
                    { label: 'ตามทะเบียนบ้าน', order: 2 },
                    { label: 'ที่อยู่ปัจจุบัน', order: 3 },
                ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/50 px-4 py-3 hover:bg-orange-50/40 transition-all cursor-pointer">
                        <span className="text-sm font-medium text-gray-700">{item.label}</span>
                        <span className="w-7 h-7 flex items-center justify-center rounded-full bg-orange-500 text-white text-xs font-bold shadow-md shadow-orange-200">
                            {item.order}
                        </span>
                    </div>
                ))}
            </div>
        </section>

        <div className="sticky bottom-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
            <button className="w-full px-5 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-orange-200/50 transition-all active:scale-[0.98]">
                Setup ลูกค้าขาย
            </button>
        </div>
    </aside>
);

export default CustomerProfileSidebar;
