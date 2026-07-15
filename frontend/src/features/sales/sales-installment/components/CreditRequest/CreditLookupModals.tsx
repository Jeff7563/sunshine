import { LookupModal } from '../../../../stock/components';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';
import { useCtmCustomers } from '@/regionAPI/ctm/ctm_customers/queries';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/queries';
import { usePdProductGrade } from '@/regionAPI/pd/pd_product_grade/queries';
import { usePdProductSubmodel } from '@/regionAPI/pd/pd_product_submodel/queries';
import { useEffect, useMemo, useState } from 'react';
import { salesBookingAPI } from '@/regionAPI/sl/sl_sales_booking';
import { Alert } from '@/utils/alerts/sweetalert';
import { useCtmPrefix } from '@/regionAPI/ctm';
import { useCtmMaritalStatus } from '@/regionAPI/ctm/ctm_marital_status/queries';
import { useCtmResidentialType } from '@/regionAPI/ctm/ctm_residential_type/queries';
import { useCtmOccupationGroup } from '@/regionAPI/ctm/ctm_occupation_group/queries';
import { useCtmIncomeRange } from '@/regionAPI/ctm/ctm_income_range/queries';
import { useFinanceCompanySetup } from '@/regionAPI/og/og_setup_finance_company/queries';
import type { CtmPrefixRecord } from '@/regionAPI/ctm/ctm_prefix/types';
import type { CtmCustomerRecord } from '@/regionAPI/ctm/ctm_customers/types';
import type { MasterVehicle } from '@/regionAPI/st/st_stock_shared/types';
import type { PdProductGradeRecord } from '@/regionAPI/pd/pd_product_grade/types';

// ไม่มี master table สำหรับ "ความสัมพันธ์" ฝั่ง backend ใช้ enum คงที่ไปก่อน
const RELATION_OPTIONS = [{ code: 'parent', name: 'บิดา/มารดา' }, { code: 'sibling', name: 'พี่/น้อง' }, { code: 'relative', name: 'ญาติ' }, { code: 'friend', name: 'เพื่อน' }, { code: 'colleague', name: 'เพื่อนร่วมงาน' }, { code: 'other', name: 'อื่นๆ' }];

