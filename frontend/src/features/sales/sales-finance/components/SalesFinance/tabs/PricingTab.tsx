import { FormField as Field, InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';
import { Button } from '@/components';
import { NumField } from '../../../../components';
import { FaList } from 'react-icons/fa6';

export const PricingTab = ({
  formData, setField, setModalOpen
}: any) => {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      {/* Col 1: ราคาและส่วนลด */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ราคาและส่วนลด</h4>

        <Field label="ราคาขายมาตรฐาน">
          <NumField value={formData.standardPrice ?? 0} onChange={(val) => setField('standardPrice', val || 0)} />
        </Field>
        <Field label="ส่วนลดเงินสด">
          <NumField value={formData.cashDiscount ?? 0} onChange={(val) => setField('cashDiscount', val || 0)} />
        </Field>
        <Field label="ราคาอุปกรณ์">
          <NumField value={formData.accessoryPrice ?? 0} onChange={(val) => setField('accessoryPrice', val || 0)} />
        </Field>
        <Field label="เลขที่ใบกำกับ">
          <InputField hideLabel value={formData.invoiceNumber ?? ''} onChange={(e) => setField('invoiceNumber', e.target.value)} />
        </Field>
      </div>

      {/* Col 2: ไฟแนนซ์และค่าคอม */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ไฟแนนซ์และค่าคอม</h4>

        <Field label="รหัสบริษัทไฟแนนซ์">
          <LookupField label="" value={(formData as any).financeCompanyCode ?? ''} placeholder="เลือกบริษัทไฟแนนซ์" onClick={() => { }} />
        </Field>
        <Field label="ค่าคอมไฟแนนซ์">
          <NumField value={formData.financeCommission ?? 0} onChange={(val) => setField('financeCommission', val || 0)} />
        </Field>
        <Field label="รหัสพนักงานขาย">
          <LookupField label="" value={formData.salespersonId ?? ''} placeholder="เลือกพนักงานขาย" onClick={() => setModalOpen('salespersonModalOpen', true)} />
        </Field>
        <Field label="ค่าคอมพนักงานขาย">
          <NumField value={formData.salesCommission ?? 0} onChange={(val) => setField('salesCommission', val || 0)} />
        </Field>
      </div>

      {/* Col 3: ยอดจัดและประกัน */}
      <div className="xl:col-span-4 space-y-2.5 p-4 bg-white rounded-xl border border-gray-100">
        <h4 className="text-sm font-bold text-gray-700 border-b pb-2">ยอดจัดและประกัน</h4>

        <Field label="ราคาขายจริงรวมอุปกรณ์">
          <NumField value={formData.netVehiclePrice ?? 0} onChange={(val) => setField('netVehiclePrice', val || 0)} />
        </Field>
        <Field label="เงินดาวน์">
          <NumField value={formData.downPayment ?? 0} onChange={(val) => setField('downPayment', val || 0)} />
        </Field>
        <div className="pt-1">
          <Button
            variant="outline"
            className="w-full gap-2 text-primary-600 border-primary-200 hover:bg-primary-50 bg-white"
            onClick={() => setModalOpen('pricingDetailModalOpen', true)}
          >
            <FaList /> ดูรายละเอียดราคา
          </Button>
        </div>

        <h4 className="text-sm font-bold text-gray-700 border-b pb-2 pt-2">พ.ร.บ และ ประกัน</h4>

        <Field label="เลขที่กรมธรรม์ พ.ร.บ.">
          <InputField hideLabel value={formData.pratimaPolicyNo ?? ''} onChange={(e) => setField('pratimaPolicyNo', e.target.value)} />
        </Field>
        <Field label="เลขที่กรมธรรม์ ประกัน">
          <InputField hideLabel value={formData.insurancePolicyNo ?? ''} onChange={(e) => setField('insurancePolicyNo', e.target.value)} />
        </Field>
      </div>
    </div>
  );
};
