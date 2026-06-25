import { LookupModal } from '../../../../stock/components';
import { useCtmPrefix, useCtmGroup, useCtmGrade, useCtmCareer } from '@/regionAPI/ctm';

const GENDER_OPTIONS = [
  { code: 'ชาย', name: 'ชาย' },
  { code: 'หญิง', name: 'หญิง' },
  { code: 'ไม่ระบุ', name: 'ไม่ระบุ' },
];

const CUSTOMER_TYPE_OPTIONS = [
  { code: 'บุคคลธรรมดา', name: 'บุคคลธรรมดา' },
  { code: 'นิติบุคคล', name: 'นิติบุคคล' },
];

interface CustomerLookupModalsProps {
  modals: any;
  setModal: (key: any, val: boolean) => void;
  set: (patch: any) => void;
}

export const CustomerLookupModals = ({ modals, setModal, set }: CustomerLookupModalsProps) => {
  const { data: prefixes } = useCtmPrefix();
  const { data: groups } = useCtmGroup();
  const { data: grades } = useCtmGrade();
  const { data: careers } = useCtmCareer();

  return (
    <>
      <LookupModal
        open={modals.prefix}
        title="เลือกคำนำหน้า"
        columns={[{ key: 'prefix_code', label: 'รหัส' }, { key: 'prefix_name', label: 'รายละเอียด' }]}
        data={prefixes}
        onClose={() => setModal('prefix', false)}
        onSelect={(row) => {
          set({ prefix: String(row.prefix_name ?? '') });
          setModal('prefix', false);
        }}
      />
      <LookupModal
        open={modals.gender}
        title="เลือกเพศ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={GENDER_OPTIONS}
        onClose={() => setModal('gender', false)}
        onSelect={(row) => {
          set({ gender: String(row.code ?? '') });
          setModal('gender', false);
        }}
      />
      <LookupModal
        open={modals.customerType}
        title="เลือกประเภทลูกค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={CUSTOMER_TYPE_OPTIONS}
        onClose={() => setModal('customerType', false)}
        onSelect={(row) => {
          set({ customer_type: String(row.code ?? '') });
          setModal('customerType', false);
        }}
      />
      <LookupModal
        open={modals.customerGroup}
        title="เลือกกลุ่มลูกค้า"
        columns={[{ key: 'customer_group_code', label: 'รหัส' }, { key: 'customer_group_name', label: 'ชื่อ' }]}
        data={groups}
        onClose={() => setModal('customerGroup', false)}
        onSelect={(row) => {
          set({ customer_group: String(row.customer_group_name ?? '') });
          setModal('customerGroup', false);
        }}
      />
      <LookupModal
        open={modals.customerGrade}
        title="เลือกเกรดลูกค้า"
        columns={[{ key: 'customer_grade_code', label: 'รหัส' }, { key: 'customer_grade_name', label: 'ชื่อ' }]}
        data={grades}
        onClose={() => setModal('customerGrade', false)}
        onSelect={(row) => {
          set({ customer_grade: String(row.customer_grade_name ?? '') });
          setModal('customerGrade', false);
        }}
      />
      <LookupModal
        open={modals.occupation}
        title="เลือกอาชีพ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={careers}
        onClose={() => setModal('occupation', false)}
        onSelect={(row) => {
          set({ occupation_code: String(row.code ?? ''), occupation_name: String(row.name ?? '') });
          setModal('occupation', false);
        }}
      />
      <LookupModal
        open={modals.subdistrict}
        title="เลือกตำบล/แขวง"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setModal('subdistrict', false)}
        onSelect={(row) => {
          set({ subdistrict_code: String(row.code ?? ''), subdistrict: String(row.name ?? '') });
          setModal('subdistrict', false);
        }}
      />
      <LookupModal
        open={modals.district}
        title="เลือกอำเภอ/เขต"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setModal('district', false)}
        onSelect={(row) => {
          set({ district_code: String(row.code ?? ''), district: String(row.name ?? '') });
          setModal('district', false);
        }}
      />
      <LookupModal
        open={modals.province}
        title="เลือกจังหวัด"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setModal('province', false)}
        onSelect={(row) => {
          set({ province_code: String(row.code ?? ''), province: String(row.name ?? '') });
          setModal('province', false);
        }}
      />
      <LookupModal
        open={modals.maritalStatus}
        title="เลือกสถานภาพสมรส"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[{ code: 'โสด', name: 'โสด' }, { code: 'สมรส', name: 'สมรส' }]}
        onClose={() => setModal('maritalStatus', false)}
        onSelect={(row) => {
          set({ marital_status: String(row.code ?? '') });
          setModal('maritalStatus', false);
        }}
      />
      <LookupModal
        open={modals.residence}
        title="เลือกที่อยู่อาศัย"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[{ code: '01', name: 'บ้านตนเอง' }, { code: '02', name: 'บ้านเช่า' }]}
        onClose={() => setModal('residence', false)}
        onSelect={(row) => {
          set({ residence_code: String(row.code ?? ''), residence_name: String(row.name ?? '') });
          setModal('residence', false);
        }}
      />
      <LookupModal
        open={modals.spousePrefix}
        title="เลือกคำนำหน้าคู่สมรส"
        columns={[{ key: 'prefix_code', label: 'รหัส' }, { key: 'prefix_name', label: 'รายละเอียด' }]}
        data={prefixes}
        onClose={() => setModal('spousePrefix', false)}
        onSelect={(row) => {
          set({ spouse_prefix: String(row.prefix_name ?? '') });
          setModal('spousePrefix', false);
        }}
      />
      <LookupModal
        open={modals.interestedCarBrand}
        title="เลือกยี่ห้อรถที่สนใจ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setModal('interestedCarBrand', false)}
        onSelect={(row) => {
          set({ interested_car_brand: String(row.name ?? '') });
          setModal('interestedCarBrand', false);
        }}
      />
      <LookupModal
        open={modals.interestedCarModel}
        title="เลือกเลือกรุ่นรถที่สนใจ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setModal('interestedCarModel', false)}
        onSelect={(row) => {
          set({ interested_car_model: String(row.name ?? '') });
          setModal('interestedCarModel', false);
        }}
      />
      <LookupModal
        open={modals.interestedCarVariant}
        title="เลือกแบบรถที่สนใจ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setModal('interestedCarVariant', false)}
        onSelect={(row) => {
          set({ interested_car_variant: String(row.name ?? '') });
          setModal('interestedCarVariant', false);
        }}
      />
      <LookupModal
        open={modals.interestedCarColor}
        title="เลือกสีรถที่สนใจ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setModal('interestedCarColor', false)}
        onSelect={(row) => {
          set({ interested_car_color: String(row.name ?? '') });
          setModal('interestedCarColor', false);
        }}
      />
      <LookupModal
        open={modals.interestedCarInteriorColor}
        title="เลือกสีภายในที่สนใจ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setModal('interestedCarInteriorColor', false)}
        onSelect={(row) => {
          set({ interested_car_interior_color: String(row.name ?? '') });
          setModal('interestedCarInteriorColor', false);
        }}
      />
      <LookupModal
        open={modals.interestedCarRoofColor}
        title="เลือกสีหลังคาที่สนใจ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[]}
        onClose={() => setModal('interestedCarRoofColor', false)}
        onSelect={(row) => {
          set({ interested_car_roof_color: String(row.name ?? '') });
          setModal('interestedCarRoofColor', false);
        }}
      />
    </>
  );
};
