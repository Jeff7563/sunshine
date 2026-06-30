import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { StepFormLayout } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { TbClipboardCheck } from 'react-icons/tb';
import { useSetupBranch } from '../../../parameters/setup-organization/branch/hooks/useSetupBranch';
import { useStaffAssignment } from '@/features/sales/checker-site-visit/hooks';
import type { RiskLevel, ProductSalesRequest } from '@/features/sales/checker-site-visit/types';
import { Alert } from '@/utils/sweetalert';

import { useCreditApprovalForm } from '../hooks/useCreditApprovalForm';
import { CreditApprovalDetails } from '../components/CreditApprovalTabs/CreditApprovalDetails';
import { CreditApprovalFilterBar } from '../components/CreditApprovalTabs/CreditApprovalFilterBar';
import { CreditApprovalStatusPanel } from '../components/CreditApprovalTabs/CreditApprovalStatusPanel';
import { CreditApprovalFooter } from '../components/CreditApprovalTabs/CreditApprovalFooter';
import { CreditApprovalLookupModals } from '../components/CreditApprovalTabs/CreditApprovalLookupModals';
import { CREDIT_APPROVAL_TABS } from '../components/CreditApprovalTabs/constants';

const PAGE_TITLE = 'บันทึกอนุมัติใบคำขอสินเชื่อ';

export default function SalesInstallmentCreditApprovalPage() {
  const formState = useCreditApprovalForm();
  const location = useLocation();
  const { items: branches } = useSetupBranch();
  const activeBranches = branches.filter((b) => b.is_active);

  const request: ProductSalesRequest | undefined = location.state?.request;
  const backUrl = (location.state?.from as string | undefined) ?? '/sales/installment/dashboard';

  const [riskLevel, setRiskLevel] = useState<RiskLevel | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [saving, setSaving] = useState(false);
  const { eligibleStaff, eligibleBranches } = useStaffAssignment(riskLevel);

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: formState.isTransactionActive || Boolean(formState.editingId),
    onConfirmLeave: () => {
      formState.setIsTransactionActive(false);
      formState.resetForm();
    },
    backUrl,
  });

  const handleConfirmAssignment = async () => {
    if (!request) return;
    if (!riskLevel) {
      Alert.warning('กรุณาเลือกระดับความเสี่ยง', '');
      return;
    }
    if (!selectedStaffId) {
      Alert.warning(
        riskLevel === 'low' ? 'กรุณาเลือกสาขา' : 'กรุณาเลือกพนักงาน',
        '',
      );
      return;
    }
    setSaving(true);
    setSaving(false);
    await Alert.success('มอบหมายงานสำเร็จ', `มอบหมายงาน ${request.requestNo} เรียบร้อยแล้ว`);
  };

  useEffect(() => {
    if (request) formState.setActiveTab('result');
  }, [request, formState.setActiveTab]);

  const branchLookupData = activeBranches.map((b) => ({
    code: b.branch_code,
    name: b.branch_name,
  }));

  return (
    <StepFormLayout
      header={
        <SalesStickyFormHeader
          title="บันทึกผลการพิจารณาสินเชื่อ"
          icon={TbClipboardCheck}
          onBack={handleGoBack}
          onInquiry={() => navigate('/sales/installment/dashboard')}
          onCancel={handleGoBack}
          onNew={handleNew}
          newLabel="เพิ่มรายการใหม่"
          notifySave={{
            triggerId: 'btn-credit-approval-save',
            editingId,
            onCancel: handleGoBack,
            onSubmit: handleSave,
            formData,
          }}
          isNew={!editingId}
          saveLabel="บันทึกผลการอนุมัติ"
          docNo={(formData as any).requestDocNo || '--'}
          docLabel="เลขที่คำขอ"
          recorderName={formData.customerName || '-'}
          recordDate={formData.requestDate || '-'}
          leftActions={null}
          activeUsers={activeUsers}
        />
      }
    >
      <div className="flex flex-col gap-6 flex-1 min-w-0">
    <div className="relative min-h-0">
      <StepFormLayout
        header={
          <SalesStickyFormHeader
            title={PAGE_TITLE}
            icon={TbClipboardCheck}
            onBack={handleGoBack}
            onInquiry={() => formState.handleClose()}
            onCancel={handleGoBack}
            onNew={formState.handleNew}
            newLabel="เพิ่มรายการใหม่"
            onSave={formState.handleSave}
            isNew={!formState.editingId}
            saveLabel="บันทึกอนุมัติสินเชื่อ"
            docNo={formState.formData.creditRequestNo || '--'}
            docLabel="เลขที่ใบคำขอ"
          />
        }
      >
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="p-4 space-y-3 border-b border-zinc-100">
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_280px] gap-4">
              <CreditApprovalFilterBar
                filters={formState.filters}
                onChange={formState.setFilters}
                onSearch={formState.handleSearch}
                searching={formState.searching}
                onOpenModal={(key) => formState.setModal(key, true)}
              />
              <CreditApprovalStatusPanel
                value={formState.statusFilter}
                onChange={formState.setStatusFilter}
              />
            </div>
            <p className="text-xs text-red-500 font-medium">{formState.selectionHint}</p>
          </div>

          <div className="px-4 bg-white border-b border-zinc-100 flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <LineTabs
                tabs={CREDIT_APPROVAL_TABS.map((t) => ({ id: t.id, label: t.label }))}
                activeTab={formState.activeTab}
                onChange={(id) => formState.setActiveTab(id as any)}
                className="!z-10 !static !border-none !px-0 !pt-0"
              />
            </div>
          </div>

          <div className="p-4 flex-1 min-h-[360px]">
            <CreditApprovalDetails
              activeTab={formState.activeTab}
              formData={formState.formData}
              setFormData={formState.setFormData}
              listRows={formState.filteredRows}
              selectedRowId={formState.selectedRowId}
              onSelectRow={formState.selectRow}
              listLoading={formState.listLoading}
              resultPanelProps={{
                request,
                riskLevel,
                selectedStaffId,
                eligibleStaff,
                eligibleBranches,
                saving,
                onRiskChange: setRiskLevel,
                onSelectStaffId: setSelectedStaffId,
                onConfirmAssignment: handleConfirmAssignment,
              }}
            />
          </div>

          <CreditApprovalFooter
            onSave={formState.handleSave}
            onUnlock={formState.handleUnlock}
            onClose={formState.handleClose}
            canUnlock={formState.canUnlock}
          />
        </div>
      </StepFormLayout>

      <CreditApprovalLookupModals
        modals={formState.modals}
        setModal={formState.setModal}
        branchData={branchLookupData}
        customerData={formState.customerLookupData}
        creditRequestData={formState.allRows}
        onSelectBranch={(row) =>
          formState.setFilters({ branchCode: row.code, branchName: row.name })
        }
        onSelectCustomer={(row) =>
          formState.setFilters({ customerCode: row.code, customerName: row.name })
        }
        onSelectCreditRequest={(row) => {
          formState.setFilters({ creditRequestNo: row.creditRequestNo });
          formState.selectRow(row);
        }}
      />
    </div>
  );
}
