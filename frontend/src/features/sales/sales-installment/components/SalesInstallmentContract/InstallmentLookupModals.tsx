import { LookupModal } from '../../../../stock/components';
import { PREFIX_OPTIONS, PRODUCT_TYPE_OPTIONS, VEHICLE_STATUS_OPTIONS, FINANCE_COMPANY_OPTIONS, LEASE_TERM_OPTIONS } from '../../pages/SalesInstallmentContractPage';

export const InstallmentLookupModals = ({
  modals, setModal, set, customerLookupData, bookingLookupData, quotationLookupData, creditLookupData,
  salespersonLookupData, financeStaffLookupData, activeBranches
}: any) => {
  return (
    <>
      <LookupModal
        open={modals.chassis} title="เลือกเลขตัวถัง"
        columns={[{ key: 'chassisNo', label: 'เลขตัวถัง' }]}
        data={[]}
        onClose={() => setModal('chassis', false)}
        onSelect={(row) => { set({ chassisNo: String(row.chassisNo ?? '') }); setModal('chassis', false); }}
      />
      <LookupModal
        open={modals.branch} title="เลือกสาขา"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }]}
        data={activeBranches.map((b: any) => ({ branch_id: b.branch_id, branch_code: b.branch_code ?? `BR-${b.branch_id}`, branch_name: b.branch_name }))}
        onClose={() => setModal('branch', false)}
        onSelect={(row) => { set({ branch_id: Number(row.branch_id ?? 0) }); setModal('branch', false); }}
      />
      <LookupModal
        open={modals.customer} title="เลือกลูกค้า"
        columns={[{ key: 'customer_id', label: 'รหัสลูกค้า' }, { key: 'full_name', label: 'ชื่อ-นามสกุล' }, { key: 'phone', label: 'โทรศัพท์' }]}
        data={customerLookupData}
        onClose={() => setModal('customer', false)}
        onSelect={(row) => { set({ customer_id: String(row.customer_id ?? '') }); setModal('customer', false); }}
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
        columns={[{ key: 'code', label: 'คำนำหน้า' }, { key: 'name', label: 'รายละเอียด' }]}
        data={PREFIX_OPTIONS}
        onClose={() => setModal('prefix', false)}
        onSelect={(row) => { set({ prefix: String(row.code ?? '') }); setModal('prefix', false); }}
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
        data={FINANCE_COMPANY_OPTIONS}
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
        data={PRODUCT_TYPE_OPTIONS}
        onClose={() => setModal('productType', false)}
        onSelect={(row) => { set({ product_type: String(row.code) }); setModal('productType', false); }}
      />
      <LookupModal
        open={modals.vehicleStatus} title="เลือกสถานะรถ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]}
        data={VEHICLE_STATUS_OPTIONS}
        onClose={() => setModal('vehicleStatus', false)}
        onSelect={(row) => { set({ vehicle_status: String(row.code) }); setModal('vehicleStatus', false); }}
      />
      <LookupModal
        open={modals.collectionZone} title="เลือกโซนเก็บเงิน"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อโซน' }]}
        data={[]}
        onClose={() => setModal('collectionZone', false)}
        onSelect={(row) => {
          set({ collection_zone_code: String(row.code ?? ''), collection_zone_name: String(row.name ?? '') });
          setModal('collectionZone', false);
        }}
      />
      <LookupModal
        open={modals.collector} title="เลือกพนักงานเก็บเงิน"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ-สกุล' }]}
        data={[]}
        onClose={() => setModal('collector', false)}
        onSelect={(row) => {
          set({ collector_code: String(row.code ?? ''), collector_name: String(row.name ?? '') });
          setModal('collector', false);
        }}
      />
      <LookupModal
        open={modals.inspector} title="เลือกผู้ตรวจสอบ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ-สกุล' }]}
        data={[]}
        onClose={() => setModal('inspector', false)}
        onSelect={(row) => {
          set({ inspector_code: String(row.code ?? ''), inspector_name: String(row.name ?? '') });
          setModal('inspector', false);
        }}
      />
      <LookupModal
        open={modals.salesActivity} title="เลือกกิจกรรมการขาย"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อกิจกรรม' }]}
        data={[]}
        onClose={() => setModal('salesActivity', false)}
        onSelect={(row) => {
          set({ sales_activity_code: String(row.code ?? ''), sales_activity_name: String(row.name ?? '') });
          setModal('salesActivity', false);
        }}
      />
      <LookupModal
        open={modals.paymentMethod}
        title="เลือกวิธีชำระเงิน"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'วิธีชำระ' }]}
        data={[
          { code: 'CASH', name: 'เงินสด' },
          { code: 'TRANSFER', name: 'โอนเงิน' },
          { code: 'CHEQUE', name: 'เช็ค' },
        ]}
        onClose={() => setModal('paymentMethod', false)}
        onSelect={(row) => {
          set({ payment_method: String(row.name ?? row.code ?? '') });
          setModal('paymentMethod', false);
        }}
      />
      <LookupModal
        open={modals.referrer}
        title="เลือกผู้แนะนำการซื้อ"
        columns={[{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อผู้แนะนำ' }]}
        data={[]}
        onClose={() => setModal('referrer', false)}
        onSelect={(row) => {
          set({ referrer_name: String(row.name ?? row.code ?? '') });
          setModal('referrer', false);
        }}
      />
    </>
  );
};
