import { useMemo } from 'react';
import DatePicker from '@/components/forms/DatePicker';
import { FormField as Field, Button } from '@/components';
import { LookupField } from '../../../../../stock/components';
import { InputField, SelectField } from '@/components/forms';
import { useVatConfig } from '@/regionAPI/vat';
import { useCtmPrefix, type CtmPrefixRecord } from '@/regionAPI/ctm';
import type {
  ContractFormSet,
  ContractSetModal,
  CustomerLookupRow,
  SalesInstallmentContractFormData,
} from '../contractFormTypes';
import type { BranchItem } from '@/regionAPI/og/og_branch/types';

type CustomerTabProps = {
  formData: SalesInstallmentContractFormData;
  set: ContractFormSet;
  activeBranches: BranchItem[];
  setModal: ContractSetModal;
  onNewCustomerClick?: () => void;
  customerLookupData?: CustomerLookupRow[];
  bookingLookupData?: { booking_no?: string }[];
  creditLookupData?: { credit_approval_no?: string }[];
};

export const CustomerTab = ({
  formData,
  set,
  activeBranches,
  setModal,
  onNewCustomerClick,
  customerLookupData,
  bookingLookupData,
  creditLookupData,
}: CustomerTabProps) => {
  const hasCustomer = Boolean(formData.customer_id);
  const { data: vatConfigs } = useVatConfig();
  const { data: prefixes } = useCtmPrefix();
  const activeVatRates = useMemo(
    () =>
      (vatConfigs ?? [])
        .filter((v) => v.is_active)
        .map((v) => v.rate)
        .sort((a, b) => a - b),
    [vatConfigs],
  );
  const hasVatRateOptions = activeVatRates.length > 0;
  const vatRateOptions = useMemo(
    () =>
      activeVatRates.map((rate) => ({
        value: String(rate),
        label: `${rate}%`,
      })),
    [activeVatRates],
  );
  const currentVatRate = Number(formData.tax_rate ?? 7);
  const selectedVatRate = hasVatRateOptions
    ? activeVatRates.includes(currentVatRate)
      ? currentVatRate
      : activeVatRates[0]
    : undefined;

  const handleCustomerSelect = (row: CustomerLookupRow) => {
    set({
      customer_id: row.customerCode,
      prefix: row.prefix ?? '',
      first_name: row.firstName ?? '',
      last_name: row.lastName ?? '',
    });
  };

  const prefixName = useMemo(() => {
    const raw = String(formData.prefix ?? '').trim();
    if (!raw) return '';
    const found = (prefixes ?? []).find(
      (p: CtmPrefixRecord) =>
        p.code === raw || p.name === raw || String(p.id) === raw,
    );
    return found?.name ?? raw;
  }, [formData.prefix, prefixes]);

  const customerFullName = hasCustomer
    ? [prefixName, formData.first_name, formData.last_name]
        .map((p) => String(p ?? '').trim())
        .filter(Boolean)
        .join(' ')
    : '';

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_1fr_260px] gap-6 pb-6 border-b border-gray-200">
      <div className="space-y-4 min-w-0 xl:border-r xl:pr-6 xl:border-gray-100">
        <Field label="ทำสัญญาขายที่สาขา" required>
          <LookupField
            value={
              activeBranches.find(
                (b: { id: number }) => b.id === formData.branch_id,
              )?.branch_name ?? ''
            }
            placeholder="เลือกสาขา"
            onClick={() => setModal('branch', true)}
          />
        </Field>
        <Field label="เลขที่ใบจอง">
          <LookupField
            value={formData.booking_no ?? ''}
            onChange={(val: string | number) => set({ booking_no: String(val) })}
            placeholder="พิมพ์ค้นหาเลขที่ใบจอง..."
            options={(bookingLookupData || []).map((b) => ({ value: b.booking_no ?? '', label: b.booking_no ?? '' }))}
            onClick={() => setModal('booking', true)}
          />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field label="เลขที่สัญญา">
            <InputField
              hideLabel
              type="text"
              value={formData.contract_no ?? ''}
              disabled
              placeholder="เลขที่สัญญา"
            />
          </Field>
          <Field label="เลขที่ใบอนุมัติ">
            <LookupField
              value={formData.credit_approval_no ?? ''}
              onChange={(val: string | number) => set({ credit_approval_no: String(val) })}
              placeholder="พิมพ์ค้นหาใบอนุมัติสินเชื่อ..."
              options={(creditLookupData || []).map((c) => ({ value: c.credit_approval_no ?? '', label: c.credit_approval_no ?? '' }))}
              onClick={() => setModal('creditApproval', true)}
            />
          </Field>
        </div>
      </div>

      <div className="space-y-4 min-w-0 xl:border-r xl:pr-6 xl:border-gray-100 pt-4 xl:pt-0 border-t xl:border-t-0 border-gray-100">
        <Field label="วันที่ทำสัญญา" required>
          <DatePicker
            value={formData.contract_date ?? ''}
            onChange={(val) => set({ contract_date: val })}
          />
        </Field>

        <div className="w-full">
          <div className="flex flex-col sm:flex-row gap-2 items-stretch w-full">
            <div className="flex-1 min-w-0">
              <Field label="รหัสลูกค้า">
                <LookupField
                  value={formData.customer_id ?? ''}
                  onChange={(val: string | number) => {
                    const found = (customerLookupData ?? []).find((c) => c.customerCode === val);
                    if (found) handleCustomerSelect(found);
                    else set({ customer_id: String(val) });
                  }}
                  placeholder="พิมพ์ค้นหาลูกค้า..."
                  options={(customerLookupData ?? []).map((c) => ({
                    value: c.customerCode,
                    label: `${c.customerCode} - ${c.customerName}`,
                  }))}
                  onClick={() => setModal('customer', true)}
                />
              </Field>
            </div>
            <Button
              variant="primary"
              size="sm"
              className="sm:self-end h-[42px] px-4 sm:px-6 whitespace-nowrap shrink-0 w-full sm:w-auto"
              onClick={onNewCustomerClick || (() => {})}
            >
              บันทึกลูกค้าใหม่
            </Button>
          </div>
        </div>

        <div className="w-full">
          <Field label="ชื่อ-นามสกุล">
            <div className="flex flex-col sm:flex-row gap-2 items-stretch w-full mt-1">
              <div className="flex-1 min-w-0">
                <InputField
                  hideLabel
                  type="text"
                  value={customerFullName}
                  disabled
                  placeholder={hasCustomer ? '' : 'เลือกรหัสลูกค้าก่อน'}
                  className="w-full h-full"
                />
              </div>
              <Button
                variant="primary"
                size="sm"
                className="h-[42px] px-4 sm:px-6 whitespace-nowrap shrink-0 w-full sm:w-auto"
                onClick={() => setModal('customerDetail', true)}
              >
                รายละเอียดลูกค้า
              </Button>
            </div>
          </Field>
        </div>

        <Field label="เลขตัวถัง">
          <LookupField
            value={formData.chassisNo ?? formData.chassis_no ?? ''}
            placeholder="เลือกเลขตัวถัง"
            onClick={() => setModal('chassis', true)}
          />
        </Field>

        <div className="flex flex-col sm:flex-row sm:items-end gap-2 sm:gap-3">
          <div className="flex-1 min-w-0">
            <Field label="ทะเบียน">
              <InputField
                hideLabel
                type="text"
                value={formData.license_plate ?? ''}
                disabled
                placeholder="ดึงจากเลขตัวถัง"
              />
            </Field>
          </div>
          <Button
            variant="primary"
            size="sm"
            className="h-[42px] px-4 sm:px-6 whitespace-nowrap shrink-0 w-full sm:w-auto"
            onClick={() => setModal('chassisDetail', true)}
          >
            รายละเอียดตัวถัง
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field label="อัตราภาษี (%)">
            {hasVatRateOptions ? (
              <SelectField
                hideLabel
                value={String(selectedVatRate)}
                onChange={(e) => set({ tax_rate: Number(e.target.value) })}
                options={vatRateOptions}
              />
            ) : (
              <InputField hideLabel disabled value="" placeholder="ไม่มีข้อมูล" />
            )}
          </Field>
          <Field label="รหัสคลังสินค้า">
            <InputField
              hideLabel
              value={formData.warehouse_code ?? ''}
              onChange={(e) => set({ warehouse_code: e.target.value })}
            />
          </Field>
        </div>
      </div>

      <div className="space-y-4 min-w-0 pt-4 xl:pt-0 border-t xl:border-t-0 border-gray-100">
        <Field label="รูปแบบการป้อนจำนวนเงิน">
          <div className="flex flex-col gap-3">
            {(['inclusive', 'exclusive'] as const).map((v) => (
              <label
                key={v}
                className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer font-medium"
              >
                <input
                  type="radio"
                  name="vatType"
                  value={v}
                  checked={formData.vatType === v}
                  onChange={() => set({ vatType: v })}
                  className="accent-gray-800"
                />
                {v === 'inclusive' ? 'รวม VAT' : 'แยก VAT'}
              </label>
            ))}
          </div>
        </Field>
        <Field label="ที่อยู่พิมพ์เอกสาร">
          <LookupField
            value={formData.printAddressLabel || formData.printAddress || ''}
            placeholder="เลือกประเภทที่อยู่พิมพ์"
            onClick={() => setModal('printAddress', true)}
          />
        </Field>
        <Field label="วิธีชำระเงิน">
          <LookupField
            value={formData.payment_method ?? ''}
            placeholder="เลือกวิธีชำระเงิน"
            onClick={() => set({ payment_method: formData.payment_method || '' })}
          />
        </Field>
      </div>
    </div>
  );
};
