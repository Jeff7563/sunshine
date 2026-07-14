import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { TbClipboardCheck, TbCar, TbGift, TbPaperclip, TbUser } from 'react-icons/tb';
import { StepFormLayout } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { LookupModal } from '@/components/forms';
import { ModalFrame } from '@/components/ui/Modal';
import CustomerProfilePage from '@/features/parameters/setup-sell/customer-profile/pages/CustomerProfilePage';
import { Alert } from '@/utils/alerts/sweetalert';

import { FinancialTab } from '../components/tabs/FinancialTab';
import { ProductDetailsTab } from '../components/tabs/ProductDetailsTab';
import { AccessoriesTab } from '../components/tabs/AccessoriesTab';
import { AttachmentsTab } from '../components/tabs/AttachmentsTab';
import { HirerBuyerDetailModal } from '../components/HirerBuyerDetailModal';

import { useCashSalesForm } from '@/regionAPI/sl/sl_cash_sales/hooks/useCashSalesForm';
import { useCtmCustomers } from '@/regionAPI/ctm';
import { usePdProductBrand, usePdProductModel, usePdProductDesignStyle, usePdProductColor, usePdProductSize } from '@/regionAPI/pd';
import { useSalesBooking } from '@/regionAPI/sl/sl_sales_booking';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';
import { useVehicleMaster } from '@/regionAPI/st/st_stock_vehicle/queries';

