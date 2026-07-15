import { LookupModal } from '../../../../stock/components';
import { CustomerDetailModal, GuarantorAddressModal, VehicleDetailModal } from '@/components';
import { LEASE_TERM_OPTIONS } from '@/regionAPI/sl/sl_sales_installment/constants/contractOptions';
import { useCtmAddressType } from '@/regionAPI/ctm/ctm_address_type';
import { useCtmCustomers, useCtmPrefix, type CtmPrefixRecord } from '@/regionAPI/ctm';
import { usePrFreebie } from '@/regionAPI/pr/pr_freebie';
import { usePdProductType } from '@/regionAPI/pd/pd_product_type/queries';
import { usePdProductStatus } from '@/regionAPI/pd/pd_product_status/queries';
import { useFinanceCompanySetup } from '@/regionAPI/og/og_setup_finance_company/queries';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/queries';
import { findDefaultIdCardAddressType, loadVehicleGiftSets } from '@/regionAPI/sl/sl_sales_shared/utils/accessoryHelpers';
import { useMemo } from 'react';
import type { SalesInstallmentGuarantor } from '@/regionAPI/sl/sl_sales_installment/type';

const resolvePrefixName = (
  raw: string,
  prefixes: CtmPrefixRecord[],
): string => {
  const value = raw.trim();
  if (!value) return '';
  const found = prefixes.find(
    (p) => p.code === value || p.name === value || String(p.id) === value,
  );
  return found?.name ?? value;
};

