import { createPortal } from 'react-dom';
import { useState } from 'react';
import { ModalFrame } from '@/components/ui/Modal';
import { LineTabs } from '@/components/navigation/LineTabs';
import { OccupationTab } from './tabs/OccupationTab';
import { AddressTab } from './tabs/AddressTab';
import { ContactTab } from './tabs/ContactTab';

type CustomerStep = 'occupation' | 'address' | 'contact';

const CUSTOMER_STEPS: { id: CustomerStep; title: string; subtitle: string }[] = [
  { id: 'occupation', title: 'อาชีพ', subtitle: 'ข้อมูลอาชีพและรายได้' },
  { id: 'address', title: 'ที่อยู่', subtitle: 'ข้อมูลที่อยู่ปัจจุบัน/ทะเบียนบ้าน' },
  { id: 'contact', title: 'ช่องทางติดต่อ', subtitle: 'ข้อมูลติดต่ออื่นๆ' },
];

export const NewCustomerModal = ({
  open,
  onClose,
  formState,
  setModalOpen,
  options,
}: {
  open: boolean;
  onClose: () => void;
  formState: any;
  setModalOpen: (key: string, open: boolean) => void;
  options: any;
}) => {
  const [activeStep, setActiveStep] = useState<CustomerStep>('occupation');

  if (!open) return null;

  return createPortal(
    <ModalFrame
      title="บันทึกลูกค้าใหม่"
      subtitle="กรอกข้อมูลลูกค้าใหม่ อาชีพ ที่อยู่ และช่องทางติดต่อ"
      maxWidth="full"
      onClose={onClose}
    >
      <div className="flex flex-col gap-6 min-h-[500px]">
        {/* Horizontal tabs */}
        <div className="bg-white border-b border-zinc-100 pb-2">
          <LineTabs
            tabs={CUSTOMER_STEPS.map((s) => ({
              id: s.id,
              label: `${s.title} (${s.subtitle})`,
            }))}
            activeTab={activeStep}
            onChange={(id) => setActiveStep(id as any)}
            className="!z-10 !static !border-none !px-0 !pt-0"
          />
        </div>

        {/* Step content */}
        <div className="flex-1 min-w-0 overflow-y-auto max-h-[72vh] pr-1">
          {activeStep === 'occupation' && (
            <OccupationTab formState={formState} setModalOpen={setModalOpen} options={options} />
          )}
          {activeStep === 'address' && (
            <AddressTab formState={formState} setModalOpen={setModalOpen} options={options} />
          )}
          {activeStep === 'contact' && (
            <ContactTab formState={formState} setModalOpen={setModalOpen} options={options} />
          )}
        </div>
      </div>
    </ModalFrame>,
    document.body
  );
};
