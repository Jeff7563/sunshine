import { LookupModal } from '../../../../stock/components';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';
import { useEffect, useMemo } from 'react';

const PREFIX_OPTIONS = [{ code: 'นาย', name: 'นาย' }, { code: 'นาง', name: 'นาง' }, { code: 'นางสาว', name: 'นางสาว' }];
const MARITAL_STATUS_OPTIONS = [{ code: 'single', name: 'โสด' }, { code: 'married', name: 'สมรส' }, { code: 'divorced', name: 'หย่าร้าง' }, { code: 'widowed', name: 'หม้าย' }];
const RELATION_OPTIONS = [{ code: 'parent', name: 'บิดา/มารดา' }, { code: 'sibling', name: 'พี่/น้อง' }, { code: 'relative', name: 'ญาติ' }, { code: 'friend', name: 'เพื่อน' }, { code: 'colleague', name: 'เพื่อนร่วมงาน' }, { code: 'other', name: 'อื่นๆ' }];
const HOUSING_TYPE_OPTIONS = [{ code: 'own', name: 'บ้านตนเอง' }, { code: 'parent', name: 'บ้านบิดามารดา' }, { code: 'rent', name: 'บ้านเช่า / หอพัก' }, { code: 'welfare', name: 'บ้านสวัสดิการ / แฟลต' }];
const OCCUPATION_OPTIONS = [{ code: 'EMP', name: 'พนักงานบริษัท' }, { code: 'GOV', name: 'ข้าราชการ/รัฐวิสาหกิจ' }, { code: 'OWN', name: 'ธุรกิจส่วนตัว/ค้าขาย' }, { code: 'FRE', name: 'อาชีพอิสระ' }, { code: 'STU', name: 'นักศึกษา' }];

