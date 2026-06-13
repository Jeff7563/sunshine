/**
 * คอมโพเนนต์ส่วนหัวของรายงานสินค้าคงเหลือ (Inventory Report Header)
 * แสดงชื่อรายงาน, สิทธิ์การเข้าถึง และปุ่มดำเนินการ (Export, ประมวลผล)
 */
import React from 'react';
import { TbFileAnalytics, TbLock, TbScreenShare } from 'react-icons/tb';
import { FaFileExcel, FaFilePdf } from 'react-icons/fa';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface InventoryReportHeaderProps {
    onProcess: () => void;
}

const InventoryReportHeader: React.FC<InventoryReportHeaderProps> = ({ onProcess }) => {
    return (
        <section className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm mb-8">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                    <div className="p-5 bg-primary-50 rounded-[24px] text-primary-600 shadow-sm border border-primary-100/50">
                        <TbFileAnalytics size={36} />
                    </div>
                    <div>
                        <SectionTitle className="text-2xl font-bold text-gray-800">รายงานสินค้าคงเหลือ</SectionTitle>
                        <BodyText className="mt-1 text-sm font-semibold text-gray-400">Inventory Balance Analysis</BodyText>
                    </div>
                </div>
                
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-4 px-6 py-4 bg-[#f0fff4] rounded-2xl border border-[#dcfce7] shadow-sm">
                        <div className="p-2 bg-white rounded-xl shadow-sm text-primary-600">
                            <TbLock size={20} />
                        </div>
                        <div>
                            <BodyText className="text-sm font-semibold text-primary-500">สิทธิ์การเข้าถึง</BodyText>
                            <BodyText className="text-base font-semibold text-primary-700 mt-0.5">ผู้จัดการ / แอดมิน</BodyText>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button className="group flex items-center gap-3 px-8 py-4 bg-[#107c41] text-white rounded-2xl text-base font-semibold hover:bg-[#0d6b38] transition-all active:scale-95 shadow-lg shadow-primary-700/20">
                            <FaFileExcel size={20} className="group-hover:rotate-12 transition-transform" />
                            Excel
                        </button>
                        <button className="group flex items-center gap-3 px-8 py-4 bg-[#e11d48] text-white rounded-2xl text-base font-semibold hover:bg-[#be123c] transition-all active:scale-95 shadow-lg shadow-rose-700/20">
                            <FaFilePdf size={20} className="group-hover:rotate-12 transition-transform" />
                            PDF
                        </button>
                        <button 
                            onClick={onProcess}
                            className="flex items-center gap-3 px-8 py-4 bg-gray-900 text-white rounded-2xl text-base font-semibold hover:bg-black transition-all shadow-xl shadow-gray-200 active:scale-95 group"
                        >
                            <TbScreenShare size={22} className="group-hover:scale-110 transition-transform" />
                            ประมวลผล
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default InventoryReportHeader;
