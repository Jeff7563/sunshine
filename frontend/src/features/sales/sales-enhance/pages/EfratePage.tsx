import { StepFormLayout, StickyFormHeader } from '@/components/layout';
import { TbAdjustmentsHorizontal } from 'react-icons/tb';
import { TaxRateEditor } from '../components/TaxRateEditor';
import { FeeRateEditor } from '../components/FeeRateEditor';
import { ExchangeRateEditor } from '../components/ExchangeRateEditor';

const EfratePage = () => {
  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="ปรับปรุงอัตรา EFRATE"
          icon={TbAdjustmentsHorizontal}
          onBack={() => window.history.back()}
          isNew={false}
          leftActions={null}
        />
      }
      steps={[]}
      tools={null}
    >
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative min-h-[calc(100vh-140px)]">
        <div className="p-8 h-full flex flex-col gap-6 overflow-y-auto custom-scrollbar">
          <p className="text-gray-500 font-medium mb-2">
            จัดการและแก้ไขอัตราภาษี อัตราค่าธรรมเนียม และอัตราแลกเปลี่ยนที่ใช้ในระบบบัญชีและการเงิน
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <TaxRateEditor />
            <FeeRateEditor />
            <ExchangeRateEditor />
          </div>
        </div>
      </div>
    </StepFormLayout>
  );
};

export default EfratePage;