export const CreditLookupModals = ({
  modals, setModalOpen, setField,
  showCustomerLookup, setShowCustomerLookup,
  PRODUCT_TYPE_OPTIONS, BRAND_OPTIONS, MODEL_OPTIONS,
  VARIANT_OPTIONS, COLOR_OPTIONS, SIZE_OPTIONS, CUSTOMER_CAR_USAGE
}: any) => {
  const { items: branches } = useSetupBranch();
  const { data: systemUsers, fetchUsers } = useSystemUsers();

  const branchOptions = useMemo(
    () => branches.map(b => ({ code: String(b.id), name: b.branch_name })),
    [branches],
  );

  const salespersonOptions = useMemo(
    () => (systemUsers || []).map(u => ({
      code: u.username,
      name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username || '-',
    })),
    [systemUsers],
  );

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <>
      <LookupModal open={modals.productType} title="เลือกประเภทสินค้า" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} data={PRODUCT_TYPE_OPTIONS} onClose={() => setModalOpen('productType', false)} onSelect={(row) => { setField('productType', String(row.code)); setModalOpen('productType', false); }} />
      <LookupModal open={modals.brand} title="เลือกยี่ห้อ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} data={BRAND_OPTIONS} onClose={() => setModalOpen('brand', false)} onSelect={(row) => { setField('brand', String(row.code)); setModalOpen('brand', false); }} />
      <LookupModal open={modals.model} title="เลือกรุ่น" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} data={MODEL_OPTIONS} onClose={() => setModalOpen('model', false)} onSelect={(row) => { setField('model', String(row.code)); setModalOpen('model', false); }} />
      <LookupModal open={modals.variant} title="เลือกแบบ" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]} data={VARIANT_OPTIONS} onClose={() => setModalOpen('variant', false)} onSelect={(row) => { setField('variant', String(row.code)); setModalOpen('variant', false); }} />
      <LookupModal open={modals.color} title="เลือกสี" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อสี' }]} data={COLOR_OPTIONS} onClose={() => setModalOpen('color', false)} onSelect={(row) => { setField('color', String(row.code)); setModalOpen('color', false); }} />
      <LookupModal open={modals.size} title="เลือกขนาด" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ขนาด' }]} data={SIZE_OPTIONS} onClose={() => setModalOpen('size', false)} onSelect={(row) => { setField('size', String(row.code)); setModalOpen('size', false); }} />
      <LookupModal open={modals.vehicleUser} title="เลือกผู้ใช้" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อคนใช้' }]} data={CUSTOMER_CAR_USAGE} onClose={() => setModalOpen('vehicleUser', false)} onSelect={(row) => { setField('vehicleUser', String(row.code)); setModalOpen('vehicleUser', false); }} />

      <LookupModal open={modals.prefix} title="เลือกคำนำหน้า" columns={[{ key: 'name', label: 'คำนำหน้า' }]} data={PREFIX_OPTIONS} onClose={() => setModalOpen('prefix', false)} onSelect={(row) => { setField('prefix', String(row.name)); setModalOpen('prefix', false); }} />
      <LookupModal open={modals.guarantorPrefix} title="เลือกคำนำหน้า (ผู้ค้ำ)" columns={[{ key: 'name', label: 'คำนำหน้า' }]} data={PREFIX_OPTIONS} onClose={() => setModalOpen('guarantorPrefix', false)} onSelect={(row) => { setField('guarantorPrefix', String(row.name)); setModalOpen('guarantorPrefix', false); }} />
      
      <LookupModal open={modals.financeCompany} title="เลือกบริษัทไฟแนนซ์" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อบริษัท' }]} data={[]} onClose={() => setModalOpen('financeCompany', false)} onSelect={(row) => { setField('financeCompany', String(row.name)); setModalOpen('financeCompany', false); }} />

      <LookupModal open={modals.primaryOccName} title="เลือกอาชีพหลัก" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่ออาชีพ' }]} data={OCCUPATION_OPTIONS} onClose={() => setModalOpen('primaryOccName', false)} onSelect={(row) => { setField('primaryOccName', String(row.name)); setModalOpen('primaryOccName', false); }} />
      <LookupModal open={modals.secondaryOccName} title="เลือกอาชีพรอง" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่ออาชีพ' }]} data={OCCUPATION_OPTIONS} onClose={() => setModalOpen('secondaryOccName', false)} onSelect={(row) => { setField('secondaryOccName', String(row.name)); setModalOpen('secondaryOccName', false); }} />
      <LookupModal open={modals.guarantorOccName} title="เลือกอาชีพ (ผู้ค้ำ)" columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่ออาชีพ' }]} data={OCCUPATION_OPTIONS} onClose={() => setModalOpen('guarantorOccName', false)} onSelect={(row) => { setField('guarantorOccName', String(row.name)); setModalOpen('guarantorOccName', false); }} />

      <LookupModal open={modals.housingType} title="เลือกลักษณะที่อยู่อาศัย" columns={[{ key: 'name', label: 'ลักษณะ' }]} data={HOUSING_TYPE_OPTIONS} onClose={() => setModalOpen('housingType', false)} onSelect={(row) => { setField('housingType', String(row.name)); setModalOpen('housingType', false); }} />
      <LookupModal open={modals.guarantorHousingType} title="เลือกลักษณะที่อยู่อาศัย (ผู้ค้ำ)" columns={[{ key: 'name', label: 'ลักษณะ' }]} data={HOUSING_TYPE_OPTIONS} onClose={() => setModalOpen('guarantorHousingType', false)} onSelect={(row) => { setField('guarantorHousingType', String(row.name)); setModalOpen('guarantorHousingType', false); }} />

      <LookupModal open={modals.ref1Relation} title="เลือกความสัมพันธ์ (อ้างอิง 1)" columns={[{ key: 'name', label: 'ความสัมพันธ์' }]} data={RELATION_OPTIONS} onClose={() => setModalOpen('ref1Relation', false)} onSelect={(row) => { setField('ref1Relation', String(row.name)); setModalOpen('ref1Relation', false); }} />
      <LookupModal open={modals.ref2Relation} title="เลือกความสัมพันธ์ (อ้างอิง 2)" columns={[{ key: 'name', label: 'ความสัมพันธ์' }]} data={RELATION_OPTIONS} onClose={() => setModalOpen('ref2Relation', false)} onSelect={(row) => { setField('ref2Relation', String(row.name)); setModalOpen('ref2Relation', false); }} />
      <LookupModal open={modals.guarantorRelation} title="เลือกความสัมพันธ์ (ผู้ค้ำ)" columns={[{ key: 'name', label: 'ความสัมพันธ์' }]} data={RELATION_OPTIONS} onClose={() => setModalOpen('guarantorRelation', false)} onSelect={(row) => { setField('guarantorRelation', String(row.name)); setModalOpen('guarantorRelation', false); }} />

      <LookupModal open={modals.guarantorMaritalStatus} title="เลือกสถานภาพ" columns={[{ key: 'name', label: 'สถานภาพ' }]} data={MARITAL_STATUS_OPTIONS} onClose={() => setModalOpen('guarantorMaritalStatus', false)} onSelect={(row) => { setField('guarantorMaritalStatus', String(row.name)); setModalOpen('guarantorMaritalStatus', false); }} />

      <LookupModal
        open={modals.branch}
        title="ค้นหาสาขา"
        columns={[{ key: 'code', label: 'รหัสสาขา', width: '120px' }, { key: 'name', label: 'ชื่อสาขา' }]}
        data={branchOptions}
        onSelect={(row) => { setField('branchCode', row.code); setField('branchName', row.name); setField('branch', row.name); setModalOpen('branch', false); }}
        onClose={() => setModalOpen('branch', false)}
      />
      
      <LookupModal
        open={showCustomerLookup}
        title="ค้นหาลูกค้า"
        columns={[{ key: 'code', label: 'รหัสลูกค้า', width: '120px' }, { key: 'name', label: 'ชื่อลูกค้า' }]}
        data={[]}
        onSelect={(row) => { setField('customerCode', row.code); setField('customerId', row.code); setField('customerName', row.name); setShowCustomerLookup(false); }}
        onClose={() => setShowCustomerLookup(false)}
      />

      <LookupModal
        open={modals.salesperson}
        title="ค้นหาพนักงานขาย"
        columns={[{ key: 'code', label: 'รหัสพนักงาน', width: '120px' }, { key: 'name', label: 'ชื่อพนักงาน' }]}
        data={salespersonOptions}
        onSelect={(row) => { setField('salespersonId', row.code); setField('salespersonName', row.name); setField('salesperson', row.name); setModalOpen('salesperson', false); }}
        onClose={() => setModalOpen('salesperson', false)}
      />

      <LookupModal
        open={modals.previousCreditRequest}
        title="ค้นหาใบคำขอสินเชื่อเดิม"
        columns={[{ key: 'code', label: 'เลขที่ใบคำขอ', width: '140px' }, { key: 'name', label: 'ลูกค้า' }, { key: 'status', label: 'สถานะ', width: '80px' }]}
        data={[]}
        onSelect={(row) => {
          setField('previousCreditRequestNo', row.code);
          if (row.status === 'R') setField('approvalStatus', 'R');
          setModalOpen('previousCreditRequest', false);
        }}
        onClose={() => setModalOpen('previousCreditRequest', false)}
      />
    </>
  );
};
