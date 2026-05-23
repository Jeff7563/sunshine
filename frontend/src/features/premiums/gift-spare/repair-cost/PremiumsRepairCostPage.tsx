/**
 * หน้า "บันทึกต้นทุนค่าซ่อม / ปรับปรุงสภาพ" (Premiums Repair Cost Page)
 */
import React from 'react';
import { TbTools } from 'react-icons/tb';
import { PageHeader, ScrollToTop, BodyText } from '@/features/premiums/components';

interface PremiumsRepairCostPageProps {
    onBack?: () => void;
}

const PremiumsRepairCostPage: React.FC<PremiumsRepairCostPageProps> = ({ onBack }) => {
    return (
        <div className="flex flex-col min-h-screen bg-[#f8fafc] font-sans">
            <main className="p-8 max-w-[1600px] mx-auto w-full space-y-8">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <PageHeader
                        icon={TbTools}
                        title="ต้นทุนการซ่อมแซม"
                        onBack={() => (onBack ? onBack() : window.history.back())}
                        breadcrumbs={[
                            { label: 'พรีเมียม / ของแถม' },
                            { label: 'ต้นทุนค่าซ่อม', active: true },
                        ]}
                    />
                </div>

                <div className="border border-dashed border-slate-200 rounded-2xl p-16 flex flex-col items-center justify-center text-center bg-white">
                    <div className="w-20 h-20 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-400 mb-6 border border-orange-100">
                        <TbTools size={40} />
                    </div>
                    <h4 className="text-xl font-bold text-slate-700">อยู่ระหว่างการพัฒนา</h4>
                    <BodyText className="text-sm font-semibold text-slate-400 mt-2 max-w-md">
                        หน้านี้กำลังอยู่ระหว่างการปรับปรุงระบบต้นทุนการซ่อมแซมสินค้าพรีเมียมและรถ
                    </BodyText>
                </div>
            </main>
            <ScrollToTop />
        </div>
    );
};

export default PremiumsRepairCostPage;
