import { PageTitle } from '@/components';

import { TbAdjustmentsHorizontal } from 'react-icons/tb';
import { TaxRateEditor } from '../components/TaxRateEditor';
import { FeeRateEditor } from '../components/FeeRateEditor';
import { ExchangeRateEditor } from '../components/ExchangeRateEditor';

const EfratePage = () => {
  return (
    <div className="bg-gray-50/30 p-8 flex flex-col gap-8 min-h-[calc(100vh-180px)]">
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-white p-10 rounded-3xl border border-gray-100 shadow-xl shadow-gray-200/50">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-50 rounded-full blur-3xl opacity-60 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary-500 text-white rounded-2xl shadow-lg shadow-primary-100">
              <TbAdjustmentsHorizontal size={28} />
            </div>
            <div>
              <PageTitle className="text-3xl font-semibold text-gray-800 tracking-tight">ปรับปรุงอัตรา EFRATE</PageTitle>
              <p className="text-gray-500 font-medium mt-1">
                จัดการและแก้ไขอัตราภาษี อัตราค่าธรรมเนียม และอัตราแลกเปลี่ยนที่ใช้ในระบบบัญชีและการเงิน
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Editors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <TaxRateEditor />
        <FeeRateEditor />
        <ExchangeRateEditor />
      </div>
    </div>
  );
};

export default EfratePage;
