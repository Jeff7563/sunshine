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
      maxWidth="6xl"
      onClose={onClose}
    >
      <div className="flex flex-col lg:flex-row gap-8 min-h-[520px]">
        {/* Stepper sidebar */}
        <div className="w-full md:w-[260px] shrink-0">
          <div className="bg-white rounded-xl border border-zinc-200 p-4">
            {CUSTOMER_STEPS.map((step, idx) => (
              <div key={step.id}>
                <button
                  type="button"
                  onClick={() => setActiveStep(step.id)}
                  className={`w-full text-left p-3 rounded-xl border-2 transition-all duration-300 ${
                    activeStep === step.id
                      ? 'border-primary-500 bg-primary-50/50 shadow-sm'
                      : 'border-transparent hover:bg-zinc-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-black text-sm transition-colors ${
                        activeStep === step.id
                          ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20'
                          : 'bg-zinc-100 text-zinc-400'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-bold truncate ${
                          activeStep === step.id ? 'text-primary-700' : 'text-zinc-700'
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-zinc-500 truncate mt-0.5">{step.subtitle}</p>
                    </div>
                  </div>
                </button>
                {idx < CUSTOMER_STEPS.length - 1 && (
                  <div className="w-0.5 h-4 bg-zinc-200 ml-7 my-1" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step content */}
        <div className="flex-1 min-w-0 overflow-y-auto max-h-[70vh] pr-1">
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
