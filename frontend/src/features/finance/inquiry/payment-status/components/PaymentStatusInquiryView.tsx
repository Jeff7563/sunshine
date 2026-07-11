import { useState } from 'react';
import { TbReportMoney } from 'react-icons/tb';
import { StepFormLayout } from '@/components';
import { SalesStickyFormHeader } from '@/features/sales/components';
import { useAuth } from '@/regionAPI/auth/useAuth';
import { LookupModal } from '@/components/forms';
import { PaymentStatusFilterBar } from '../components/PaymentStatusFilterBar';
import { PaymentStatusTable } from '../components/PaymentStatusTable';
import { PaymentStatusToolsButtons } from '../components/PaymentStatusToolsButtons';
import { MOCK_BRANCH_LOOKUP, MOCK_MACHINE_LOOKUP } from '../constants';
import type { UsePaymentStatusReturn } from '../view/usePaymentStatus';

interface PaymentStatusInquiryViewProps {
  state: UsePaymentStatusReturn;
}

export const PaymentStatusInquiryView = ({ state }: PaymentStatusInquiryViewProps) => {
  const { account } = useAuth();
  const { setFilters, handleSearch, handleReset, handleBackToDashboard, loading, filters } = state;
  const [modals, setModals] = useState({ branch: false, machine: false });

  const setModal = (key: 'branch' | 'machine', open: boolean) =>
    setModals((prev) => ({ ...prev, [key]: open }));

  const docNo = filters.branchCode || filters.machineCode || '—';

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 h-full">
      <StepFormLayout
        tools={
          <PaymentStatusToolsButtons
            onSearch={() => void handleSearch()}
            onReset={handleReset}
            loading={loading}
          />
        }
        header={
          <SalesStickyFormHeader
            title="สอบถาม Status การรับเงิน"
            icon={TbReportMoney}
            onBack={handleBackToDashboard}
            onInquiry={() => void handleSearch()}
            onNew={handleReset}
            newLabel="ล้างข้อมูล"
            docNo={docNo}
            docLabel="สาขา / เครื่องเก็บเงิน"
            recorderName={
              [account?.acc_fname, account?.acc_lname].filter(Boolean).join(' ') || account?.acc_user || '—'
            }
            recordDate={new Date().toISOString().split('T')[0]}
          />
        }
      >
        <div className="flex flex-col h-full bg-white relative rounded-xl shadow-sm border border-zinc-200 overflow-hidden">
          <PaymentStatusFilterBar
            state={state}
            onOpenModal={(key) => setModal(key, true)}
            onClose={handleBackToDashboard}
          />
          <PaymentStatusTable state={state} />
        </div>
      </StepFormLayout>

      <LookupModal
        open={modals.branch}
        title="ค้นหาสาขา"
        columns={[
          { key: 'code', label: 'รหัสสาขา', width: '120px' },
          { key: 'name', label: 'ชื่อสาขา' },
        ]}
        data={MOCK_BRANCH_LOOKUP}
        onSelect={(row) => {
          setFilters({ branchCode: String(row.code), branchName: String(row.name) });
          setModal('branch', false);
        }}
        onClose={() => setModal('branch', false)}
      />

      <LookupModal
        open={modals.machine}
        title="ค้นหาเครื่องเก็บเงิน"
        columns={[
          { key: 'code', label: 'รหัสเครื่อง', width: '120px' },
          { key: 'name', label: 'ชื่อเครื่อง' },
        ]}
        data={MOCK_MACHINE_LOOKUP}
        onSelect={(row) => {
          setFilters({ machineCode: String(row.code), machineName: String(row.name) });
          setModal('machine', false);
        }}
        onClose={() => setModal('machine', false)}
      />
    </div>
  );
};
