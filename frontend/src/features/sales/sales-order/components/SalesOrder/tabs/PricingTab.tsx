import { FormField as Field } from '@/components';
import { InputField } from '@/components/forms';
import GlobalLookupField from '@/components/forms/LookupField';
import Button from '@/components/forms/Button';
import { TbInfoCircle } from 'react-icons/tb';

export const PricingTab = ({
  formData, setField, activeBranches: _activeBranches, setModal, hasCustomer: _hasCustomer,
  setCustomerDetailOpen: _setCustomerDetailOpen, setChassisDetailOpen: _setChassisDetailOpen, navigate: _navigate,
  accessories: _accessories, newAcc: _newAcc, setNewAcc: _setNewAcc, addAccessory: _addAccessory, removeAccessory: _removeAccessory, accessoryTotal, giftTotal: _giftTotal, giftVat: _giftVat, nonGiftTotal: _nonGiftTotal, paidOnBehalf: _paidOnBehalf, totalWithGift: _totalWithGift,
  setPricingDetailOpen, paymentItems: _paymentItems, setCashPaymentRowIdx: _setCashPaymentRowIdx, setCashPaymentOpen: _setCashPaymentOpen,
}: any) => {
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
            <InputField type="text" min={0} disabled value={formData.vehiclePrice ?? 0} />
          </Field>
          <Field label="ราคาขายรถ">
            <InputField type="text" min={0} value={formData.vehiclePrice ?? 0} onChange={(val: any) => setField('vehiclePrice', Number(String(val).replace(/[^0-9.]/g, '')) || 0)} />
          </Field>
          <Field label="ราคาขายจริงรวมอุปกรณ์">
            <InputField type="text" min={0} disabled value={(formData.vehiclePrice ?? 0) + accessoryTotal} />
          </Field>
          <Field label="ส่วนลดเงินสด">
            <InputField type="text" min={0} disabled value={formData.cashDiscount ?? 0} />
          </Field>
        </div>

        {/* Col 2: ข้อมูลใบกำกับและพนักงานขาย */}
        <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
          <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ข้อมูลใบกำกับและพนักงานขาย</h4>

          <Field label="เครดิต (วัน)">
            <InputField type="text" min={0} value={formData.creditTerm ?? 0} onChange={(e: any) => setField('creditTerm', Number(String(e.target?.value || e).replace(/[^0-9.]/g, '')) || 0)} />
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
