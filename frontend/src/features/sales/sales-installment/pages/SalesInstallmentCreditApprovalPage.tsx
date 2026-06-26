import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { StickyFormHeader, StepFormLayout } from '@/components';
import { 
  TbClipboardCheck, 
  TbPlus, 
  TbX
} from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { useCreditApprovalForm } from '../hooks/useCreditApprovalForm';
import { CreditApprovalDetails } from '../components/CreditApprovalTabs/CreditApprovalDetails';
import { CREDIT_APPROVAL_TABS } from '../components/CreditApprovalTabs/constants';
import { useStaffAssignment } from '@/features/sales/checker-site-visit/hooks';
// Mock data removed - use API instead

const MOCK_REQUESTS: any[] = [];
const MOCK_STAFF: any[] = [];
import type { RiskLevel, ProductSalesRequest } from '@/features/sales/checker-site-visit/types';
import { useAuth } from '@/features/auth/hooks/useAuth';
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
      const staff = MOCK_STAFF.find((s) => s.id === selectedStaffId)!;
      assignId = staff.id;
      assignName = `${staff.name} (Checker)`;
    }

    try {
      const raw = localStorage.getItem("checker:requests");
      const list: ProductSalesRequest[] = raw ? JSON.parse(raw) : MOCK_REQUESTS;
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
      localStorage.setItem("checker:requests", JSON.stringify(updated));
      
      const tasksRaw = localStorage.getItem("checker:tasks");
      const tasks = tasksRaw ? JSON.parse(tasksRaw) : [];
      tasks.push({
        ...request,
        status: "pending_visit",
        riskLevel,
        assignedTo: assignId,
        assignedToName: assignName,
        assignedDate: new Date().toISOString().split("T")[0],
      });
      localStorage.setItem("checker:tasks", JSON.stringify(tasks));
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
        <StickyFormHeader
          title="บันทึกผลการพิจารณาสินเชื่อ"
          icon={TbClipboardCheck}
          onBack={handleGoBack}
          onSave={handleSave}
          onNew={handleNew}
          isNew={!editingId}
          newLabel={(isTransactionActive || editingId) ? 'ยกเลิกรายการ' : 'เริ่มรายการใหม่'}
          newIcon={(isTransactionActive || editingId) ? TbX : TbPlus}
          saveLabel="บันทึกผลการอนุมัติ"
          docNo={(formData as any).requestDocNo || '--'}
          docLabel="เลขที่คำขอ"
          recorderName={formData.customerName || '-'}
          recordDate={formData.requestDate || '-'}
          leftActions={null}
          activeUsers={activeUsers}
        />
      }
      steps={stepItems}
      tools={null}
    >
      <div className="flex flex-col gap-6 flex-1 min-w-0">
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
              <h2 className="text-lg font-bold">{CREDIT_APPROVAL_TABS.find(t => t.id === activeTab)?.label}</h2>
            </div>
            <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-lg text-xs font-medium text-amber-600 uppercase tracking-widest italic">
              {editingId ? `Edit / ${(formData as any).requestDocNo}` : 'New Record'}
            </span>
          </div>

          <div className="p-6">
            <CreditApprovalDetails 
              formData={formData} 
              setFormData={formState.setFormData} 
              activeTab={activeTab}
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