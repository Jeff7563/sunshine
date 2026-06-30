import { usePresence } from '@/regionAPI/presence/hook';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { Alert } from '@/utils/sweetalert';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useDocumentGenerator } from '@/features/parameters/setup-document/setup-number/hooks/useDocumentGenerator';
import { TbCurrencyBaht, TbUser } from 'react-icons/tb';
import { ScrollToTop, StepFormLayout, InquiryButton } from '@/components';
import {
  StockStickyFormHeader,
  ActionSpeedDial,
  VoidModal,
  VoidInformationBanner,
} from '@/features/stock/components';
import { useStockCostForm } from '../hooks/useStockCostForm';
import CostInformationForm from '../components/CostInformationForm';
import CostVehicleForm from '../components/CostVehicleForm';
import CostLookupModals from '../components/CostLookupModals';
import NotifySave from '@/components/notifysave/NotifySave';
import type { BranchItem } from '../../../types';

const formatMetaDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
};

const StockCostPage = () => {
  const auth = useAuth();
  const account = auth?.account;
  const userName = account ? `${account.acc_fname} ${account.acc_lname}` : 'แอดมินระบบ';

  const location = useLocation();
  const navigate = useNavigate();

  const {
    items,
    formData,
    setFormData,
    vehicleList,
    setVehicleList,
    branches,
    uiEmployees,
    isFormOpen,
    setIsFormOpen,
    modals,
    setModalOpen,
    editingId,
    handleEdit,
    requestCancel,
    handleSave,
    resetForm,
    handleLookupReceive,
    creditorOptions,
    receiveItems,
    dueDate,
    amountBeforeTaxValue,
    vatAmountValue,
    totalAmountIncTaxValue,
  } = useStockCostForm();

  const presenceUserName = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim() ||
      account.acc_user ||
      'User'
    : 'User';

  const presenceDocId = formData.cost_code || formData.receive_ref_no || 'stock-cost-new';

  const { users: activeUsers } = usePresence(
    presenceUserName,
    presenceDocId,
    account?.branch_name || 'Sunshine',
    account?.department || 'ไม่ระบุแผนก',
  );

  const { generateDocumentNumber } = useDocumentGenerator();

  useEffect(() => {
    setIsFormOpen(true);
    if (location.state?.editItem) {
      handleEdit(location.state.editItem);
      window.history.replaceState({}, document.title);
    } else {
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isTransactionActive = isFormOpen && Boolean(formData.cost_code || editingId);

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive,
    onConfirmLeave: () => {
      setIsFormOpen(false);
      resetForm();
    },
    backUrl: '/stock/cost/history',
  });

  const handleNew = (isQuickAction = false) => {
    const startNew = () => {
      resetForm();
      setIsFormOpen(true);
    };

    if (isTransactionActive || editingId) {
      Alert.confirm(
        'ยกเลิกรายการ?',
        'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด',
      ).then((result) => {
        if (result.isConfirmed) {
          resetForm();
        }
      });
      return;
    }

    if (isQuickAction) {
      startNew();
    }
  };

  const handleSaveRedirect = () => {
    if (!formData.receive_ref_no || !formData.branch_id) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุเอกสารอ้างอิงและสาขา');
      return;
    }
    if (vehicleList.length === 0) {
      Alert.warning('ข้อมูลไม่ครบถ้วน', 'ต้องมีรายการรถอย่างน้อย 1 รายการ');
      return;
    }
    handleSave();
    navigate('/stock/cost/history');
  };

  const [itemToVoid, setItemToVoid] = useState<number | null>(null);

  const handleOpenVoidModal = (id: number) => {
    setItemToVoid(id);
    setModalOpen('void', true);
  };

  const handleConfirmVoid = (reason: string) => {
    if (itemToVoid) {
      requestCancel(itemToVoid, reason);
      setModalOpen('void', false);
      setItemToVoid(null);
      Alert.success('ยกเลิกรายการสำเร็จ');
    }
  };

  useEffect(() => {
    if (isFormOpen && !editingId && !formData.cost_code) {
      const defaultBranchId = formData.branch_id || account?.branch_id || branches[0]?.id;
      const newCode = generateDocumentNumber('CST');
      setFormData((prev) => ({
        ...prev,
        cost_code: newCode,
        branch_id: defaultBranchId || 0,
      }));
    }
  }, [
    isFormOpen,
    editingId,
    formData.cost_code,
    formData.branch_id,
    branches,
    generateDocumentNumber,
    setFormData,
    account?.branch_id,
    account?.branch_code,
  ]);

  const savedItem = editingId ? items.find((i) => i.id === editingId) : null;
  const isCancelled = savedItem ? savedItem.status === 'cancelled' : false;
  const isReadOnly = isCancelled || formData.status !== 'pending';

  const handleVehicleCostChange = (id: number, val: number) => {
    setVehicleList((prev) =>
      prev.map((v) => (v.id === id ? { ...v, cost_price: val } : v)),
    );
  };

  return (
    <div className="relative min-h-0">
      <StepFormLayout
        header={
          <StockStickyFormHeader topOffset="top-0"
            title="บันทึกต้นทุนสินค้ารับ"
            icon={TbCurrencyBaht}
            onBack={handleGoBack}
            onCancel={handleGoBack}
            onSave={isCancelled || isReadOnly ? undefined : () => document.getElementById('notifysave-submit-btn')?.click()}
            onNew={() => handleNew(true)}
            onVoid={
              !editingId || isCancelled
                ? undefined
                : () => handleOpenVoidModal(editingId)
            }
            voidLabel="ยกเลิกเอกสาร"
            recorderName={formData.created_by || userName || '-'}
            recordDate={formatMetaDate(formData.created_date) || '-'}
            docNo={formData.cost_code || '--'}
            docLabel="Cost ID"
            saveLabel="บันทึกข้อมูล"
            newLabel="เพิ่มรายการใหม่"
            activeUsers={activeUsers}
            leftActions={
              <InquiryButton
                title="สอบถามเอกสารต้นทุน"
                columns={[
                  { key: 'cost_code', label: 'เลขที่ต้นทุน' },
                  { key: 'receive_ref_no', label: 'เลขใบรับ' },
                  { key: 'creditor_name', label: 'ผู้จำหน่าย' },
                  { key: 'delivery_no', label: 'เลขใบส่ง' },
                  { key: 'chassis_list', label: 'เลขตัวถัง' },
                ]}
                data={items.map((i: any) => ({
                  ...i,
                  chassis_list: i.vehicles?.map((v: any) => v.chassis_no).filter(Boolean).join(', ') || '-'
                }))}
                onSelect={handleEdit}
              />
            }
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="p-4">
            <div className="min-h-[500px] flex flex-col gap-8">
              {isCancelled && savedItem && (
                <div>
                  <VoidInformationBanner
                    reason={savedItem.cancel_reason || formData.cancel_reason}
                    cancelledBy={savedItem.cancelled_by || formData.cancelled_by || 'System'}
                    recordDate={savedItem.cancelled_date || formData.cancelled_date}
                  />
                </div>
              )}

              <CostInformationForm
                formData={formData}
                setFormData={setFormData}
                branches={branches as Record<string, any>[]}
                uiEmployees={uiEmployees as Record<string, any>[]}
                creditorOptions={creditorOptions as Record<string, any>[]}
                openReceiveModal={() => setModalOpen('receive', true)}
                setBranchModalOpen={() => setModalOpen('branch', true)}
                setEmployeeModalOpen={() => setModalOpen('employee', true)}
                setCreditorModalOpen={() => setModalOpen('creditor', true)}
                dueDate={dueDate as string}
                isReadOnly={isReadOnly}
              />

              <CostVehicleForm
                embedded
                vehicleList={vehicleList}
                setVehicleList={setVehicleList}
                vatRate={formData.vat_rate}
                isReadOnly={isReadOnly}
                handleVehicleCostChange={handleVehicleCostChange}
                amountBeforeTaxValue={amountBeforeTaxValue}
                vatAmountValue={vatAmountValue}
                totalAmountIncTaxValue={totalAmountIncTaxValue}
              />
              
              {!isCancelled && !isReadOnly && (
                 <NotifySave 
                    hideButtons={true}
                    editingId={editingId} 
                    onCancel={handleGoBack} 
                    onSubmit={handleSaveRedirect} 
                    onBeforeSubmit={() => ({
                      'เลขที่บันทึกต้นทุน': formData.cost_code || 'รายการใหม่',
                      'อ้างอิงเลขรับรถ': formData.receive_ref_no || '-',
                      'วันที่บันทึก': formData.record_date || '-',
                      'ผู้จำหน่าย (เจ้าหนี้)': formData.creditor_name || '-',
                      'พนักงานผู้รับรถ': (uiEmployees?.find(e => e.id === Number(formData.receiver_id)) as any)?.name || formData.receiver_id || '-',
                      'ใบกำกับภาษี': formData.tax_invoice_no || '-',
                      'วันที่ใบกำกับ': formData.tax_invoice_date || '-',
                      'ใบส่งของ': formData.delivery_no || '-',
                      'จำนวนรถ (คัน)': `${vehicleList?.length || 0} คัน`,
                      'จำนวนเงินรวม (ก่อนภาษี)': `${Number(formData.amount_before_tax || 0).toLocaleString()} บาท`,
                      'ภาษีมูลค่าเพิ่ม': `${Number(formData.vat_amount || 0).toLocaleString()} บาท`,
                      'จำนวนเงินรวมทั้งสิ้น': `${Number(formData.total_amount_inc_tax || 0).toLocaleString()} บาท`
                    })}
                    formData={formData} 
                 />
              )}
            </div>
          </div>
        </div>

        {/* Recorder Info Card */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex items-center justify-between mt-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center text-primary-600 border border-primary-100">
              <TbUser size={24} />
            </div>
            <div>
              <div className="text-sm text-gray-500 font-medium">ผู้ทำรายการ (พนักงานที่ล็อกอิน)</div>
              <div className="text-base font-bold text-gray-900">{formData.created_by || userName || '-'}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500 font-medium">วัน-เวลาที่บันทึกข้อมูล</div>
            <div className="text-base font-semibold text-gray-900">{formatMetaDate(formData.created_date) || '-'}</div>
          </div>
        </div>
      </StepFormLayout>

      <CostLookupModals
        branchModalOpen={modals.branch}
        onCloseBranch={() => setModalOpen('branch', false)}
        activeBranches={branches.filter((b: BranchItem) => b.is_active)}
        onSelectBranch={(b: Record<string, any>) => {
          setFormData((p) => ({ ...p, branch_id: Number(b.branch_id ?? b.id) }));
          setModalOpen('branch', false);
        }}
        employeeModalOpen={modals.employee}
        onCloseEmployee={() => setModalOpen('employee', false)}
        uiEmployees={uiEmployees as Record<string, any>[]}
        onSelectEmployee={(row: Record<string, any>) => {
          setFormData((p) => ({ ...p, receiver_id: row.employee_code }));
          setModalOpen('employee', false);
        }}
        creditorModalOpen={modals.creditor}
        onCloseCreditor={() => setModalOpen('creditor', false)}
        creditorOptions={creditorOptions as Record<string, any>[]}
        onSelectCreditor={(row: Record<string, any>) => {
          setFormData((p) => ({
            ...p,
            creditor_name: String(row.creditor_name ?? ''),
            supplier_id: String(row.creditor_code ?? ''),
          }));
          setModalOpen('creditor', false);
        }}
        receiveModalOpen={modals.receive}
        onCloseReceive={() => setModalOpen('receive', false)}
        receiveItems={receiveItems}
        onSelectReceive={(row: Record<string, any>) => {
          handleLookupReceive(row.receive_id);
          setModalOpen('receive', false);
        }}
      />

      <VoidModal
        open={modals.void}
        onClose={() => setModalOpen('void', false)}
        onConfirm={handleConfirmVoid}
        title="ยกเลิกบันทึกต้นทุน"
        docNo={items.find((i) => i.id === itemToVoid)?.cost_code || '--'}
        docType="ใบบันทึกต้นทุนมอเตอร์ไซค์"
        requestedBy={userName}
        voidDate={new Date().toLocaleDateString('th-TH')}
      />

      <ScrollToTop />
      <ActionSpeedDial
        actions={['receipt']}
        onAction={(action) => {
          if (action === 'receipt') {
            Alert.info(
              'กำลังเตรียมใบรับสินค้า...',
              'ระบบกำลังประมวลผลเอกสารเพื่อดาวน์โหลด',
            );
          }
        }}
      />
    </div>
  );
};

export default StockCostPage;
