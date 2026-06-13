/**
 * คอมโพเนนต์ส่วนหัวแบบทั่วไป (General Report Header)
 * สำหรับใช้งานเป็นหัวข้อในแม่แบบรายงานพรีเมียมทั่วไป
 */
import React from 'react';
import { TbFileAnalytics, TbLockOpen } from 'react-icons/tb';
import { FaFilePdf, FaFileExcel } from 'react-icons/fa';
import { PageTitle, SectionTitle, BodyText } from '@/features/premiums/components';


interface ReportHeaderProps {
    title: string;
    description: string;
}

const ReportHeader: React.FC<ReportHeaderProps> = ({ title, description }) => {
    return (
        <section className="rounded-[32px] border border-gray-100 bg-white p-8 shadow-sm">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                    <div className="p-5 bg-primary-50 rounded-[24px] text-primary-600 shadow-sm border border-primary-100/50">
                        <TbFileAnalytics size={36} />
                    </div>
                    <div>
                        <SectionTitle className="text-2xl font-bold text-gray-800">{title}</SectionTitle>
                        <BodyText className="mt-1 text-sm font-semibold text-gray-400">{description}</BodyText>
                    </div>
                </div>
                
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-4 px-6 py-4 bg-[#f0fff4] rounded-2xl border border-[#dcfce7] shadow-sm shadow-primary-500/5">
                        <div className="p-2 bg-white rounded-xl shadow-sm text-primary-600">
                            <TbLockOpen size={20} />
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
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ReportHeader;
