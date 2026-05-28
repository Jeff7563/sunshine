import React from 'react';
import { LookupModal } from '../../../../stock/components';
import { PREFIX_OPTIONS, GENDER_OPTIONS, CUSTOMER_TYPE_OPTIONS, CUSTOMER_GROUP_OPTIONS } from '../../mocks/customer.mock';

interface CustomerLookupModalsProps {
  modals: any;
  setModal: (key: string, val: boolean) => void;
  set: (patch: any) => void;
}

export const CustomerLookupModals = ({ modals, setModal, set }: CustomerLookupModalsProps) => {
  return (
    <>
      <LookupModal
        open={modals.prefix}
        title="เลือกคำนำหน้า"
        columns={[{ key: 'code', label: 'คำนำหน้า' }, { key: 'name', label: 'รายละเอียด' }]}
        data={PREFIX_OPTIONS}
        onClose={() => setModal('prefix', false)}
        onSelect={(row) => {
          set({ prefix: String(row.code ?? '') });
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
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={CUSTOMER_GROUP_OPTIONS}
        onClose={() => setModal('customerGroup', false)}
        onSelect={(row) => {
          set({ customer_group: String(row.code ?? '') });
          setModal('customerGroup', false);
        }}
      />
      <LookupModal
        open={modals.customerGrade}
        title="เลือกเกรดลูกค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[{ code: 'A', name: 'ดีมาก' }, { code: 'B', name: 'ดี' }, { code: 'C', name: 'ปกติ' }]}
        onClose={() => setModal('customerGrade', false)}
        onSelect={(row) => {
          set({ customer_grade: String(row.code ?? '') });
          setModal('customerGrade', false);
        }}
      />
      <LookupModal
        open={modals.occupation}
        title="เลือกอาชีพ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={[{ code: '001', name: 'พนักงานบริษัท' }, { code: '002', name: 'ธุรกิจส่วนตัว' }]}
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
        columns={[{ key: 'code', label: 'คำนำหน้า' }]}
        data={PREFIX_OPTIONS}
        onClose={() => setModal('spousePrefix', false)}
        onSelect={(row) => {
          set({ spouse_prefix: String(row.code ?? '') });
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
