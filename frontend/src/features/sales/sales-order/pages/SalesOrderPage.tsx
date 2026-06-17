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
import { createPortal } from 'react-dom';
import { ModalFrame } from '@/components/ui/Modal';
import CustomerProfilePage from '@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage';

import { useLeaveConfirmation } from '@/hooks/useLeaveConfirmation';
import { StickyFormHeader, StepFormLayout } from '@/components';
import { Alert } from '@/utils/sweetalert';
import { TbReceipt2, TbUser, TbShield, TbReportMoney, TbGift, TbCurrencyBaht, TbPlus, TbX } from 'react-icons/tb';
import { InquiryButton } from '@/components/forms';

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
    isTransactionActive,
    setIsTransactionActive,
  } = useSalesOrderForm();

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      setIsTransactionActive(false);
      resetAndGoForm();
    },
    backUrl: '/sales/order'
  });

  const [newAcc, setNewAcc] = React.useState({ ...emptyAccessory });
  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = React.useState(false);
  
  const { items: branches } = useSetupBranch();
  const activeBranches = branches.filter((b) => b.is_active);

  const fireOnTop = (title: string, text: string, icon: 'warning' | 'success') => Swal.fire({ title, text, icon });

  const resetAndGoForm = () => {
    resetForm();
    setNewAcc({ ...emptyAccessory });
    setIsTransactionActive(false);
  };

  const handleNew = () => {
    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด', 'warning')
        .then((r) => {
          if (r.isConfirmed) {
            resetAndGoForm();
            setActiveTab('customer');
          }
        });
      return;
    }
    resetAndGoForm();
    setActiveTab('customer');
    setIsTransactionActive(true);
  };

  const handleSave = async () => {
    if (!formData.contractDate) { fireOnTop('ข้อมูลไม่ครบ', 'กรุณาระบุวันทำสัญญา', 'warning'); return; }
    if (!formData.firstName || !formData.lastName) { fireOnTop('ข้อมูลไม่ครบ', 'กรุณากรอกชื่อ-นามสกุลลูกค้า', 'warning'); return; }
    
    const { showSalesConfirmAlert } = await import('@/utils/salesConfirmAlert.tsx');

    const headerFields = [
      { label: 'สาขา', value: formData.branchCode || formData.branchName || '-' },
      { label: 'วันที่ทำสัญญา', value: formData.contractDate || '-' },
      { label: 'พนักงานขาย', value: formData.salespersonName || formData.salespersonId || '-' },
      { label: 'อ้างอิงใบจอง', value: formData.bookingNo || '-' },
      { label: 'ชื่อ-นามสกุลลูกค้า', value: `${formData.firstName || ''} ${formData.lastName || ''}` },
      { label: 'เบอร์โทรศัพท์', value: formData.phone || '-' },
      { label: 'เลขตัวถัง', value: formData.chassisNo || '-' },
      { label: 'ประเภทการขาย', value: formData.paymentMethod || '-' }
    ];

    const tables = [];
    if (formData.accessories && formData.accessories.length > 0) {
      tables.push({
        title: 'รายการอุปกรณ์/ของแถม',
        columns: [
          { header: 'ชื่ออุปกรณ์', accessor: 'name' },
          { header: 'ประเภท', accessor: 'is_gift_text' },
          { header: 'จำนวน', accessor: 'quantity', align: 'right' as const },
          { header: 'ราคารวม', accessor: 'total_price', align: 'right' as const }
        ],
        data: formData.accessories.map((a: any) => ({
          ...a,
          is_gift_text: a.is_gift === 'Y' ? 'ของแถม' : 'ซื้อเพิ่ม',
          total_price: ((a.unit_price || 0) * (a.quantity || 1) - (a.discount || 0)).toLocaleString('th-TH')
        }))
      });
    }

    const summaryItems = [
      { label: 'มูลค่าของแถม', value: giftTotal },
      { label: 'ยอดรวมอุปกรณ์ (ซื้อเพิ่ม)', value: nonGiftTotal },
      { label: 'ยอดรวมทั้งสิ้น', value: accessoryTotal, isTotal: true, colorClass: 'text-primary-600' }
    ];

    const result = await showSalesConfirmAlert({
      title: 'ยืนยันบันทึกใบสั่งขาย',
      headerTitle: 'ข้อมูลใบสั่งขาย',
      headerFields,
      tables,
      summaryItems,
      note: 'กรุณาตรวจสอบความถูกต้องของข้อมูลลูกค้าและการสั่งซื้อก่อนยืนยันบันทึก'
    });

    if (result.isConfirmed) {
      fireOnTop('สำเร็จ', 'บันทึกรายการขายเรียบร้อย', 'success');
      resetAndGoForm();
      navigate('/sales/order');
    }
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

  const tabs = [
    { id: 'customer', label: 'ผู้ซื้อและสินค้า', icon: TbUser },
    { id: 'accessories', label: 'อุปกรณ์ & ของแถม', icon: TbGift, badge: accessories?.length || 0 },
    { id: 'pricing', label: 'ราคาสินค้า', icon: TbCurrencyBaht },
    { id: 'insurance', label: 'แถม พรบ ประกัน', icon: TbShield },
    { id: 'payment', label: 'สรุปรายการเก็บเงิน', icon: TbReportMoney, badge: paymentItems?.length || 0 }
  ];

  const stepItems = tabs.map(t => ({
    id: t.id,
    title: t.label,
    subtitle: '',
    isActive: activeTab === t.id,
    onClick: () => setActiveTab(t.id as any)
  }));

  const CurrentIcon = tabs.find(t => t.id === activeTab)?.icon || TbReceipt2;

  const tools = (
    <div className="flex items-center">
      <InquiryButton
        title="สอบถามใบสั่งขาย"
        columns={[
          { key: 'saleDocumentNo', label: 'เลขที่เอกสาร', width: '180px' },
          { key: 'contract_date_display', label: 'วันทำสัญญา', width: '140px' },
          { key: 'full_name', label: 'ชื่อลูกค้า' },
          { key: 'productCode', label: 'รหัสสินค้า' },
        ]}
        data={[]}
        selectedRowId={editingId}
        selectOnRowClick
        onSelect={(row) => {}}
        customTrigger={(onClick) => (
          <button
            type="button"
            onClick={onClick}
            className="flex items-center gap-2 h-10 px-4 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all text-xs font-semibold text-zinc-700 cursor-pointer"
          >
            สอบถามใบสั่งขาย
          </button>
        )}
      />
    </div>
  );

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="บันทึกใบสั่งขาย"
          icon={TbReceipt2}
          onBack={handleGoBack}
          onSave={handleSave}
          onNew={handleNew}
          isNew={!editingId}
          newLabel={(isTransactionActive || editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          newIcon={(isTransactionActive || editingId) ? TbX : TbPlus}
          saveLabel="บันทึกข้อมูล"
          docNo={formData.saleDocumentNo || '--'}
          docLabel="เลขที่เอกสาร"
          recorderName={formData.created_by || '-'}
          recordDate={formData.booking_date || '-'}
          leftActions={null}
        />
      }
      steps={stepItems}
      tools={tools}
    >
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        {(!isTransactionActive && !editingId) && (
           <div 
              className="absolute inset-0 z-50 bg-white/30 cursor-pointer"
              onClick={() => Alert.info('แจ้งเตือน', 'กรุณากดปุ่ม "เริ่มรายการใหม่" เพื่อเริ่มทำรายการ')}
           />
        )}
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-zinc-800">
            <CurrentIcon className="text-primary-500 w-6 h-6" /> 
            <h2 className="text-lg font-bold">{tabs.find(t => t.id === activeTab)?.label}</h2>
          </div>
          <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic">
            {editingId ? `Edit / ${formData.saleDocumentNo}` : 'New Record'}
          </span>
        </div>

        <div className="p-6">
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
            onNewCustomerClick={() => setIsNewCustomerModalOpen(true)}
          />
        </div>
      </div>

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

      {isNewCustomerModalOpen && createPortal(
        <ModalFrame
          title="บันทึกโปรไฟล์ลูกค้าใหม่"
          subtitle="กรอกข้อมูลลูกค้าใหม่ เมื่อบันทึกเสร็จแล้ว กดปิดเพื่อกลับมายังหน้าขาย"
          maxWidth="full"
          onClose={() => setIsNewCustomerModalOpen(false)}
        >
          <CustomerProfilePage isModal={true} />
        </ModalFrame>,
        document.body
      )}
    </StepFormLayout>
  );
};

export default SalesOrderPage;