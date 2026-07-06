import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { StepFormLayout, Button } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { LineTabs } from '@/components/navigation/LineTabs';
import { 
  TbClipboardCheck, 
  TbPlus, 
  TbX
} from 'react-icons/tb';
import { Alert } from '@/utils/alerts/sweetalert';
import { useCreditApprovalForm } from '@/regionAPI/sl/sl_sales_installment/hooks/useCreditApprovalForm';
import { CreditApprovalDetails } from '../components/CreditApprovalTabs/CreditApprovalDetails';
import { CREDIT_APPROVAL_TABS } from '@/regionAPI/sl/sl_sales_installment/constants/creditApprovalTabs';
import { useStaffAssignment } from '@/regionAPI/sl/sl_checker_site_visit/hooks';

import type { RiskLevel, ProductSalesRequest } from '@/regionAPI/sl/sl_checker_site_visit/types';
import { checkerStore } from '@/regionAPI/sl/sl_checker_site_visit/store';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { usePresence } from '@/regionAPI/presence/hook';

export default function SalesInstallmentCreditApprovalPage() {
  const formState = useCreditApprovalForm();
  const location = useLocation();
  const navigate = useNavigate();
  const backUrl = (location.state?.from as string | undefined) ?? '/sales/installment/dashboard';

  const { account } = useAuth();
  const currentUser = account
    ? `${account.acc_fname || ''} ${account.acc_lname || ''}`.trim()
    : (localStorage.getItem('userName') || localStorage.getItem('user_name') || 'ผู้ใช้งาน');
  const pageKey = typeof window !== 'undefined' ? window.location.pathname : 'sales-installment-credit-approval';
  const { users: activeUsers, setMyStatus } = usePresence(
    currentUser,
    pageKey,
    account?.branch_name || 'Sunshine',
    account?.department || 'ไม่ระบุแผนก'
  );
  const request: ProductSalesRequest | undefined = location.state?.request;

  const [riskLevel, setRiskLevel] = useState<RiskLevel | null>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string>("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (saving) {
      setMyStatus('saving');
    } else if (formState.isTransactionActive || formState.editingId) {
      setMyStatus('editing');
    } else {
      setMyStatus('viewing');
    }
  }, [saving, formState.isTransactionActive, formState.editingId, setMyStatus]);

  const { eligibleStaff, eligibleBranches } = useStaffAssignment(riskLevel);

  const handleRiskChange = (level: RiskLevel) => {
    setRiskLevel(level);
    setSelectedStaffId("");
  };

  const handleConfirm = async () => {
    if (!request) return;
    if (!riskLevel) {
      Alert.warning("กรุณาเลือกระดับความเสี่ยง", "");
      return;
    }
    if (!selectedStaffId) {
      Alert.warning(riskLevel === 'low' ? 'กรุณาเลือกสาขา' : 'กรุณาเลือกพนักงาน', riskLevel === 'low' ? 'เลือกสาขาที่จะมอบหมายงาน' : 'เลือกพนักงานที่จะมอบหมายงาน');
      return;
    }
    setSaving(true);
    
    let assignId = '';
    let assignName = '';

    if (riskLevel === 'low') {
      assignId = `BR-${selectedStaffId}`;
      assignName = selectedStaffId;
    } else {
      const staff = (eligibleStaff as any[]).find((s: any) => s.id === selectedStaffId);
      assignId = staff?.id ?? selectedStaffId;
      assignName = staff ? `${staff.name} (Checker)` : selectedStaffId;
    }

    try {
      const list = checkerStore.getRequests();
      const updated = list.map((r) =>
        r.id === request.id
          ? {
              ...r,
              status: "pending_visit" as const,
              riskLevel,
              assignedTo: assignId,
              assignedToName: assignName,
              assignedDate: new Date().toISOString().split("T")[0],
            }
          : r,
      );
      checkerStore.setRequests(updated);

      const tasks = checkerStore.getTasks();
      checkerStore.setTasks([
        ...tasks,
        {
          ...request,
          status: "pending_visit",
          riskLevel,
          assignedTo: assignId,
          assignedToName: assignName,
          assignedDate: new Date().toISOString().split("T")[0],
        },
      ]);
    } catch (e) {
      console.error("Failed to assign task", e);
    }
    
    setSaving(false);
    await Alert.success(
      "มอบหมายงานสำเร็จ",
      `มอบหมายงาน ${request.requestNo} ให้กับ ${assignName} เรียบร้อยแล้ว\nสถานะ: รอลงพื้นที่`,
    );
    navigate(backUrl);
  };

  const { isTransactionActive, editingId, formData, handleNew, handleSave, activeTab, setActiveTab } = formState;

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      formState.setIsTransactionActive(false);
      formState.resetForm();
    },
    backUrl
  });

  const stepItems = CREDIT_APPROVAL_TABS.map(t => ({
    id: t.id,
    title: t.label,
    subtitle: '',
    isActive: activeTab === t.id,
    onClick: () => setActiveTab(t.id as any)
  }));

  const CurrentIcon = (CREDIT_APPROVAL_TABS.find(t => t.id === activeTab) as any)?.icon || TbClipboardCheck;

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
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
          <div className="px-6 bg-white border-b border-zinc-100 rounded-t-xl flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <LineTabs
                tabs={stepItems.map(s => ({
                  id: s.id,
                  label: s.title,
                }))}
                activeTab={activeTab}
                onChange={(id) => setActiveTab(id as any)}
                className="!z-10 !static !border-none !px-0 !pt-0"
              />
            </div>
            <div className="flex items-center gap-3 pl-4 py-2 shrink-0 border-l border-zinc-100">
              {/* Toolbar contents if any */}
            </div>
          </div>

          <div className="p-6">
            <CreditApprovalDetails 
              formData={formData} 
              setFormData={formState.setFormData} 
              activeTab={activeTab}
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
                onRiskChange: handleRiskChange,
                onSelectStaffId: setSelectedStaffId,
                onConfirmAssignment: handleConfirm,
              }}
            />
          </div>
        </div>
      </div>
    </StepFormLayout>
  );
}
