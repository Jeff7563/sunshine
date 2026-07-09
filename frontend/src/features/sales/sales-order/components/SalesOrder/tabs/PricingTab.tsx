import { FormField as Field } from '@/components';
import { InputField } from '@/components/forms';
import GlobalLookupField from '@/components/forms/LookupField';
import Button from '@/components/forms/Button';
import { TbInfoCircle } from 'react-icons/tb';
import { NumField } from '../../../../components';

export const PricingTab = ({
  formData, setField, activeBranches: _activeBranches, setModal, hasCustomer: _hasCustomer,
  setCustomerDetailOpen: _setCustomerDetailOpen, setChassisDetailOpen: _setChassisDetailOpen, navigate: _navigate,
  accessories: _accessories, newAcc: _newAcc, setNewAcc: _setNewAcc, addAccessory: _addAccessory, removeAccessory: _removeAccessory, accessoryTotal, giftTotal: _giftTotal, giftVat: _giftVat, nonGiftTotal: _nonGiftTotal, paidOnBehalf: _paidOnBehalf, totalWithGift: _totalWithGift,
  setPricingDetailOpen, paymentItems: _paymentItems, setCashPaymentRowIdx: _setCashPaymentRowIdx, setCashPaymentOpen: _setCashPaymentOpen,
}: any) => {
  const vehiclePrice = formData.vehiclePrice ?? 0;
  const cashDiscount = formData.cashDiscount ?? 0;
  const creditTerm = formData.creditTerm ?? 0;
  const totalWithAccessories = vehiclePrice + accessoryTotal;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end">
        <Button
          variant="outline"
          size="sm"
          icon={TbInfoCircle}
          onClick={() => setPricingDetailOpen(true)}
          className="text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100"
        >
          ดูรายละเอียดราคาขายสด
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Col 1: ราคาและส่วนลด */}
        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ราคาและส่วนลด</h4>

          <Field label="ราคาขายหน้าร้าน">
            <NumField value={vehiclePrice} readOnly />
          </Field>
          <Field label="ราคาขายรถ">
            <NumField
              value={vehiclePrice}
              onChange={(val) => setField('vehiclePrice', val || 0)}
            />
          </Field>
          <Field label="ราคาขายจริงรวมอุปกรณ์">
            <NumField value={totalWithAccessories} readOnly />
          </Field>
          <Field label="ส่วนลดเงินสด">
            <NumField value={cashDiscount} readOnly />
          </Field>
        </div>

        {/* Col 2: ข้อมูลใบกำกับและพนักงานขาย */}
        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ข้อมูลใบกำกับและพนักงานขาย</h4>

          <Field label="เครดิต (วัน)">
            <NumField
              value={creditTerm}
              onChange={(val) => setField('creditTerm', val || 0)}
            />
          </Field>
          <Field label="วันครบกำหนดชำระ">
            <InputField value={formData.dueDate ?? ''} onChange={(e: any) => setField('dueDate', e.target?.value || e)} />
          </Field>
          <Field label="รหัสพนักงานขาย">
            <GlobalLookupField value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setModal('salesperson', true)} />
          </Field>
        </div>

        {/* Col 3: การปล่อยรถ */}
        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">การปล่อยรถ</h4>

          <Field label="เลขที่ใบปล่อยรถ">
            <InputField value={formData.releaseDocumentNo ?? ''} onChange={(e: any) => setField('releaseDocumentNo', e.target?.value || e)} />
          </Field>
          <Field label="วันที่ปล่อยรถ">
            <InputField value={formData.releaseDate ?? ''} onChange={(e: any) => setField('releaseDate', e.target?.value || e)} />
          </Field>
        </div>
      </div>
    </div>
  );
};
