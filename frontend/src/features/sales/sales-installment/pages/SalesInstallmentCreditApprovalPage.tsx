import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { StickyFormHeader, StepFormLayout } from '@/components';
import { 
  TbClipboardCheck, 
  TbPlus, 
  TbX, 
  TbShieldCheck, 
  TbShieldExclamation, 
  TbCheck, 
  TbAlertTriangle, 
  TbBuildingStore, 
  TbUsers 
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
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { usePresence } from '@/regionAPI/presence/hook';

export default function SalesInstallmentCreditApprovalPage() {
  const formState = useCreditApprovalForm();
  const location = useLocation();
  const navigate = useNavigate();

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
    navigate("/sales/checker-site-visit/pending-review");
  };

  const riskConfig = {
    low: { label: 'ความเสี่ยง', icon: TbShieldCheck, color: 'border-yellow-400 bg-yellow-50 text-yellow-700', badge: 'bg-yellow-100 text-yellow-700 border-yellow-200', ring: 'ring-yellow-500/30', staffType: 'สาขา' },
    high: { label: 'ความเสี่ยงสูง', icon: TbShieldExclamation, color: 'border-red-400 bg-red-50 text-red-700', badge: 'bg-red-100 text-red-700 border-red-200', ring: 'ring-red-500/30', staffType: 'Checker' },
  };

  const { isTransactionActive, editingId, formData, handleNew, handleSave, activeTab, setActiveTab } = formState;

  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      formState.setIsTransactionActive(false);
      formState.resetForm();
    },
    backUrl: '/sales/installment/dashboard'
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
              setActiveTab={setActiveTab} 
              onSave={handleSave} 
            />
          </div>
        </div>

        {/* ── Risk + Assignment Panel ── */}
        {request && (
          <div className="space-y-6">
            {/* Risk Level Selection */}
            <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                <SectionTitle as="h2" className="text-base text-gray-800">
                  ขั้นตอนที่ 1 — เลือกระดับความเสี่ยง
                </SectionTitle>
                <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                  ระบบจะเลือกประเภทพนักงานให้อัตโนมัติตามระดับความเสี่ยง
                </BodyText>
              </div>
              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(["low", "high"] as RiskLevel[]).map((level) => {
                  const cfg = riskConfig[level];
                  const Icon = cfg.icon;
                  const selected = riskLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => handleRiskChange(level)}
                      className={`relative flex flex-col items-start gap-3 p-5 rounded-2xl border-2 text-left transition-all duration-200 active:scale-[0.98]
                        ${selected ? `${cfg.color} ${cfg.ring} ring-4 shadow-md` : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"}`}
                    >
                      {selected && (
                        <span className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-white/80 shadow-sm">
                          <TbCheck size={14} className="text-emerald-600" />
                        </span>
                      )}
                      <Icon size={28} className={selected ? "" : "text-gray-400"} />
                      <div>
                        <SectionTitle as="p" className={`text-base ${selected ? "" : "text-gray-700"}`}>
                          {cfg.label}
                        </SectionTitle>
                      </div>
                      <span className={`text-[10px] font-medium px-2.5 py-0.5 rounded-full border ${selected ? cfg.badge : "bg-gray-100 text-gray-500 border-gray-200"}`}>
                        {cfg.staffType}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Staff Assignment */}
            <div className={`rounded-2xl border shadow-sm overflow-hidden transition-all duration-300 ${riskLevel ? "border-gray-200 bg-white" : "border-gray-100 bg-gray-50 opacity-60"}`}>
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                <SectionTitle as="h2" className="text-base text-gray-800">
                  ขั้นตอนที่ 2 — เลือกผู้รับผิดชอบ
                </SectionTitle>
                <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                  {riskLevel === 'low' ? 'เลือกสาขาที่จะรับผิดชอบการลงพื้นที่' : riskLevel === 'high' ? 'เลือกพนักงาน (Checker) ที่จะรับผิดชอบการลงพื้นที่' : 'กรุณาเลือกระดับความเสี่ยงก่อน'}
                </BodyText>
              </div>
              <div className="p-6">
                {!riskLevel ? (
                  <div className="flex items-center gap-3 text-gray-400 py-4">
                    <TbAlertTriangle size={20} />
                    <BodyText as="p" className="text-sm">กรุณาเลือกระดับความเสี่ยงในขั้นตอนที่ 1 ก่อน</BodyText>
                  </div>
                ) : riskLevel === 'low' ? (
                  eligibleBranches.length === 0 ? (
                    <div className="flex items-center gap-3 text-red-500 py-4">
                      <TbAlertTriangle size={20} />
                      <BodyText as="p" className="text-sm text-red-500">ไม่มีสาขาที่รองรับ</BodyText>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {eligibleBranches.map((branch) => {
                        const selected = selectedStaffId === branch;
                        return (
                          <button
                            key={branch}
                            type="button"
                            onClick={() => setSelectedStaffId(branch)}
                            className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all active:scale-[0.99]
                              ${selected ? 'border-primary-400 bg-primary-50 shadow-md shadow-primary-100/50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
                          >
                            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-medium ${selected ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                              <TbBuildingStore size={20} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <SectionTitle as="p" className={`text-sm ${selected ? 'text-primary-700' : 'text-gray-800'}`}>
                                {branch}
                              </SectionTitle>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full border bg-blue-50 text-blue-600 border-blue-200">สาขา</span>
                              {selected && (
                                <div className="w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                                  <TbCheck size={12} className="text-white" />
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )
                ) : eligibleStaff.length === 0 ? (
                  <div className="flex items-center gap-3 text-red-500 py-4">
                    <TbAlertTriangle size={20} />
                    <BodyText as="p" className="text-sm text-red-500">ไม่มีพนักงานว่างในประเภทนี้</BodyText>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {eligibleStaff.map((staff) => {
                      const selected = selectedStaffId === staff.id;
                      return (
                        <button
                          key={staff.id}
                          type="button"
                          onClick={() => setSelectedStaffId(staff.id)}
                          className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all active:scale-[0.99]
                            ${selected ? "border-primary-400 bg-primary-50 shadow-md shadow-primary-100/50" : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"}`}
                        >
                          <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-medium text-sm ${selected ? "bg-primary-500 text-white" : "bg-gray-200 text-gray-600"}`}>
                            {staff.name.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <SectionTitle as="p" className={`text-sm ${selected ? "text-primary-700" : "text-gray-800"}`}>
                              {staff.name}
                            </SectionTitle>
                            <BodyText as="p" className="text-xs text-gray-500 mt-0.5">
                              {staff.branch}
                            </BodyText>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${staff.role === "checker" ? "bg-purple-50 text-purple-600 border-purple-200" : "bg-blue-50 text-blue-600 border-blue-200"}`}>
                              {staff.role === "checker" ? "Checker" : "Branch Staff"}
                            </span>
                            {selected && (
                              <div className="w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                                <TbCheck size={12} className="text-white" />
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Confirm Button */}
            <div className="flex items-center justify-end gap-4 pt-2">
              <button
                type="button"
                onClick={handleConfirm}
                disabled={saving || !riskLevel || !selectedStaffId}
                className="inline-flex items-center gap-2 px-8 py-2.5 rounded-xl bg-primary-500 text-sm font-medium text-white shadow-lg shadow-primary-200/50 hover:bg-primary-600 transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <TbUsers size={16} />
                )}
                ยืนยันมอบหมายงาน
              </button>
            </div>
          </div>
        )}
      </div>
    </StepFormLayout>
  );
}