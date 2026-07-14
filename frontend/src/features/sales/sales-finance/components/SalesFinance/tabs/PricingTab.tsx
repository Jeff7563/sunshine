import { FormField as Field } from '@/components';
import { InputField } from '@/components/forms';
import { LookupField } from '../../../../../stock/components';
import Button from '@/components/forms/Button';
import { TbInfoCircle } from 'react-icons/tb';
import { NumField } from '../../../../components';
import { useMemo } from 'react';
import { useFinanceCompanySetup } from '@/regionAPI/og/og_setup_finance_company/queries';

export const PricingTab = ({
  formData, setField, setModalOpen, salespersonLookupData,
}: any) => {
  const { data: financeCompanies = [] } = useFinanceCompanySetup();
  const financeCompanyOptions = useMemo(
    () => financeCompanies.map((f) => ({ code: f.company_code, name: f.company_name || f.company_code })),
    [financeCompanies],
  );

  return (
    <div className="pb-6 mb-6 border-b border-gray-200 space-y-4">
      <div className="flex items-center justify-end">
        <Button
          variant="outline"
          size="sm"
          icon={TbInfoCircle}
          onClick={() => setModalOpen('pricingDetailModalOpen', true)}
          className="text-blue-700 bg-blue-50 border-blue-200 hover:bg-blue-100"
        >
          ดูรายละเอียดราคา
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

        <Field label="รหัสบริษัทไฟแนนซ์">
          <LookupField
            label=""
            value={(formData as any).financeCompanyCode ?? ''}
            onChange={(val: string | number) => setField('financeCompanyCode', String(val))}
            placeholder="พิมพ์ค้นหาบริษัทไฟแนนซ์..."
            options={financeCompanyOptions.map((o) => ({ value: o.code, label: o.name }))}
            onClick={() => {}}
          />
        </Field>
        <Field label="ค่าคอมไฟแนนซ์">
          <NumField value={formData.financeCommission ?? 0} onChange={(val) => setField('financeCommission', val || 0)} />
        </Field>
        <Field label="รหัสพนักงานขาย">
          <LookupField
            label=""
            value={formData.salespersonId ?? ''}
            onChange={(val: string | number) => setField('salespersonId', String(val))}
            placeholder="พิมพ์ค้นหาพนักงานขาย..."
            options={(salespersonLookupData || []).map((s: any) => ({ value: s.salespersonId ?? '', label: s.salespersonId ?? '' }))}
            onClick={() => setModalOpen('salespersonModalOpen', true)}
          />
        </Field>
        <Field label="ค่าคอมพนักงานขาย">
          <NumField value={formData.salesCommission ?? 0} onChange={(val) => setField('salesCommission', val || 0)} />
        </Field>

        <Field label="ราคาขายจริงรวมอุปกรณ์">
          <NumField value={formData.netVehiclePrice ?? 0} onChange={(val) => setField('netVehiclePrice', val || 0)} />
        </Field>
        <Field label="เงินดาวน์">
          <NumField value={formData.downPayment ?? 0} onChange={(val) => setField('downPayment', val || 0)} />
        </Field>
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
