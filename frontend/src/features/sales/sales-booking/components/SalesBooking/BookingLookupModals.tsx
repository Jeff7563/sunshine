import { useMemo, useState } from 'react';
import { LookupModal } from '../../../../stock/components';
import CustomerProfilePage from '@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage';
import { ModalFrame } from '@/components/ui/Modal';

import { useOgBranch } from '@/regionAPI/og';
import { useCtmPrefix, useCtmCustomers } from '@/regionAPI/ctm';
import { usePdProductType } from '@/regionAPI/pd/pd_product_type/queries';
import { usePdProductStatus } from '@/regionAPI/pd/pd_product_status/queries';
import { useStWarehouses } from '@/regionAPI/st/st_warehouses/queries';
import {
  usePdProductBrand,
  usePdProductModel,
  usePdProductDesignStyle,
  usePdProductColor,
  usePdProductSize
} from '@/regionAPI/pd';

export const BookingLookupModals = ({
  modals, setModal, set, salespersonLookupData,
  quotations, creditApprovals, bookerLookupData, colorLookupData: _colorLookup
}: any) => {
  const [newCustomerOpen, setNewCustomerOpen] = useState(false);

  const { data: brands } = usePdProductBrand();
  const { data: models } = usePdProductModel();
  const { data: styles } = usePdProductDesignStyle();
  const { data: colors } = usePdProductColor();
  const { data: sizes } = usePdProductSize();
  const { data: branches } = useOgBranch();
  const { data: prefixes } = useCtmPrefix();
  const { data: customers } = useCtmCustomers();
  const { data: productTypes = [] } = usePdProductType();
  const { data: vehicleStatuses = [] } = usePdProductStatus();
  const { data: warehouses = [] } = useStWarehouses();

  const productTypeOptions = useMemo(
    () => productTypes.filter((p) => p.is_active !== false).map((p) => ({ code: p.pd_product_type_code, name: p.pd_product_type_name })),
    [productTypes],
  );

  const vehicleStatusOptions = useMemo(
    () => vehicleStatuses.filter((v) => v.is_active !== false).map((v) => ({ code: v.code ?? v.name, name: v.name })),
    [vehicleStatuses],
  );

  const warehouseOptions = useMemo(
    () => warehouses.filter((w) => w.is_active !== false).map((w) => ({ code: w.warehouse_code, name: w.warehouse_name })),
    [warehouses],
  );

  return (
    <>
      <LookupModal open={modals.branch} title="เลือกสาขา"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]}
        data={branches.map((b: any) => ({ id: b.branch_id, branch_code: b.branch_code ?? `BR-${b.branch_id}`, branch_name: b.branch_name }))}
        onClose={() => setModal('branch', false)}
        onSelect={(row) => { set({ branch_id: Number(row.id ?? 0) }); setModal('branch', false); }}
      />
      <LookupModal open={modals.booker} title="เลือกผู้รับจอง"
        columns={[{ key: 'booker_code', label: 'รหัสผู้รับจอง' }]}
        data={bookerLookupData} onClose={() => setModal('booker', false)}
        onSelect={(row) => { set({ booker_code: String(row.booker_code ?? '') }); setModal('booker', false); }}
      />
      <LookupModal open={modals.customer} title="เลือกลูกค้า"
        columns={[{ key: 'customerCode', label: 'รหัสลูกค้า' }, { key: 'fullName', label: 'ชื่อ-นามสกุล' }, { key: 'mobilePhone', label: 'โทรศัพท์' }]}
        data={customers.map(c => ({ ...c, full_name: c.fullName || `${c.namePrefix || ''}${c.firstName || ''} ${c.lastName || ''}`.trim() }))} onClose={() => setModal('customer', false)}
        onSelect={(row) => { set({ customer_id: String(row.customerCode ?? row.customer_code ?? '') }); setModal('customer', false); }}
        headerActions={
          <button
            type="button"
            onClick={() => setNewCustomerOpen(true)}
            className="h-8 px-4 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
          >
            + เพิ่มลูกค้าใหม่
          </button>
        }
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
        columns={[{ key: 'prefix_code', label: 'คำนำหน้า' }, { key: 'prefix_name', label: 'รายละเอียด' }]}
        data={prefixes} onClose={() => setModal('prefix', false)}
        onSelect={(row) => { set({ prefix: String(row.prefix_name ?? '') }); setModal('prefix', false); }}
      />
      <LookupModal open={modals.salesperson} title="เลือกพนักงานขาย"
        columns={[{ key: 'salesperson_code', label: 'รหัสพนักงานขาย' }]}
        data={salespersonLookupData} onClose={() => setModal('salesperson', false)}
        onSelect={(row) => { set({ salesperson_code: String(row.salesperson_code ?? '') }); setModal('salesperson', false); }}
      />
      <LookupModal open={modals.warehouse} title="เลือกคลังสินค้า"
        columns={[{ key: 'code', label: 'รหัสคลังสินค้า' }, { key: 'name', label: 'ชื่อคลังสินค้า' }]}
        data={warehouseOptions} onClose={() => setModal('warehouse', false)}
        onSelect={(row) => { set({ warehouse_code: String(row.code ?? '') }); setModal('warehouse', false); }}
      />
      <LookupModal open={modals.productType} title="เลือกประเภทสินค้า"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={productTypeOptions} onClose={() => setModal('productType', false)}
        onSelect={(row) => { set({ product_type: String(row.code) }); setModal('productType', false); }}
      />
      <LookupModal open={modals.vehicleBrand} title="เลือกยี่ห้อรถ"
        columns={[{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ชื่อ' }]}
        data={brands} onClose={() => setModal('vehicleBrand', false)}
        onSelect={(row) => { set({ vehicle_brand: String(row.brand_code) }); setModal('vehicleBrand', false); }}
      />
      <LookupModal open={modals.vehicleModel} title="เลือกรุ่นรถ"
        columns={[{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อ' }]}
        data={models} onClose={() => setModal('vehicleModel', false)}
        onSelect={(row) => { set({ vehicle_model: String(row.model_code) }); setModal('vehicleModel', false); }}
      />
      <LookupModal open={modals.vehicleStyle} title="เลือกแบบรถ"
        columns={[{ key: 'style_code', label: 'รหัส' }, { key: 'style_name', label: 'ชื่อ' }]}
        data={styles} onClose={() => setModal('vehicleStyle', false)}
        onSelect={(row) => { set({ vehicle_style: String(row.style_code) }); setModal('vehicleStyle', false); }}
      />

      <LookupModal open={modals.color} title="เลือกสี"
        columns={[{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]}
        data={colors} onClose={() => setModal('color', false)}
        onSelect={(row) => { set({ color: String(row.color_code ?? '') }); setModal('color', false); }}
      />
      <LookupModal open={modals.size} title="เลือกขนาด (cc)"
        columns={[{ key: 'size_code', label: 'รหัส' }, { key: 'size_name', label: 'ขนาด (cc)' }]}
        data={sizes}
        onClose={() => setModal('size', false)}
        onSelect={(row) => { set({ size: String(row.size_code ?? '') }); setModal('size', false); }}
      />
      <LookupModal open={modals.vehicleStatus} title="เลือกสถานะรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={vehicleStatusOptions} onClose={() => setModal('vehicleStatus', false)}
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



      {newCustomerOpen && (
        <ModalFrame title="เพิ่มลูกค้าใหม่" onClose={() => setNewCustomerOpen(false)} maxWidth="full">
          <CustomerProfilePage isModal />
        </ModalFrame>
      )}
    </>
  );
};
