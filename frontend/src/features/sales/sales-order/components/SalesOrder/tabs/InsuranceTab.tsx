import { FormField as Field } from '@/components';
import { InputField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';
import { NumField } from '../../../../components';

export const InsuranceTab = ({
  formData, setField, activeBranches: _activeBranches, setModal: _setModal, hasCustomer: _hasCustomer,
  setCustomerDetailOpen: _setCustomerDetailOpen, setChassisDetailOpen: _setChassisDetailOpen, navigate: _navigate,
  accessories: _accessories, newAcc: _newAcc, setNewAcc: _setNewAcc, addAccessory: _addAccessory, removeAccessory: _removeAccessory, accessoryTotal: _accessoryTotal, giftTotal: _giftTotal, giftVat: _giftVat, nonGiftTotal: _nonGiftTotal, paidOnBehalf: _paidOnBehalf, totalWithGift: _totalWithGift,
  setPricingDetailOpen: _setPricingDetailOpen, paymentItems: _paymentItems, setCashPaymentRowIdx: _setCashPaymentRowIdx, setCashPaymentOpen: _setCashPaymentOpen,
}: any) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Col 1: ระยะเวลาคุ้มครอง */}
        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ระยะเวลาคุ้มครอง</h4>

          <Field label="วันที่รับคุ้มครอง">
            <DatePicker
              value={formData.coverageStartDate || ''}
              onChange={(val) => setField('coverageStartDate', val)}
            />
          </Field>
          <Field label="วันที่สิ้นสุดคุ้มครอง">
            <DatePicker
              value={formData.coverageEndDate || ''}
              onChange={(val) => setField('coverageEndDate', val)}
            />
          </Field>
        </div>

        {/* Col 2: แถม พ.ร.บ */}
        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">แถม พ.ร.บ</h4>

          <Field label="เลขที่ใบเบิก พ.ร.บ">
            <InputField disabled type="text" value={formData.prorateDocumentNo ?? ''} placeholder="—" />
          </Field>
          <Field label="เลขที่กรมธรรม์ พ.ร.บ">
            <InputField disabled type="text" value={formData.proratePolicyNo ?? ''} placeholder="—" />
          </Field>
          <Field label="ยอดเงินแถม พ.ร.บ">
            <NumField value={formData.prorateAmount ?? 0} readOnly />
          </Field>
          <Field label="ต้นทุน พ.ร.บ">
            <NumField value={formData.prorateCost ?? 0} readOnly />
          </Field>
        </div>

        {/* Col 3: แถมประกันภัย */}
        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">แถมประกันภัย</h4>

          <Field label="เลขที่ใบเบิกประกัน">
            <InputField disabled type="text" value={formData.insuranceDocumentNo ?? ''} placeholder="—" />
          </Field>
          <Field label="เลขที่กรมธรรม์ประกัน">
            <InputField disabled type="text" value={formData.insurancePolicyNo ?? ''} placeholder="—" />
          </Field>
          <Field label="ยอดเงินแถมประกัน">
            <NumField value={formData.insuranceAmount ?? 0} readOnly />
          </Field>
          <Field label="ต้นทุนประกัน">
            <NumField value={formData.insuranceCost ?? 0} readOnly />
          </Field>
        </div>
      </div>

      <p className="text-sm text-green-600 text-center font-bold">
        ** บันทึกใบเบิกที่ระบบทะเบียน จะ Update ข้อมูลทะเบียนให้อัตโนมัติ **
      </p>
    </div>
  );
};
