import React from 'react';
import { LookupModal } from '../../../../stock/components';
import { FormSection } from '@/components/forms';
import LookupField from '@/components/forms/LookupField';
import SelectField from '@/components/forms/SelectField';
import SegmentedControl from '@/components/forms/SegmentedControl';
import { 
  PRODUCT_TYPE_OPTIONS, VEHICLE_STATUS_OPTIONS, PREFIX_OPTIONS,
  WAREHOUSE_OPTIONS, VEHICLE_BRAND_OPTIONS, VEHICLE_MODEL_OPTIONS,
  VEHICLE_STYLE_OPTIONS, VEHICLE_SIZE_OPTIONS
} from '../../mocks/booking.mock';

export const BookingLookupModals = ({
  modals, setModal, set, customerLookupData, salespersonLookupData,
  activeBranches, quotations, creditApprovals, bookerLookupData, colorLookupData,
  formData
}: any) => {
  return (
    <>
      <LookupModal open={modals.branch} title="เลือกสาขา"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]}
        data={activeBranches.map((b: any) => ({ id: b.branch_id, branch_code: b.branch_code ?? `BR-${b.branch_id}`, branch_name: b.branch_name }))}
        onClose={() => setModal('branch', false)}
        onSelect={(row) => { set({ branch_id: Number(row.id ?? 0) }); setModal('branch', false); }}
      />
      <LookupModal open={modals.booker} title="เลือกผู้รับจอง"
        columns={[{ key: 'booker_code', label: 'รหัสผู้รับจอง' }]}
        data={bookerLookupData} onClose={() => setModal('booker', false)}
        onSelect={(row) => { set({ booker_code: String(row.booker_code ?? '') }); setModal('booker', false); }}
      />
      <LookupModal open={modals.customer} title="เลือกลูกค้า"
        columns={[{ key: 'customer_id', label: 'รหัสลูกค้า' }, { key: 'full_name', label: 'ชื่อ-นามสกุล' }, { key: 'phone', label: 'โทรศัพท์' }]}
        data={customerLookupData} onClose={() => setModal('customer', false)}
        onSelect={(row) => { set({ customer_id: String(row.customer_id ?? '') }); setModal('customer', false); }}
      />
      <LookupModal open={modals.quotation} title="เลือกใบเสนอราคา"
        columns={[{ key: 'quotation_no', label: 'เลขที่ใบเสนอราคา' }]}
        data={quotations} onClose={() => setModal('quotation', false)}
        onSelect={(row) => { set({ quotation_no: String(row.quotation_no ?? '') }); setModal('quotation', false); }}
      />
      <LookupModal open={modals.creditApproval} title="เลือกใบอนุมัติสินเชื่อ"
        columns={[{ key: 'credit_approval_no', label: 'เลขที่ใบอนุมัติสินเชื่อ' }]}
        data={creditApprovals} onClose={() => setModal('creditApproval', false)}
        onSelect={(row) => { set({ credit_approval_no: String(row.credit_approval_no ?? '') }); setModal('creditApproval', false); }}
      />
      <LookupModal open={modals.prefix} title="เลือกคำนำหน้า"
        columns={[{ key: 'code', label: 'คำนำหน้า' }, { key: 'name', label: 'รายละเอียด' }]}
        data={PREFIX_OPTIONS} onClose={() => setModal('prefix', false)}
        onSelect={(row) => { set({ prefix: String(row.code ?? '') }); setModal('prefix', false); }}
      />
      <LookupModal open={modals.salesperson} title="เลือกพนักงานขาย"
        columns={[{ key: 'salesperson_code', label: 'รหัสพนักงานขาย' }]}
        data={salespersonLookupData} onClose={() => setModal('salesperson', false)}
        onSelect={(row) => { set({ salesperson_code: String(row.salesperson_code ?? '') }); setModal('salesperson', false); }}
      />
      <LookupModal open={modals.warehouse} title="เลือกคลังสินค้า"
        columns={[{ key: 'code', label: 'รหัสคลังสินค้า' }, { key: 'name', label: 'ชื่อคลังสินค้า' }]}
        data={WAREHOUSE_OPTIONS} onClose={() => setModal('warehouse', false)}
        onSelect={(row) => { set({ warehouse_code: String(row.code ?? '') }); setModal('warehouse', false); }}
      />
      <LookupModal open={modals.productType} title="เลือกประเภทสินค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={PRODUCT_TYPE_OPTIONS} onClose={() => setModal('productType', false)}
        onSelect={(row) => { set({ product_type: String(row.code) }); setModal('productType', false); }}
      />
      <LookupModal open={modals.vehicleBrand} title="เลือกยี่ห้อรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={VEHICLE_BRAND_OPTIONS} onClose={() => setModal('vehicleBrand', false)}
        onSelect={(row) => { set({ vehicle_brand: String(row.code) }); setModal('vehicleBrand', false); }}
      />
      <LookupModal open={modals.vehicleModel} title="เลือกรุ่นรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={VEHICLE_MODEL_OPTIONS} onClose={() => setModal('vehicleModel', false)}
        onSelect={(row) => { set({ vehicle_model: String(row.code) }); setModal('vehicleModel', false); }}
      />
      <LookupModal open={modals.vehicleStyle} title="เลือกแบบรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={VEHICLE_STYLE_OPTIONS} onClose={() => setModal('vehicleStyle', false)}
        onSelect={(row) => { set({ vehicle_style: String(row.code) }); setModal('vehicleStyle', false); }}
      />

      <LookupModal open={modals.color} title="เลือกสี"
        columns={[{ key: 'color_id', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]}
        data={colorLookupData} onClose={() => setModal('color', false)}
        onSelect={(row) => { set({ color: String(row.color_name ?? '') }); setModal('color', false); }}
      />
      <LookupModal open={modals.size} title="เลือกขนาด (cc)"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ขนาด (cc)' }]}
        data={VEHICLE_SIZE_OPTIONS}
        onClose={() => setModal('size', false)}
        onSelect={(row) => { set({ size: String(row.code ?? '') }); setModal('size', false); }}
      />
      <LookupModal open={modals.vehicleStatus} title="เลือกสถานะรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={VEHICLE_STATUS_OPTIONS} onClose={() => setModal('vehicleStatus', false)}
        onSelect={(row) => { set({ vehicle_status: String(row.code) }); setModal('vehicleStatus', false); }}
      />

      <LookupModal open={modals.stock} title="ค้นหาสต็อกรถ"
        columns={[
          { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' },
          { key: 'brand', label: 'ยี่ห้อ' },
          { key: 'model', label: 'รุ่น' },
          { key: 'type', label: 'แบบ' },
          { key: 'color', label: 'สี' },
          { key: 'size', label: 'ขนาด' },
          { key: 'warehouse', label: 'คลัง' },
          { key: 'condition', label: 'สภาพ' },
          { key: 'tag', label: 'ติ๊กเลือก' }
        ]}
        data={[]}
        onClose={() => setModal('stock', false)}
        onSelect={(row) => { 
           set({ 
             chassis_no: row.chassis_no,
             brand_code: row.brand,
             model_code: row.model,
             type_code: row.type,
             color_code: row.color,
             size_code: row.size,
             vehicle_condition: row.condition,
             warehouse_code: row.warehouse,
             tag_select: row.tag
           }); 
           setModal('stock', false); 
        }}
      />



    </>
  );
};
