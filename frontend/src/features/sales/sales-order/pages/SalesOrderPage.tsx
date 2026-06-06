import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useSalesOrder } from '../hooks/useSalesOrder';
import { useSalesOrderForm } from '../hooks/useSalesOrderForm';
import { usePagination } from '../../../stock/hooks/usePagination';
import SalesOrderDashboard from '../components/SalesOrderDashboard';
import SalesOrderForm from '../components/SalesOrderForm';
import { OrderLookupModals } from '../components/SalesOrder/OrderLookupModals';
import { emptyAccessory } from '../mocks/SalesOrderPage.mock';
import { useSetupBranch } from '../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { formatDate } from '../../../stock/utils/formatDate';

const SalesOrderPage = () => {
  const navigate = useNavigate();
  const {
    formData,
    setField,
    resetForm,
    submitOrder,
    items,
    addItem,
    deleteItem,
    completeItem,
  } = useSalesOrder();

  const {
    viewMode,
    setViewMode,
    activeTab,
    setActiveTab,
    editingId,
    setEditingId,
    modals,
    setModal,
    customerDetailOpen,
    setCustomerDetailOpen,
    chassisDetailOpen,
    setChassisDetailOpen,
    cashPaymentOpen,
    setCashPaymentOpen,
    pricingDetailOpen,
    setPricingDetailOpen,
    cashPaymentRowIdx,
    setCashPaymentRowIdx,
  } = useSalesOrderForm();

  const [newAcc, setNewAcc] = React.useState({ ...emptyAccessory });
  const [searchTerm, setSearchTerm] = React.useState('');
  
  const { items: branches } = useSetupBranch();
  const activeBranches = branches.filter((b) => b.is_active);

  const filteredItems = useMemo(() =>
    items.filter((item) => {
      const q = searchTerm.toLowerCase();
      return (
        (item.order_code ?? '').toLowerCase().includes(q) ||
        (item.first_name ?? '').toLowerCase().includes(q) ||
        (item.last_name ?? '').toLowerCase().includes(q) ||
        (item.salesperson_code ?? '').toLowerCase().includes(q)
      );
    }),
    [items, searchTerm],
  );

  const { currentPage, pageSize, paginatedItems, setCurrentPage, setPageSize } = usePagination(filteredItems);

  const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') => Swal.fire({ title, text, icon });

  const resetAndGoForm = () => {
    resetForm();
    setNewAcc({ ...emptyAccessory });
    setViewMode('sales_form');
  };

  const handleNew = (isQuick = false) => {
    if (isQuick) { resetAndGoForm(); return; }
    Swal.fire({
      title: 'เริ่มรายการใหม่?',
      text: 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'ยืนยัน',
      cancelButtonText: 'ยกเลิก',
    }).then((r) => { if (r.isConfirmed) resetAndGoForm(); });
  };

  const handleEdit = (id: number) => {
    const item = (items as any[]).find((i: any) => i.id === id);
    if (!item) return;
    setEditingId(id);
    setViewMode('sales_form');
  };

  const handleSave = () => {
    if (!formData.contractDate) { fireOnTop('ข้อมูลไม่ครบ', 'กรุณาระบุวันทำสัญญา', 'warning'); return; }
    if (!formData.firstName || !formData.lastName) { fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลลูกค้า', 'warning'); return; }
    const payload = submitOrder();
    if (addItem) { addItem(payload); fireOnTop('สำเร็จ', 'บันทึกรายการขายสดเรียบร้อย', 'success'); }
    setViewMode('dashboard');
  };

  const handleDelete = async (id: number) => {
    const r = await Swal.fire({ title: 'ยืนยันการยกเลิก', text: 'ต้องการยกเลิกรายการขายสดนี้?', icon: 'warning', showCancelButton: true, confirmButtonText: 'ยกเลิก' });
    if (r.isConfirmed && deleteItem) { deleteItem(id); Swal.fire('ยกเลิกแล้ว', '', 'success'); }
  };

  const handleComplete = async (id: number) => {
    const r = await Swal.fire({ title: 'ยืนยันการปิดการขาย', text: 'ต้องการปิดรายการขายสดนี้?', icon: 'question', showCancelButton: true, confirmButtonText: 'ปิดการขาย' });
    if (r.isConfirmed && completeItem) { completeItem(id); Swal.fire('สำเร็จ', 'ปิดรายการขายสดเรียบร้อย', 'success'); }
  };

  const addAccessory = (source: 'internal' | 'external') => {
    if (!newAcc.code || !newAcc.name) { fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกรหัสและชื่ออุปกรณ์', 'warning'); return; }
    setField('accessories', [...(formData.accessories ?? []), { ...newAcc, id: Date.now(), source }]);
    setNewAcc({ ...emptyAccessory });
  };

  const removeAccessory = (id: number) =>
    setField('accessories', (formData.accessories ?? []).filter((a: any) => a.id !== id));

  // Calculated values
  const accessories = formData.accessories ?? [];
  const paymentItems = formData.paymentItems ?? [];
  const giftTotal = accessories.filter((a: any) => a.is_gift === 'Y').reduce((sum: number, a: any) => sum + (a.unit_price * a.quantity - a.discount), 0);
  const giftVat = giftTotal * 0.07;
  const nonGiftTotal = accessories.filter((a: any) => a.is_gift !== 'Y').reduce((sum: number, a: any) => sum + (a.unit_price * a.quantity - a.discount), 0);
  const totalWithGift = giftTotal + giftVat;
  const paidOnBehalf = accessories.filter((a: any) => a.source === 'external').reduce((sum: number, a: any) => sum + (a.unit_price * a.quantity - a.discount), 0);
  const accessoryTotal = accessories.reduce((sum: number, a: any) => sum + (a.unit_price * a.quantity - a.discount), 0);

  // Lookups
  const inquiryRows = filteredItems.map((item: any) => ({
    ...item,
    contract_date_display: formatDate(item.contractDate),
    full_name: item.customerName,
  }));

  const branchLookupData = activeBranches.map((b: any) => ({
    id: b.id, branch_code: b.branch_code ?? `BR-${b.id}`, branch_name: b.branch_name,
  }));

  const makeLookup = (key: string) =>
    Array.from(new Set((items as any[]).map((i: any) => i[key]).filter(Boolean))).map((v) => ({ [key]: v }));

  const bookingLookupData = makeLookup('bookingNo').map(v => ({ bookingNo: v.bookingNo }));
  const quotationLookupData = makeLookup('quotationNo').map(v => ({ quotationNo: v.quotationNo }));
  const chassisLookupData = makeLookup('chassisNo').map(v => ({ chassisNo: v.chassisNo }));
  const paymentMethodLookupData = makeLookup('paymentMethod').map(v => ({ paymentMethod: v.paymentMethod }));
  const salespersonLookupData = makeLookup('salespersonId').map(v => ({ salespersonId: v.salespersonId }));
  const salesActivityLookupData = makeLookup('salesActivity').map(v => ({ salesActivity: v.salesActivity }));
  const referrerLookupData = makeLookup('referrer').map(v => ({ referrer: v.referrer }));
  const prefixLookupData = makeLookup('prefix').map(v => ({ prefix: v.prefix }));
  const customerLookupData = Array.from(
    new Map((items as any[]).filter((i: any) => i.customerCode || i.customerName)
      .map((i: any) => [i.customerCode, { customerCode: i.customerCode, customerName: i.customerName }])
    ).values()
  );

  const hasCustomer = !!(formData as any).customerId || !!(formData as any).customer_id;

  return (
    <div className="relative min-h-0">
      {viewMode === 'sales_form' ? (
        <SalesOrderForm
          formData={formData}
          setField={setField}
          accessories={accessories}
          editingId={editingId}
          handleNew={handleNew}
          handleSave={handleSave}
          handleEdit={handleEdit}
          setViewMode={setViewMode}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          inquiryRows={inquiryRows}
          selectedOrderId={editingId}
          activeBranches={activeBranches}
          setModal={setModal}
          hasCustomer={hasCustomer}
          setCustomerDetailOpen={setCustomerDetailOpen}
          setChassisDetailOpen={setChassisDetailOpen}
          navigate={navigate}
          newAcc={newAcc}
          setNewAcc={setNewAcc}
          addAccessory={addAccessory}
          removeAccessory={removeAccessory}
          accessoryTotal={accessoryTotal}
          giftTotal={giftTotal}
          giftVat={giftVat}
          nonGiftTotal={nonGiftTotal}
          paidOnBehalf={paidOnBehalf}
          totalWithGift={totalWithGift}
          setPricingDetailOpen={setPricingDetailOpen}
          paymentItems={paymentItems}
          setCashPaymentRowIdx={setCashPaymentRowIdx}
          setCashPaymentOpen={setCashPaymentOpen}
        />
      ) : (
        <SalesOrderDashboard
          paginatedItems={paginatedItems}
          filteredItems={filteredItems}
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={filteredItems.length}
          setCurrentPage={setCurrentPage}
          setPageSize={setPageSize}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          handleNew={(open: boolean) => { if (open) resetAndGoForm(); else handleNew(false); }}
          handleEdit={(id: number) => handleEdit(id)}
          handleComplete={handleComplete}
          handleDelete={handleDelete}
        />
      )}

      <OrderLookupModals
        modals={modals} setModal={setModal} formData={formData} setField={setField}
        branchLookupData={branchLookupData} customerLookupData={customerLookupData}
        bookingLookupData={bookingLookupData} quotationLookupData={quotationLookupData}
        chassisLookupData={chassisLookupData} paymentMethodLookupData={paymentMethodLookupData}
        salespersonLookupData={salespersonLookupData} salesActivityLookupData={salesActivityLookupData}
        referrerLookupData={referrerLookupData} prefixLookupData={prefixLookupData}
        customerDetailOpen={customerDetailOpen} setCustomerDetailOpen={setCustomerDetailOpen}
        chassisDetailOpen={chassisDetailOpen} setChassisDetailOpen={setChassisDetailOpen}
        chassisDetailOpen={chassisDetailOpen} setChassisDetailOpen={setChassisDetailOpen}
        pricingDetailOpen={pricingDetailOpen} setPricingDetailOpen={setPricingDetailOpen}
        cashPaymentOpen={cashPaymentOpen} setCashPaymentOpen={setCashPaymentOpen}
        cashPaymentRowIdx={cashPaymentRowIdx} paymentItems={paymentItems}
      />
    </div>
  );
};

export default SalesOrderPage;