export const CreditLookupModals = ({
  modals, setModalOpen, setField, formData,
  showCustomerLookup, setShowCustomerLookup,
  PRODUCT_TYPE_OPTIONS, BRAND_OPTIONS, MODEL_OPTIONS,
  VARIANT_OPTIONS, COLOR_OPTIONS, SIZE_OPTIONS, CUSTOMER_CAR_USAGE,
  activeTradeInIndex, setActiveTradeInIndex,
  PROMOTION_OPTIONS = [],
}: any) => {
  const { items: branches } = useSetupBranch();
  const { data: systemUsers, fetchUsers } = useSystemUsers();
  const { data: customersData, refetch: fetchCustomers } = useCtmCustomers();
  const customers: CtmCustomerRecord[] = customersData;
  const { data: prefixes } = useCtmPrefix();
  const { vehicles: vehiclesData } = useVehicleMaster();
  const vehicles: MasterVehicle[] = vehiclesData ?? [];
  const { data: gradesData = [] } = usePdProductGrade();
  const grades: PdProductGradeRecord[] = gradesData;
  const { data: submodels = [] } = usePdProductSubmodel();
  const { data: maritalStatuses = [] } = useCtmMaritalStatus();
  const { data: residentialTypes = [] } = useCtmResidentialType();
  const { data: occupationGroups = [] } = useCtmOccupationGroup();
  const { data: incomeRanges = [] } = useCtmIncomeRange();
  const { data: financeCompanies = [] } = useFinanceCompanySetup();

  const maritalStatusOptions = useMemo(
    () => maritalStatuses.filter((m) => m.is_active !== false).map((m) => ({ code: m.code, name: m.name })),
    [maritalStatuses],
  );

  const housingTypeOptions = useMemo(
    () => residentialTypes.filter((r) => r.is_active !== false).map((r) => ({ code: r.code, name: r.name })),
    [residentialTypes],
  );

  const occupationOptions = useMemo(
    () => occupationGroups.filter((o) => o.is_active !== false).map((o) => ({ code: o.code, name: o.name })),
    [occupationGroups],
  );

  const incomeTypeOptions = useMemo(
    () => incomeRanges.filter((i) => i.is_active !== false).map((i) => ({ code: i.code, name: i.name })),
    [incomeRanges],
  );

  const financeCompanyOptions = useMemo(
    () => financeCompanies.map((f) => ({ code: f.company_code, name: f.company_name || f.company_code })),
    [financeCompanies],
  );

  const resolvePrefixName = (raw: string) => {
    const value = String(raw ?? '').trim();
    if (!value) return '';
    const found = (prefixes ?? []).find(
      (p: CtmPrefixRecord) =>
        p.code === value || p.name === value || String(p.id) === value,
    );
    return found?.name ?? value;
  };

  const prefixOptions = useMemo(
    () =>
      (prefixes ?? []).map((p: CtmPrefixRecord) => ({
        code: p.code,
        name: p.name,
      })),
    [prefixes],
  );

  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    salesBookingAPI.list().then(setBookings).catch(() => {});
  }, []);

  const bookingOptions = useMemo(() => {
    return bookings
      .filter((b) => b.status === 'pending')
      .map((b) => ({
        code: b.booking_code,
        name: [resolvePrefixName(b.prefix || ''), b.first_name || '', b.last_name || '']
          .filter(Boolean)
          .join(' ')
          .trim(),
        amount: b.grand_total || b.total_price || 0,
        date: b.booking_date,
        raw: b,
      }));
  }, [bookings, prefixes]);

  const branchOptions = useMemo(
    () => branches.map((b) => ({ code: String(b.id), name: b.og_branch_name })),
    [branches],
  );

  const salespersonOptions = useMemo(
    () =>
      (systemUsers || []).map((u) => ({
        code: u.username,
        name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username || '-',
      })),
    [systemUsers],
  );

  const customerOptions = useMemo(
    () =>
      customers.map((c) => {
        const prefix = resolvePrefixName(c.namePrefix || '');
        const fullName =
          c.fullName ||
          [prefix, c.firstName || '', c.lastName || ''].filter(Boolean).join(' ').trim() ||
          c.customerCode ||
          '-';
        return {
          code: c.customerCode || String(c.id),
          name: fullName,
        };
      }),
    [customers, prefixes],
  );

  const chassisOptions = useMemo(
    () =>
      vehicles.map((v) => ({
        code: v.chassis_no,
        name: `${v.chassis_no} — ${v.brand_name || ''} ${v.model_name || ''}`.trim(),
        chassis_no: v.chassis_no,
        engine_no: v.engine_no,
        brand_name: v.brand_name,
        model_name: v.model_name,
        sub_model: v.sub_model,
        color_name: v.color_name,
        license_plate: v.license_plate,
        sale_price_vat: v.sale_price_vat,
      })),
    [vehicles],
  );

  const gradeOptions = useMemo(
    () => grades.filter((g) => g.is_active).map((g) => ({ code: g.name, name: g.name })),
    [grades],
  );

  const subModelOptions = useMemo(() => {
    const selectedModel = MODEL_OPTIONS?.find((m: any) => m.code === formData?.model || m.name === formData?.model);
    const modelId = selectedModel?.id;
    return submodels
      .filter((s) => !modelId || s.model_id === modelId)
      .filter((s) => s.is_active)
      .map((s) => ({ code: s.name, name: s.name, model_id: s.model_id }));
  }, [submodels, formData?.model, MODEL_OPTIONS]);

  useEffect(() => {
    fetchUsers();
    fetchCustomers();
  }, [fetchUsers, fetchCustomers]);

  const fillFromChassis = (row: any) => {
    setField('chassisNo', row.chassis_no || row.code || '');
    setField('engineNo', row.engine_no || '');
    setField('brand', row.brand_name || '');
    setField('model', row.model_name || '');
    setField('subModel', row.sub_model || '');
    setField('color', row.color_name || '');
    setField('licensePlate', row.license_plate || '');
    if (row.sale_price_vat) setField('financeAmount', String(row.sale_price_vat));
    setModalOpen('chassisNo', false);
  };

  return (
    <>
      <LookupModal open={modals.productType} title="เลือกประเภทสินค้า" columns={[{ key: 'code', label: 'รหัส', width: '120px' }, { key: 'name', label: 'ชื่อ', width: '280px' }]} data={PRODUCT_TYPE_OPTIONS} onClose={() => setModalOpen('productType', false)} onSelect={(row) => { setField('productType', String(row.code)); setModalOpen('productType', false); }} selectOnRowClick />
      <LookupModal open={modals.brand} title="เลือกยี่ห้อ" columns={[{ key: 'code', label: 'รหัส', width: '120px' }, { key: 'name', label: 'ชื่อ', width: '280px' }]} data={BRAND_OPTIONS} onClose={() => setModalOpen('brand', false)} onSelect={(row) => { setField('brand', String(row.name || row.code)); setModalOpen('brand', false); }} selectOnRowClick />
      <LookupModal open={modals.model} title="เลือกรุ่น" columns={[{ key: 'code', label: 'รหัส', width: '120px' }, { key: 'name', label: 'ชื่อ', width: '280px' }]} data={MODEL_OPTIONS} onClose={() => setModalOpen('model', false)} onSelect={(row) => { setField('model', String(row.name || row.code)); setModalOpen('model', false); }} selectOnRowClick />
      <LookupModal open={modals.subModel} title="เลือกรุ่นย่อย" columns={[{ key: 'code', label: 'รหัส', width: '140px' }, { key: 'name', label: 'ชื่อรุ่นย่อย', width: '320px' }]} data={subModelOptions.length ? subModelOptions : MODEL_OPTIONS} onClose={() => setModalOpen('subModel', false)} onSelect={(row) => { setField('subModel', String(row.name || row.code)); setModalOpen('subModel', false); }} selectOnRowClick />
      <LookupModal open={modals.variant} title="เลือกแบบ" columns={[{ key: 'code', label: 'รหัส', width: '120px' }, { key: 'name', label: 'ชื่อ', width: '280px' }]} data={VARIANT_OPTIONS} onClose={() => setModalOpen('variant', false)} onSelect={(row) => { setField('variant', String(row.code)); setModalOpen('variant', false); }} selectOnRowClick />
      <LookupModal open={modals.color} title="เลือกสี" columns={[{ key: 'code', label: 'รหัส', width: '120px' }, { key: 'name', label: 'ชื่อสี', width: '280px' }]} data={COLOR_OPTIONS} onClose={() => setModalOpen('color', false)} onSelect={(row) => { setField('color', String(row.name || row.code)); setModalOpen('color', false); }} selectOnRowClick />
      <LookupModal open={modals.size} title="เลือกขนาด" columns={[{ key: 'code', label: 'รหัส', width: '120px' }, { key: 'name', label: 'ขนาด', width: '280px' }]} data={SIZE_OPTIONS} onClose={() => setModalOpen('size', false)} onSelect={(row) => { setField('size', String(row.code)); setModalOpen('size', false); }} selectOnRowClick />
      <LookupModal open={modals.grade} title="เลือกเกรดรถ" columns={[{ key: 'code', label: 'รหัส', width: '120px' }, { key: 'name', label: 'เกรด', width: '280px' }]} data={gradeOptions} onClose={() => setModalOpen('grade', false)} onSelect={(row) => { setField('grade', String(row.name)); setModalOpen('grade', false); }} selectOnRowClick />
      <LookupModal open={modals.chassisNo} title="ค้นหาเลขตัวถัง" columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '180px' }, { key: 'brand_name', label: 'ยี่ห้อ', width: '120px' }, { key: 'model_name', label: 'รุ่น', width: '160px' }, { key: 'license_plate', label: 'ทะเบียน', width: '120px' }]} data={chassisOptions} onClose={() => setModalOpen('chassisNo', false)} onSelect={fillFromChassis} selectOnRowClick />
      <LookupModal open={modals.vehicleUser} title="เลือกผู้ใช้" columns={[{ key: 'code', label: 'รหัส', width: '120px' }, { key: 'name', label: 'ชื่อคนใช้', width: '280px' }]} data={CUSTOMER_CAR_USAGE} onClose={() => setModalOpen('vehicleUser', false)} onSelect={(row) => { setField('vehicleUser', String(row.name)); setModalOpen('vehicleUser', false); }} selectOnRowClick />
      <LookupModal open={modals.helpDownPaymentApprover} title="เลือกผู้มีสิทธิ์อนุมัติเงินช่วยดาวน์" columns={[{ key: 'code', label: 'รหัสพนักงาน', width: '140px' }, { key: 'name', label: 'ชื่อพนักงาน', width: '320px' }]} data={salespersonOptions} onClose={() => setModalOpen('helpDownPaymentApprover', false)} onSelect={(row) => { setField('helpDownPaymentApproverId', row.code); setField('helpDownPaymentApproverName', row.name); setModalOpen('helpDownPaymentApprover', false); }} selectOnRowClick />

      <LookupModal open={modals.prefix} title="เลือกคำนำหน้า" columns={[{ key: 'code', label: 'รหัส', width: '100px' }, { key: 'name', label: 'คำนำหน้า', width: '200px' }]} data={prefixOptions} onClose={() => setModalOpen('prefix', false)} onSelect={(row) => { setField('prefix', String(row.code ?? row.name ?? '')); setModalOpen('prefix', false); }} selectOnRowClick />
      <LookupModal open={modals.guarantorPrefix} title="เลือกคำนำหน้า (ผู้ค้ำ)" columns={[{ key: 'code', label: 'รหัส', width: '100px' }, { key: 'name', label: 'คำนำหน้า', width: '200px' }]} data={prefixOptions} onClose={() => setModalOpen('guarantorPrefix', false)} onSelect={(row) => { setField('guarantorPrefix', String(row.code ?? row.name ?? '')); setModalOpen('guarantorPrefix', false); }} selectOnRowClick />

      <LookupModal open={modals.financeCompany} title="เลือกบริษัทไฟแนนซ์" columns={[{ key: 'code', label: 'รหัส', width: '120px' }, { key: 'name', label: 'ชื่อบริษัท', width: '320px' }]} data={financeCompanyOptions} onClose={() => setModalOpen('financeCompany', false)} onSelect={(row) => { setField('financeCompany', String(row.name)); setModalOpen('financeCompany', false); }} selectOnRowClick />

      <LookupModal open={modals.primaryOccName} title="เลือกอาชีพหลัก" columns={[{ key: 'code', label: 'รหัส', width: '100px' }, { key: 'name', label: 'ชื่ออาชีพ', width: '320px' }]} data={occupationOptions} onClose={() => setModalOpen('primaryOccName', false)} onSelect={(row) => { setField('primaryOccName', String(row.name)); setModalOpen('primaryOccName', false); }} selectOnRowClick />
      <LookupModal open={modals.secondaryOccName} title="เลือกอาชีพรอง" columns={[{ key: 'code', label: 'รหัส', width: '100px' }, { key: 'name', label: 'ชื่ออาชีพ', width: '320px' }]} data={occupationOptions} onClose={() => setModalOpen('secondaryOccName', false)} onSelect={(row) => { setField('secondaryOccName', String(row.name)); setModalOpen('secondaryOccName', false); }} selectOnRowClick />
      <LookupModal open={modals.guarantorOccName} title="เลือกอาชีพ (ผู้ค้ำ)" columns={[{ key: 'code', label: 'รหัส', width: '100px' }, { key: 'name', label: 'ชื่ออาชีพ', width: '320px' }]} data={occupationOptions} onClose={() => setModalOpen('guarantorOccName', false)} onSelect={(row) => { setField('guarantorOccName', String(row.name)); setModalOpen('guarantorOccName', false); }} selectOnRowClick />
      <LookupModal open={modals.primaryOccType} title="เลือกประเภทรายได้ (อาชีพหลัก)" columns={[{ key: 'name', label: 'ประเภท', width: '240px' }]} data={incomeTypeOptions} onClose={() => setModalOpen('primaryOccType', false)} onSelect={(row) => { setField('primaryOccType', String(row.code)); setModalOpen('primaryOccType', false); }} selectOnRowClick />
      <LookupModal open={modals.secondaryOccType} title="เลือกประเภทรายได้ (อาชีพเสริม)" columns={[{ key: 'name', label: 'ประเภท', width: '240px' }]} data={incomeTypeOptions} onClose={() => setModalOpen('secondaryOccType', false)} onSelect={(row) => { setField('secondaryOccType', String(row.code)); setModalOpen('secondaryOccType', false); }} selectOnRowClick />

      <LookupModal open={modals.housingType} title="เลือกลักษณะที่อยู่อาศัย" columns={[{ key: 'name', label: 'ลักษณะ', width: '280px' }]} data={housingTypeOptions} onClose={() => setModalOpen('housingType', false)} onSelect={(row) => { setField('housingType', String(row.name)); setModalOpen('housingType', false); }} selectOnRowClick />
      <LookupModal open={modals.guarantorHousingType} title="เลือกลักษณะที่อยู่อาศัย (ผู้ค้ำ)" columns={[{ key: 'name', label: 'ลักษณะ', width: '280px' }]} data={housingTypeOptions} onClose={() => setModalOpen('guarantorHousingType', false)} onSelect={(row) => { setField('guarantorHousingType', String(row.name)); setModalOpen('guarantorHousingType', false); }} selectOnRowClick />

      <LookupModal open={modals.ref1Relation} title="เลือกความสัมพันธ์ (อ้างอิง 1)" columns={[{ key: 'name', label: 'ความสัมพันธ์', width: '280px' }]} data={RELATION_OPTIONS} onClose={() => setModalOpen('ref1Relation', false)} onSelect={(row) => { setField('ref1Relation', String(row.name)); setModalOpen('ref1Relation', false); }} selectOnRowClick />
      <LookupModal open={modals.ref2Relation} title="เลือกความสัมพันธ์ (อ้างอิง 2)" columns={[{ key: 'name', label: 'ความสัมพันธ์', width: '280px' }]} data={RELATION_OPTIONS} onClose={() => setModalOpen('ref2Relation', false)} onSelect={(row) => { setField('ref2Relation', String(row.name)); setModalOpen('ref2Relation', false); }} selectOnRowClick />
      <LookupModal open={modals.guarantorRelation} title="เลือกความสัมพันธ์ (ผู้ค้ำ)" columns={[{ key: 'name', label: 'ความสัมพันธ์', width: '280px' }]} data={RELATION_OPTIONS} onClose={() => setModalOpen('guarantorRelation', false)} onSelect={(row) => { setField('guarantorRelation', String(row.name)); setModalOpen('guarantorRelation', false); }} selectOnRowClick />
      <LookupModal open={modals.guarantorMaritalStatus} title="เลือกสถานภาพ" columns={[{ key: 'name', label: 'สถานภาพ', width: '240px' }]} data={maritalStatusOptions} onClose={() => setModalOpen('guarantorMaritalStatus', false)} onSelect={(row) => { setField('guarantorMaritalStatus', String(row.name)); setModalOpen('guarantorMaritalStatus', false); }} selectOnRowClick />

      <LookupModal open={modals.campaignCode} title="เลือกแคมเปญ" columns={[{ key: 'code', label: 'รหัส', width: '140px' }, { key: 'name', label: 'รายละเอียด', width: '360px' }]} data={PROMOTION_OPTIONS} onClose={() => setModalOpen('campaignCode', false)} onSelect={(row) => { setField('campaignCode', String(row.code)); setField('campaignDetail', String(row.name)); setModalOpen('campaignCode', false); }} selectOnRowClick />
      <LookupModal open={modals.promotionCode} title="เลือกโปรโมชัน" columns={[{ key: 'code', label: 'รหัส', width: '140px' }, { key: 'name', label: 'รายละเอียด', width: '360px' }]} data={PROMOTION_OPTIONS} onClose={() => setModalOpen('promotionCode', false)} onSelect={(row) => { setField('promotionCode', String(row.code)); setField('promotionDetail', String(row.name)); setModalOpen('promotionCode', false); }} selectOnRowClick />
      <LookupModal
        open={modals.booking}
        title="เลือกใบจอง"
        columns={[
          { key: 'code', label: 'เลขที่จอง', width: '160px' },
          { key: 'name', label: 'ลูกค้า', width: '240px' },
          { key: 'amount', label: 'ยอดเงินจอง', width: '120px' },
          { key: 'date', label: 'วันที่จอง', width: '140px' }
        ]}
        data={bookingOptions}
        onClose={() => setModalOpen('booking', false)}
        onSelect={(row) => {
          setField('bookingNo', String(row.code));
          setField('bookingAmount', Number(row.amount || 0));
          setField('bookingDate', String(row.date || ''));
          if (row.raw) {
            const prefixRaw = String(row.raw.prefix || '');
            const prefix = resolvePrefixName(prefixRaw);
            setField('prefix', prefixRaw);
            setField('firstName', row.raw.first_name || '');
            setField('lastName', row.raw.last_name || '');
            setField(
              'customerName',
              [prefix, row.raw.first_name || '', row.raw.last_name || '']
                .filter(Boolean)
                .join(' ')
                .trim(),
            );
            setField('brand', row.raw.brand || '');
            setField('model', row.raw.model || '');
            setField('variant', row.raw.variant || '');
            setField('color', row.raw.color || '');
            setField('cc', row.raw.size || '');
          }
          setModalOpen('booking', false);
          Alert.success(
            'ดึงข้อมูลใบจองสำเร็จ',
            `ใช้เลขที่ใบจอง: ${row.code}\nลูกค้า: ${row.name}\nจำนวนเงิน: ${Number(row.amount).toLocaleString('th-TH')} บาท\nวันที่จอง: ${row.date}`
          );
        }}
        selectOnRowClick
      />
      <LookupModal
        open={modals.tradeIn}
        title="เลือกรถเทิร์น"
        columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '180px' }, { key: 'brand_name', label: 'ยี่ห้อ', width: '120px' }, { key: 'model_name', label: 'รุ่น', width: '160px' }]}
        data={chassisOptions}
        onClose={() => { setModalOpen('tradeIn', false); setActiveTradeInIndex?.(null); }}
        onSelect={(row) => {
          if (activeTradeInIndex !== null && activeTradeInIndex !== undefined) {
            const tradeIns = [...(formData?.tradeIns || [])];
            tradeIns[activeTradeInIndex] = {
              ...tradeIns[activeTradeInIndex],
              chassisNo: row.chassis_no || row.code,
              price: tradeIns[activeTradeInIndex]?.price || '',
            };
            setField('tradeIns', tradeIns);
          }
          setModalOpen('tradeIn', false);
          setActiveTradeInIndex?.(null);
        }}
        selectOnRowClick
      />

      <LookupModal open={modals.branch} title="ค้นหาสาขา" columns={[{ key: 'code', label: 'รหัสสาขา', width: '120px' }, { key: 'name', label: 'ชื่อสาขา', width: '320px' }]} data={branchOptions} onSelect={(row) => { setField('branchCode', row.code); setField('branchName', row.name); setField('branch', row.name); setModalOpen('branch', false); }} onClose={() => setModalOpen('branch', false)} selectOnRowClick />

      <LookupModal open={showCustomerLookup} title="ค้นหาลูกค้า" columns={[{ key: 'code', label: 'รหัสลูกค้า', width: '140px' }, { key: 'name', label: 'ชื่อลูกค้า', width: '360px' }]} data={customerOptions} onSelect={(row) => { setField('customerCode', row.code); setField('customerId', row.code); setField('customerName', row.name); setShowCustomerLookup(false); }} onClose={() => setShowCustomerLookup(false)} selectOnRowClick />

      <LookupModal open={modals.salesperson} title="ค้นหาพนักงานขาย" columns={[{ key: 'code', label: 'รหัสพนักงาน', width: '140px' }, { key: 'name', label: 'ชื่อพนักงาน', width: '320px' }]} data={salespersonOptions} onSelect={(row) => { setField('salespersonId', row.code); setField('salespersonName', row.name); setField('salesperson', row.name); setModalOpen('salesperson', false); }} onClose={() => setModalOpen('salesperson', false)} selectOnRowClick />

      <LookupModal open={modals.previousCreditRequest} title="ค้นหาใบคำขอสินเชื่อเดิม" columns={[{ key: 'code', label: 'เลขที่ใบคำขอ', width: '160px' }, { key: 'name', label: 'ลูกค้า', width: '240px' }, { key: 'status', label: 'สถานะ', width: '100px' }]} data={[]} onSelect={(row) => { setField('previousCreditRequestNo', row.code); if (row.status === 'R') setField('approvalStatus', 'R'); setModalOpen('previousCreditRequest', false); }} onClose={() => setModalOpen('previousCreditRequest', false)} selectOnRowClick />
    </>
  );
};