export const InstallmentLookupModals = ({
  modals, setModal, set, formData,
  customerLookupData, bookingLookupData, quotationLookupData, creditLookupData,
  salespersonLookupData, financeStaffLookupData, activeBranches,
  addAccessoryFromCatalog, applyFreebieSet, accessoryModalContext,
  guarantors = [], selectedG = null,
}: any) => {
  const { data: addressTypes } = useCtmAddressType();
  const { data: customers } = useCtmCustomers();
  const { data: prefixes } = useCtmPrefix();
  const { data: freebies } = usePrFreebie();
  const { data: productTypes = [] } = usePdProductType();
  const { data: vehicleStatuses = [] } = usePdProductStatus();
  const { data: financeCompanies = [] } = useFinanceCompanySetup();

  const productTypeOptions = useMemo(
    () => productTypes.filter((p) => p.is_active !== false).map((p) => ({ code: p.pd_product_type_code, name: p.pd_product_type_name })),
    [productTypes],
  );

  const vehicleStatusOptions = useMemo(
    () => vehicleStatuses.filter((v) => v.is_active !== false).map((v) => ({ code: v.code ?? v.name, name: v.name })),
    [vehicleStatuses],
  );

  const financeCompanyOptions = useMemo(
    () => financeCompanies.map((f) => ({ code: f.company_code, name: f.company_name || f.company_code })),
    [financeCompanies],
  );

  const { vehicles: vehiclesData } = useVehicleMaster();
  const chassisOptions = useMemo(
    () => (vehiclesData ?? []).map((v) => ({
      chassisNo: v.chassis_no,
      brand: v.brand_name,
      model: v.model_name,
      engine_no: v.engine_no,
      license_plate: v.license_plate,
    })),
    [vehiclesData],
  );

  const customerDetailData = {
    customerId: formData.customer_id,
    customerCode: formData.customer_id,
    prefix: formData.prefix,
    firstName: formData.first_name,
    lastName: formData.last_name,
    phone: formData.phone,
    address: formData.address,
    idCardNo: formData.id_card_no,
  };

  const selectedGuarantor: SalesInstallmentGuarantor | undefined =
    selectedG !== null
      ? (guarantors as SalesInstallmentGuarantor[]).find((g) => g.id === selectedG)
      : undefined;

  const vehicleDetailData = {
    chassisNo: formData.chassisNo || formData.chassis_no,
    licensePlate: formData.license_plate,
    brand: formData.brand,
    model: formData.model,
    style: formData.variant,
    size: formData.size,
    branch_id: formData.branch_id,
    engineNo: formData.engine_no,
  };

  const giftSets = loadVehicleGiftSets().map((s) => ({
    id: s.id,
    brand_name: s.brand_name,
    model_name: s.model_name,
    freebie_names: s.freebie_names || `${s.freebie_ids?.length ?? 0} รายการ`,
    freebie_ids: s.freebie_ids,
  }));

  const catalogData = freebies.filter((f) => f.is_active !== false).map((f) => ({
    id: f.pr_freebie_id,
    freebie_code: f.freebie_code,
    freebie_name: f.freebie_name,
    amount: f.amount,
  }));

  return (
    <>
      <LookupModal
        open={modals.chassis} title="เลือกเลขตัวถัง"
        columns={[{ key: 'chassisNo', label: 'เลขตัวถัง' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model', label: 'รุ่น' }]}
        data={chassisOptions}
        onClose={() => setModal('chassis', false)}
        onSelect={(row) => {
          set({
            chassisNo: String(row.chassisNo ?? row.chassis_no ?? ''),
            chassis_no: String(row.chassisNo ?? row.chassis_no ?? ''),
            brand: row.brand ? String(row.brand) : formData.brand,
            model: row.model ? String(row.model) : formData.model,
            engine_no: row.engine_no ? String(row.engine_no) : formData.engine_no,
            license_plate: row.license_plate ? String(row.license_plate) : formData.license_plate,
          });
          setModal('chassis', false);
        }}
      />
      <LookupModal
        open={modals.branch} title="เลือกสาขา"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]}
        data={activeBranches.map((b: any) => ({
          branch_id: b.id ?? b.branch_id,
          branch_code: b.branch_code ?? `BR-${b.id ?? b.branch_id}`,
          branch_name: b.branch_name,
        }))}
        onClose={() => setModal('branch', false)}
        onSelect={(row) => { set({ branch_id: Number(row.branch_id ?? 0) }); setModal('branch', false); }}
      />
      <LookupModal
        open={modals.customer} title="เลือกลูกค้า"
        columns={[{ key: 'customer_id', label: 'รหัสลูกค้า' }, { key: 'full_name', label: 'ชื่อ-นามสกุล' }, { key: 'phone', label: 'โทรศัพท์' }]}
        data={customerLookupData.length > 0 ? customerLookupData : customers.map((c: any) => {
          const prefixRaw = String(c.namePrefix || c.name_prefix || c.prefix_name || '');
          const prefix = resolvePrefixName(prefixRaw, prefixes);
          const firstName = c.first_name || c.firstName || '';
          const lastName = c.last_name || c.lastName || '';
          return {
            customer_id: c.customer_code ?? c.customerCode ?? '',
            full_name: c.fullName || [prefix, firstName, lastName].filter(Boolean).join(' ').trim(),
            phone: c.mobile_phone || c.mobilePhone || c.phone || '',
            prefix: prefixRaw,
            first_name: firstName,
            last_name: lastName,
            id_card_no: c.id_card_no || c.idCardNo || '',
          };
        })}
        onClose={() => setModal('customer', false)}
        onSelect={(row) => {
          const defaultType = findDefaultIdCardAddressType(addressTypes);
          set({
            customer_id: String(row.customer_id ?? row.customer_code ?? ''),
            prefix: row.prefix ?? formData.prefix,
            first_name: row.first_name ?? formData.first_name,
            last_name: row.last_name ?? formData.last_name,
            phone: row.phone ?? formData.phone,
            id_card_no: row.id_card_no ?? formData.id_card_no,
            printAddress: formData.printAddress || (defaultType ? String(defaultType.code) : ''),
            printAddressLabel: formData.printAddressLabel || (defaultType ? defaultType.name : ''),
          });
          setModal('customer', false);
        }}
      />
      <LookupModal
        open={modals.booking} title="เลือกเลขที่ใบจอง"
        columns={[{ key: 'booking_no', label: 'เลขที่ใบจอง' }]}
        data={bookingLookupData}
        onClose={() => setModal('booking', false)}
        onSelect={(row) => { set({ booking_no: String(row.booking_no ?? '') }); setModal('booking', false); }}
      />
      <LookupModal
        open={modals.quotation} title="เลือกใบเสนอราคา"
        columns={[{ key: 'quotation_no', label: 'เลขที่ใบเสนอราคา' }]}
        data={quotationLookupData}
        onClose={() => setModal('quotation', false)}
        onSelect={(row) => { set({ quotation_no: String(row.quotation_no ?? '') }); setModal('quotation', false); }}
      />
      <LookupModal
        open={modals.creditApproval} title="เลือกใบอนุมัติสินเชื่อ"
        columns={[{ key: 'credit_approval_no', label: 'เลขที่ใบอนุมัติสินเชื่อ' }]}
        data={creditLookupData}
        onClose={() => setModal('creditApproval', false)}
        onSelect={(row) => { set({ credit_approval_no: String(row.credit_approval_no ?? '') }); setModal('creditApproval', false); }}
      />
      <LookupModal
        open={modals.prefix} title="เลือกคำนำหน้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'คำนำหน้า' }]}
        data={prefixes.map((p: CtmPrefixRecord) => ({ code: p.code, name: p.name }))}
        onClose={() => setModal('prefix', false)}
        onSelect={(row) => { set({ prefix: String(row.code ?? row.name ?? '') }); setModal('prefix', false); }}
      />
      <LookupModal
        open={modals.printAddress} title="เลือกประเภทที่อยู่พิมพ์"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ประเภทที่อยู่' }]}
        data={addressTypes.map((t) => ({ id: t.id, code: t.code, name: t.name }))}
        onClose={() => setModal('printAddress', false)}
        onSelect={(row) => {
          set({ printAddress: String(row.code ?? ''), printAddressLabel: String(row.name ?? '') });
          setModal('printAddress', false);
        }}
      />
      <LookupModal
        open={modals.salesperson} title="เลือกพนักงานขาย"
        columns={[{ key: 'salesperson_code', label: 'รหัสพนักงานขาย' }]}
        data={salespersonLookupData}
        onClose={() => setModal('salesperson', false)}
        onSelect={(row) => { set({ salesperson_code: String(row.salesperson_code ?? '') }); setModal('salesperson', false); }}
      />
      <LookupModal
        open={modals.financeStaff} title="เลือกพนักงานการเงิน"
        columns={[{ key: 'finance_staff_code', label: 'รหัสพนักงานการเงิน' }]}
        data={financeStaffLookupData}
        onClose={() => setModal('financeStaff', false)}
        onSelect={(row) => { set({ finance_staff_code: String(row.finance_staff_code ?? '') }); setModal('financeStaff', false); }}
      />
      <LookupModal
        open={modals.financeCompany} title="เลือกบริษัทไฟแนนซ์"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อบริษัท' }]}
        data={financeCompanyOptions}
        onClose={() => setModal('financeCompany', false)}
        onSelect={(row) => { set({ finance_company: String(row.code) }); setModal('financeCompany', false); }}
      />
      <LookupModal
        open={modals.leaseTerm} title="เลือกจำนวนงวด"
        columns={[{ key: 'code', label: 'จำนวนงวด' }, { key: 'name', label: 'รายละเอียด' }]}
        data={LEASE_TERM_OPTIONS}
        onClose={() => setModal('leaseTerm', false)}
        onSelect={(row) => { set({ lease_term_months: Number(row.code) }); setModal('leaseTerm', false); }}
      />
      <LookupModal
        open={modals.productType} title="เลือกประเภทสินค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={productTypeOptions}
        onClose={() => setModal('productType', false)}
        onSelect={(row) => { set({ product_type: String(row.code) }); setModal('productType', false); }}
      />
      <LookupModal
        open={modals.vehicleStatus} title="เลือกสถานะรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={vehicleStatusOptions}
        onClose={() => setModal('vehicleStatus', false)}
        onSelect={(row) => { set({ vehicle_status: String(row.code) }); setModal('vehicleStatus', false); }}
      />
      <LookupModal
        open={modals.accessory}
        title={accessoryModalContext?.isGift ? 'เลือกของแถม' : 'เลือกอุปกรณ์'}
        columns={[{ key: 'freebie_code', label: 'รหัส' }, { key: 'freebie_name', label: 'ชื่อ' }, { key: 'amount', label: 'ราคา' }]}
        data={catalogData}
        onClose={() => setModal('accessory', false)}
        onSelect={(row) => {
          const found = freebies.find((f) => f.pr_freebie_id === row.id || f.freebie_code === row.freebie_code);
          if (found) addAccessoryFromCatalog(found);
        }}
      />
      <LookupModal
        open={modals.freebie_set}
        title="เลือก Set ของแถม (รถ+ของแถม)"
        columns={[{ key: 'brand_name', label: 'ยี่ห้อ' }, { key: 'model_name', label: 'รุ่น' }, { key: 'freebie_names', label: 'ของแถมใน Set' }]}
        data={giftSets}
        onClose={() => setModal('freebie_set', false)}
        onSelect={(row) => applyFreebieSet(row.freebie_ids ?? [])}
      />

      <CustomerDetailModal
        isOpen={modals.customerDetail}
        onClose={() => setModal('customerDetail', false)}
        formData={customerDetailData}
      />
      <VehicleDetailModal
        isOpen={modals.chassisDetail}
        onClose={() => setModal('chassisDetail', false)}
        formData={vehicleDetailData}
      />
      <GuarantorAddressModal
        isOpen={Boolean(modals.guarantorAddress)}
        onClose={() => setModal('guarantorAddress', false)}
        customerCode={selectedGuarantor?.code ?? ''}
        fallbackName={selectedGuarantor?.name ?? ''}
      />
    </>
  );
};
