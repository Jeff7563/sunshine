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
    items,
    addItem,
  } = useSalesOrder();

  const {
    activeTab,
    setActiveTab,
    editingId,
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
  
  const { items: branches } = useSetupBranch();
  const activeBranches = branches.filter((b) => b.is_active);

  const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') => Swal.fire({ title, text, icon });

  const resetAndGoForm = () => {
    resetForm();
    setNewAcc({ ...emptyAccessory });
  };

  const handleNew = () => {
      resetAndGoForm();
  };

  const handleSave = () => {
    if (!formData.contractDate) { fireOnTop('ข้อมูลไม่ครบ', 'กรุณาระบุวันทำสัญญา', 'warning'); return; }
    if (!formData.firstName || !formData.lastName) { fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลลูกค้า', 'warning'); return; }
    const payload = submitOrder();
    if (addItem) { addItem(payload); fireOnTop('สำเร็จ', 'บันทึกรายการขายสดเรียบร้อย', 'success'); }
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
        <SalesOrderForm
          formData={formData}
          setField={setField}
          accessories={accessories}
          editingId={editingId}
          handleNew={handleNew}
          handleSave={handleSave}
          handleEdit={handleNew}
          setViewMode={() => {}}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          inquiryRows={[]}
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

      <OrderLookupModals
        modals={modals} setModal={setModal} formData={formData} setField={setField}
        branchLookupData={branchLookupData} customerLookupData={customerLookupData}
        bookingLookupData={bookingLookupData} quotationLookupData={quotationLookupData}
        chassisLookupData={chassisLookupData} paymentMethodLookupData={paymentMethodLookupData}
        salespersonLookupData={salespersonLookupData} salesActivityLookupData={salesActivityLookupData}
        referrerLookupData={referrerLookupData} prefixLookupData={prefixLookupData}
        customerDetailOpen={customerDetailOpen} setCustomerDetailOpen={setCustomerDetailOpen}
        chassisDetailOpen={chassisDetailOpen} setChassisDetailOpen={setChassisDetailOpen}
        pricingDetailOpen={pricingDetailOpen} setPricingDetailOpen={setPricingDetailOpen}
        cashPaymentOpen={cashPaymentOpen} setCashPaymentOpen={setCashPaymentOpen}
        cashPaymentRowIdx={cashPaymentRowIdx} paymentItems={paymentItems}
      />
    </div>
  );
};

export default SalesOrderPage;
