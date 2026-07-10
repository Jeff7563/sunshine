/**
 * แท็บ "เงื่อนไขการขายผ่อน" — composer รวม 2 บล็อก:
 * - LeasePricingSection: ราคา/ดาวน์/งวด/สรุปค่างวด
 * - StaffRatesSection: วันดิวงวด, lookup พนักงาน/โซน, ค่าคอม, อัตราดอกเบี้ย
 */
import { LeasePricingSection } from './conditions/LeasePricingSection';
import { StaffRatesSection } from './conditions/StaffRatesSection';
import type {
  CodeNameRow,
  ContractFormSet,
  SalesInstallmentContractFormData,
} from '../contractFormTypes';

type ConditionsTabProps = {
  formData: SalesInstallmentContractFormData;
  set: ContractFormSet;
  grandTotal: number;
  accessoryTotal: number;
  collectionZoneLookupData?: CodeNameRow[];
  collectorLookupData?: CodeNameRow[];
  inspectorLookupData?: CodeNameRow[];
  salespersonLookupData?: CodeNameRow[];
  salesActivityLookupData?: CodeNameRow[];
};

export const ConditionsTab = ({
  formData,
  set,
  grandTotal,
  accessoryTotal,
  collectionZoneLookupData,
  collectorLookupData,
  inspectorLookupData,
  salespersonLookupData,
  salesActivityLookupData,
}: ConditionsTabProps) => (
  <div className="pb-6 mb-6 border-b border-gray-200 space-y-6">
    <LeasePricingSection
      formData={formData}
      set={set}
      grandTotal={grandTotal}
      accessoryTotal={accessoryTotal}
    />
    <StaffRatesSection
      formData={formData}
      set={set}
      collectionZoneLookupData={collectionZoneLookupData}
      collectorLookupData={collectorLookupData}
      inspectorLookupData={inspectorLookupData}
      salespersonLookupData={salespersonLookupData}
      salesActivityLookupData={salesActivityLookupData}
    />
  </div>
);