export default function CashSalesForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const formStateFull = useCashSalesForm();
  const {
    isTransactionActive,
    editingId,
    formData,
    handleNew,
    handleSave,
    activeTab,
    setActiveTab,
    setField,
    modalOpen,
    setModalOpen,
    handleSetModalOpen,
    setIsTransactionActive,
    saveDraft,
    loadDraft,
  } = formStateFull;

  useEffect(() => {
    const draftId = searchParams.get('draftId');
    if (draftId) {
      loadDraft(draftId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [customerLookupOpen, setCustomerLookupOpen] = useState(false);

  const { data: customers } = useCtmCustomers();
  const { data: brands, refetch: loadBrands } = usePdProductBrand();
  const { data: models, refetch: loadModels } = usePdProductModel();
  const { data: styles, refetch: loadStyles } = usePdProductDesignStyle();
  const { data: colors, refetch: loadColors } = usePdProductColor();
  const { data: sizes, refetch: loadSizes } = usePdProductSize();
  const { items: bookings } = useSalesBooking();
  const { data: systemUsers, fetchUsers } = useSystemUsers();
  const { vehicles: tradeInVehicles } = useVehicleMaster();

  useEffect(() => {
    loadBrands();
    loadModels();
    loadStyles();
    loadColors();
    loadSizes();
    fetchUsers();
  }, [loadBrands, loadModels, loadStyles, loadColors, loadSizes, fetchUsers]);

  const customerOptions = (customers || []).map((c) => ({
    value: c.customerCode,
    label: `${c.customerCode} - ${c.fullName || `${c.namePrefix || ''}${c.firstName || ''} ${c.lastName || ''}`.trim()}`,
  }));
  const reservationOptions = bookings
    .filter((b) => b.booking_code)
    .map((b) => ({ value: b.booking_code, label: b.booking_code }));
  const approverOptions = (systemUsers || []).map((u: any) => ({
    value: u.username,
    label: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username,
  }));
  const tradeInOptions = (tradeInVehicles ?? []).map((v: any) => ({
    value: v.chassis_no,
    label: `${v.chassis_no} — ${v.brand_name || ''} ${v.model_name || ''}`.trim(),
  }));
  const [customerDetailOpen, setCustomerDetailOpen] = useState(false);
  const [newCustomerOpen, setNewCustomerOpen] = useState(false);

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      formStateFull.setIsTransactionActive(false);
      formStateFull.resetForm();
    },
    backUrl: '/sales/cash/dashboard',
  });

  const formState = { formData, setField };

  const tabs = [
    { id: 'financial', label: 'รายละเอียดผู้เช่าซื้อ', icon: TbUser },
    { id: 'product', label: 'รายละเอียดสินค้า', icon: TbCar },
    { id: 'accessories', label: 'ของแถม', icon: TbGift },
    { id: 'attachments', label: 'เอกสารแนบ', icon: TbPaperclip },
  ];

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'financial':
        return (
          <FinancialTab
            formState={formState}
            readOnly={false}
            setModalOpen={handleSetModalOpen}
            onCustomerLookup={() => setCustomerLookupOpen(true)}
            onCustomerDetail={() => setCustomerDetailOpen(true)}
            onNewCustomer={() => setNewCustomerOpen(true)}
            customerOptions={customerOptions}
            reservationOptions={reservationOptions}
            approverOptions={approverOptions}
            tradeInOptions={tradeInOptions}
          />
        );
      case 'product':
        return (
          <ProductDetailsTab
            formState={formState}
            setModalOpen={handleSetModalOpen}
            readOnly={false}
            brandOptions={(brands || []).map((b: any) => ({ value: b.name ?? b.brand_name, label: b.name ?? b.brand_name }))}
            modelOptions={(models || []).map((m: any) => ({ value: m.name ?? m.model_name, label: m.name ?? m.model_name }))}
            variantOptions={(styles || []).map((s: any) => ({ value: s.name ?? s.style_name, label: s.name ?? s.style_name }))}
            colorOptions={(colors || []).map((c: any) => ({ value: c.name ?? c.color_name, label: c.name ?? c.color_name }))}
            sizeOptions={(sizes || []).map((s: any) => ({ value: s.name ?? s.size_name, label: s.name ?? s.size_name }))}
          />
        );
      case 'accessories':
        return <AccessoriesTab formState={formState} readOnly={false} />;
      case 'attachments':
        return <AttachmentsTab formState={formState} readOnly={false} />;
      default:
        return null;
    }
  };

  return (
    <StepFormLayout
      header={
        <SalesStickyFormHeader
          title="บันทึกใบคำขอซื้อสด"
          icon={TbClipboardCheck}
          onBack={handleGoBack}
          onInquiry={() => navigate('/sales/cash/dashboard')}
          onCancel={handleGoBack}
          onNew={handleNew}
          newLabel="เพิ่มรายการใหม่"
          notifySave={{
            triggerId: 'btn-cash-sales-save',
            editingId,
            onCancel: handleGoBack,
            onSubmit: handleSave,
            onDraft: saveDraft,
            formData,
          }}
          isNew={!editingId}
          saveLabel="บันทึกข้อมูล"
          docNo={formData.cashRequestNo || formData.reservationNo || '--'}
          docLabel="เลขที่คำขอ"
          recorderName={formData.customerName || '-'}
          recordDate={'-'}
          leftActions={null}
        />
      }
    >
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
        <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <LineTabs
              tabs={tabs}
              activeTab={activeTab}
              onChange={(id) => setActiveTab(id as any)}
              className="!z-10 !static !border-none !px-0 !pt-0"
            />
          </div>
          <div className="flex items-center gap-3 pl-4 py-2 shrink-0 border-l border-zinc-100">
            <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic whitespace-nowrap">
              {editingId ? `Edit / ${formData.reservationNo}` : 'New Record'}
            </span>
          </div>
        </div>

        <div className="p-6">
          {renderActiveTab()}
        </div>
      </div>

      <LookupModal
        open={customerLookupOpen}
        title="ค้นหาลูกค้า"
        columns={[
          { key: 'customer_code', label: 'รหัสลูกค้า', width: '25%' },
          { key: 'full_name', label: 'ชื่อ-นามสกุล', width: '50%' },
          { key: 'phone_number_1', label: 'เบอร์โทร', width: '25%' },
        ]}
        data={customers?.map(c => ({
          ...c,
          // backend ส่งคีย์เป็น camelCase — ตารางข้างบนอ้าง customer_code/full_name จึงต้อง map ให้
          customer_code: c.customerCode,
          full_name: `${c.namePrefix || ''}${c.firstName || ''} ${c.lastName || ''}`.trim(),
        })) || []}
        onSelect={(row: any) => {
          setField('customerCode', row.customer_code);
          setField('customerId', row.customer_code);
          setField('customerName', row.full_name);
          setField('prefix', row.namePrefix || '');
          setField('firstName', row.firstName || '');
          setField('lastName', row.lastName || '');
          setField('idCard', row.citizen_card_no || row.cardNumber || '');
          setField('address', row.current_address || '');
          setField('contactAddress', row.current_address || '');
          setField('phone', row.phone_number_1 || '');
          setIsTransactionActive(true);
          setCustomerLookupOpen(false);
          Alert.success(
            'เลือกสำเร็จ',
            `นำข้อมูลคุณ ${row.full_name} เข้าฟอร์มแล้ว`,
          );
        }}
        onClose={() => setCustomerLookupOpen(false)}
      />

      <HirerBuyerDetailModal
        isOpen={customerDetailOpen}
        onClose={() => setCustomerDetailOpen(false)}
        formData={formData}
      />

      {newCustomerOpen && (
        <ModalFrame title="บันทึกลูกค้าใหม่" onClose={() => setNewCustomerOpen(false)} maxWidth="full">
          <CustomerProfilePage isModal />
        </ModalFrame>
      )}

      <LookupModal
        open={modalOpen.open}
        title={`ค้นหา ${modalOpen.field === 'brand' ? 'ยี่ห้อ' : modalOpen.field === 'model' ? 'รุ่น' : modalOpen.field === 'variant' ? 'แบบ' : modalOpen.field === 'color' ? 'สี' : modalOpen.field === 'size' ? 'ขนาด' : modalOpen.field}`}
        columns={
          modalOpen.field === 'brand'
            ? [{ key: 'brand_code', label: 'รหัส' }, { key: 'brand_name', label: 'ชื่อยี่ห้อ' }]
            : modalOpen.field === 'model'
            ? [{ key: 'model_code', label: 'รหัส' }, { key: 'model_name', label: 'ชื่อรุ่น' }]
            : modalOpen.field === 'variant'
            ? [{ key: 'style_code', label: 'รหัส' }, { key: 'style_name', label: 'ชื่อแบบ' }]
            : modalOpen.field === 'color'
            ? [{ key: 'color_code', label: 'รหัส' }, { key: 'color_name', label: 'ชื่อสี' }]
            : modalOpen.field === 'size'
            ? [{ key: 'size_code', label: 'รหัส' }, { key: 'size_name', label: 'ขนาด' }]
            : [{ key: 'code', label: 'รหัส' }, { key: 'name', label: 'ชื่อ' }]
        }
        data={
          modalOpen.field === 'brand'
            ? brands || []
            : modalOpen.field === 'model'
            ? models || []
            : modalOpen.field === 'variant'
            ? styles || []
            : modalOpen.field === 'color'
            ? colors || []
            : modalOpen.field === 'size'
            ? sizes || []
            : []
        }
        onSelect={(row: any) => {
          const selectedVal =
            modalOpen.field === 'brand'
              ? row.brand_name
              : modalOpen.field === 'model'
              ? row.model_name
              : modalOpen.field === 'variant'
              ? row.style_name
              : modalOpen.field === 'color'
              ? row.color_name
              : modalOpen.field === 'size'
              ? row.size_name
              : row.name || row.code;
          const targetField = modalOpen.field === 'size' ? 'cc' : modalOpen.field;
          setField(targetField, selectedVal);
          setModalOpen({ field: '', open: false });
        }}
        onClose={() => setModalOpen({ field: '', open: false })}
        lazy={false}
      />
    </StepFormLayout>
  );
}
