import { LookupModal } from '@/features/stock/components';

interface CostLookupModalsProps {
  branchModalOpen: boolean;
  onCloseBranch: () => void;
  activeBranches: Record<string, any>[];
  onSelectBranch: (row: Record<string, any>) => void;
  employeeModalOpen: boolean;
  onCloseEmployee: () => void;
  uiEmployees: Record<string, any>[];
  onSelectEmployee: (row: Record<string, any>) => void;
  creditorModalOpen: boolean;
  onCloseCreditor: () => void;
  creditorOptions: Record<string, any>[];
  onSelectCreditor: (row: Record<string, any>) => void;
  // Receive lookup
  receiveModalOpen: boolean;
  onCloseReceive: () => void;
  receiveItems: Record<string, any>[];
  onSelectReceive: (row: Record<string, any>) => void;
}

const CostLookupModals = ({
  branchModalOpen, onCloseBranch, activeBranches, onSelectBranch,
  employeeModalOpen, onCloseEmployee, uiEmployees, onSelectEmployee,
  creditorModalOpen, onCloseCreditor, creditorOptions, onSelectCreditor,
  receiveModalOpen, onCloseReceive, receiveItems, onSelectReceive,
}: CostLookupModalsProps) => {
  return (
    <>
      <LookupModal
        open={receiveModalOpen}
        title="เลือกใบรับสินค้า"
        columns={[
          { key: 'receive_id', label: 'เลขที่รับ', width: '160px' },
          { key: 'receive_date', label: 'วันที่รับ', width: '120px' },
          { key: 'creditor_name', label: 'เจ้าหนี้ / ผู้จำหน่าย' },
          { key: 'delivery_no', label: 'เลขใบส่งของ', width: '130px' },
          { key: 'status', label: 'สถานะ', width: '110px' },
        ]}
        data={receiveItems.filter(i => i.status === 'received' || i.status === 'pending')}
        onSelect={onSelectReceive}
        onClose={onCloseReceive}
        selectOnRowClick
      />

      <LookupModal
        open={branchModalOpen}
        title="เลือกสาขา"
        columns={[
          { key: 'branch_code', label: 'รหัสสาขา', width: '120px' },
          { key: 'branch_name', label: 'ชื่อสาขา' },
          { key: 'address', label: 'ที่อยู่' },
        ]}
        data={activeBranches.map((b) => ({ ...b, id: b.id }))}
        onSelect={onSelectBranch}
        onClose={onCloseBranch}
      />

      <LookupModal
        open={employeeModalOpen}
        title="เลือกพนักงานรับสินค้า"
        columns={[
          { key: 'emp_code', label: 'รหัสพนักงาน' },
          { key: 'name', label: 'ชื่อ-นามสกุล' },
          { key: 'position', label: 'ตำแหน่ง' },
        ]}
        data={uiEmployees}
        onSelect={onSelectEmployee}
        onClose={onCloseEmployee}
      />

      <LookupModal
        open={creditorModalOpen}
        title="เลือกเจ้าหนี้"
        columns={[
          { key: 'creditor_code', label: 'รหัสเจ้าหนี้', width: '140px' },
          { key: 'creditor_name', label: 'ชื่อบริษัทเจ้าหนี้' },
        ]}
        data={creditorOptions}
        onSelect={onSelectCreditor}
        onClose={onCloseCreditor}
      />
    </>
  );
};

export default CostLookupModals;
