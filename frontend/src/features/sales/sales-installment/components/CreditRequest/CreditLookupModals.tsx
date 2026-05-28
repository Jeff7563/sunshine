import React from 'react';
import { LookupModal } from '../../../../stock/components';

export const CreditLookupModals = ({
  modals, setModalOpen, setField,
  showBranchLookup, setShowBranchLookup,
  showCustomerLookup, setShowCustomerLookup,
  showSalespersonLookup, setShowSalespersonLookup,
  PRODUCT_TYPE_OPTIONS, BRAND_OPTIONS, MODEL_OPTIONS,
  VARIANT_OPTIONS, COLOR_OPTIONS, SIZE_OPTIONS, CUSTOMER_CAR_USAGE
}: any) => {
  return (
    <>
      <LookupModal
        open={modals.productType} title="เลือกประเภทสินค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={PRODUCT_TYPE_OPTIONS}
        onClose={() => setModalOpen('productType', false)}
        onSelect={(row) => { setField('productType', String(row.code)); setModalOpen('productType', false); }}
      />
      <LookupModal
        open={modals.brand} title="เลือกยี่ห้อ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={BRAND_OPTIONS}
        onClose={() => setModalOpen('brand', false)}
        onSelect={(row) => { setField('brand', String(row.code)); setModalOpen('brand', false); }}
      />
      <LookupModal
        open={modals.model} title="เลือกรุ่น"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={MODEL_OPTIONS}
        onClose={() => setModalOpen('model', false)}
        onSelect={(row) => { setField('model', String(row.code)); setModalOpen('model', false); }}
      />
      <LookupModal
        open={modals.variant} title="เลือกแบบ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={VARIANT_OPTIONS}
        onClose={() => setModalOpen('variant', false)}
        onSelect={(row) => { setField('variant', String(row.code)); setModalOpen('variant', false); }}
      />
      <LookupModal
        open={modals.color} title="เลือกสี"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อสี' }]}
        data={COLOR_OPTIONS}
        onClose={() => setModalOpen('color', false)}
        onSelect={(row) => { setField('color', String(row.code)); setModalOpen('color', false); }}
      />
      <LookupModal
        open={modals.size} title="เลือกขนาด"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ขนาด' }]}
        data={SIZE_OPTIONS}
        onClose={() => setModalOpen('size', false)}
        onSelect={(row) => { setField('size', String(row.code)); setModalOpen('size', false); }}
      />
      <LookupModal
        open={modals.vehicleUser} title="เลือกผู้ใช้"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อคนใช้' }]}
        data={CUSTOMER_CAR_USAGE}
        onClose={() => setModalOpen('vehicleUser', false)}
        onSelect={(row) => { setField('vehicleUser', String(row.code)); setModalOpen('vehicleUser', false); }}
      />

      <LookupModal
        open={showBranchLookup}
        title="ค้นหาสาขา"
        columns={[
          { key: 'code', label: 'รหัสสาขา', width: '120px' },
          { key: 'name', label: 'ชื่อสาขา' }
        ]}
        data={[{ code: '01', name: 'สำนักงานใหญ่' }, { code: '02', name: 'สาขาเชียงใหม่' }]}
        onSelect={(row) => {
          setField('branchCode', row.code);
          setField('branchName', row.name);
        }}
        onClose={() => setShowBranchLookup(false)}
      />
      
      <LookupModal
        open={showCustomerLookup}
        title="ค้นหาลูกค้า"
        columns={[
          { key: 'code', label: 'รหัสลูกค้า', width: '120px' },
          { key: 'name', label: 'ชื่อลูกค้า' }
        ]}
        data={[{ code: 'CUS001', name: 'นายสมชาย ใจดี' }, { code: 'CUS002', name: 'นางสาวสมหญิง รักดี' }]}
        onSelect={(row) => {
          setField('customerCode', row.code);
          setField('customerId', row.code);
          setField('customerName', row.name);
        }}
        onClose={() => setShowCustomerLookup(false)}
      />

      <LookupModal
        open={showSalespersonLookup}
        title="ค้นหาพนักงานขาย"
        columns={[
          { key: 'code', label: 'รหัสพนักงาน', width: '120px' },
          { key: 'name', label: 'ชื่อพนักงาน' }
        ]}
        data={[{ code: 'EMP01', name: 'พนักงานขาย 1' }, { code: 'EMP02', name: 'พนักงานขาย 2' }]}
        onSelect={(row) => {
          setField('salespersonId', row.code);
          setField('salespersonName', row.name);
        }}
        onClose={() => setShowSalespersonLookup(false)}
      />
    </>
  );
};
