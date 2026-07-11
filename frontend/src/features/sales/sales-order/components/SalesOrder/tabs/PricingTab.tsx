import { FormField as Field } from '@/components';

import { InputField } from '@/components/forms';
import DatePicker from '@/components/forms/DatePicker';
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
    <div className="pb-6 mb-6 border-b border-gray-200 space-y-4">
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



      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
        <Field label="เครดิต (วัน)">
          <NumField
            value={creditTerm}
            onChange={(val) => setField('creditTerm', val || 0)}
          />
        </Field>
        <Field label="วันครบกำหนดชำระ">
          <DatePicker
            value={formData.dueDate ?? ''}
            onChange={(val) => setField('dueDate', val)}
          />
        </Field>
        <Field label="รหัสพนักงานขาย">
          <GlobalLookupField value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setModal('salesperson', true)} />
        </Field>
        <Field label="เลขที่ใบปล่อยรถ">
          <InputField value={formData.releaseDocumentNo ?? ''} onChange={(e: any) => setField('releaseDocumentNo', e.target?.value || e)} />
        </Field>
        <Field label="วันที่ปล่อยรถ">
          <DatePicker
            value={formData.releaseDate ?? ''}
            onChange={(val) => setField('releaseDate', val)}
          />
        </Field>
      </div>

    </div>

  );

};


