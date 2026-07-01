import { LookupModal } from '@/features/stock/components';
import type { CreditRequestRow } from '@/regionAPI/sl/pageHooks/sales-installment/types';

interface CreditApprovalLookupModalsProps {
  modals: { branch: boolean; customer: boolean; creditRequest: boolean };
  setModal: (key: 'branch' | 'customer' | 'creditRequest', open: boolean) => void;
  branchData: { code: string; name: string }[];
  customerData: { code: string; name: string }[];
  creditRequestData: CreditRequestRow[];
  onSelectBranch: (row: { code: string; name: string }) => void;
  onSelectCustomer: (row: { code: string; name: string }) => void;
  onSelectCreditRequest: (row: CreditRequestRow) => void;
}

export const CreditApprovalLookupModals = ({
  modals,
  setModal,
  branchData,
  customerData,
  creditRequestData,
  onSelectBranch,
  onSelectCustomer,
  onSelectCreditRequest,
}: CreditApprovalLookupModalsProps) => (
  <>
    <LookupModal
      open={modals.branch}
      title="ค้นหาสาขา"
      columns={[
        { key: 'code', label: 'รหัสสาขา', width: '120px' },
        { key: 'name', label: 'ชื่อสาขา' },
      ]}
      data={branchData}
      onSelect={(row) => {
        onSelectBranch({ code: String(row.code), name: String(row.name) });
        setModal('branch', false);
      }}
      onClose={() => setModal('branch', false)}
    />
    <LookupModal
      open={modals.customer}
      title="ค้นหาลูกค้า"
      columns={[
        { key: 'code', label: 'รหัสลูกค้า', width: '120px' },
        { key: 'name', label: 'ชื่อลูกค้า' },
      ]}
      data={customerData}
      onSelect={(row) => {
        onSelectCustomer({ code: String(row.code), name: String(row.name) });
        setModal('customer', false);
      }}
      onClose={() => setModal('customer', false)}
    />
    <LookupModal
      open={modals.creditRequest}
      title="ค้นหาใบคำขอสินเชื่อ"
      columns={[
        { key: 'creditRequestNo', label: 'เลขที่', width: '140px' },
        { key: 'customerName', label: 'ลูกค้า' },
        { key: 'status', label: 'สถานะ', width: '80px' },
      ]}
      data={creditRequestData}
      onSelect={(row) => {
        onSelectCreditRequest(row as CreditRequestRow);
        setModal('creditRequest', false);
      }}
      onClose={() => setModal('creditRequest', false)}
    />
  </>
);
