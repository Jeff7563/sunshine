import { FormField, DatePicker, DocDatePicker, FormSection, LookupField } from '@/components';
import type { TransferReceivingFormData } from '@/regionAPI/st/st_stock_transfer/types';

interface ReceivingHeaderFormProps {
  formData: TransferReceivingFormData;
  handleInputChange: (key: keyof TransferReceivingFormData, value: unknown) => void;
  canEditReceiveDate?: boolean;
  onOpenTransferLookup: () => void;
}

const ReceivingHeaderForm = ({
  formData,
  handleInputChange,
  canEditReceiveDate = true,
  onOpenTransferLookup,
}: ReceivingHeaderFormProps) => {
  return (
    <div className="bg-transparent flex flex-col gap-6">
      <div className="relative z-10 space-y-6 pt-2">
        <FormSection title="บันทึกรับจากโอนย้าย" cols={4} showDivider={false}>
          <LookupField
            label="เลขที่ใบโอนย้าย"
            value={formData.transfer_no}
            onClick={onOpenTransferLookup}
            placeholder="คลิกเพื่อเลือก..."
            customClass="bg-primary-50/50 border-primary-200"
          />

          <FormField label="วันที่รับโอนย้าย" required>
            <DocDatePicker
              value={formData.receive_date}
              onChange={(val: string) => handleInputChange('receive_date', val)}
              disabled={!canEditReceiveDate}
            />
          </FormField>

          <FormField label="วันที่โอนย้าย">
            <DatePicker
              value={formData.transfer_date}
              onChange={(val: string) => handleInputChange('transfer_date', val)}
              disabled
            />
          </FormField>

          <FormField label="พนักงานที่โอน">
            <input
              type="text"
              readOnly
              value={formData.sender_staff_id}
              placeholder="จะโหลดจากใบโอนย้าย"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-600 text-sm font-normal cursor-default select-none"
            />
          </FormField>

          <FormField label="พนักงานที่รับโอน">
            <input
              type="text"
              readOnly
              value={formData.receiver_staff_id}
              placeholder="ดึงจาก token login"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 text-slate-600 text-sm font-normal cursor-default select-none"
            />
          </FormField>
        </FormSection>

        <FormSection title="หมายเหตุ" cols={1}>
          <FormField label="รายละเอียดจากใบโอนย้าย">
            <textarea
              value={formData.remark || ''}
              onChange={(e) => handleInputChange('remark', e.target.value)}
              className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-normal text-slate-700 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all min-h-[100px]"
              placeholder="รายละเอียดเพิ่มเติมจากใบโอนย้าย"
            />
          </FormField>
        </FormSection>
      </div>
    </div>
  );
};

export default ReceivingHeaderForm;
