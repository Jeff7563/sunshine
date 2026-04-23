import { LookupModal } from '../../components';

interface CostLookupModalsProps {
  branchModalOpen: boolean;
  onCloseBranch: () => void;
  activeBranches: any[];
  onSelectBranch: (row: any) => void;
  employeeModalOpen: boolean;
  onCloseEmployee: () => void;
  mockEmployees: any[];
  onSelectEmployee: (row: any) => void;
  creditorModalOpen: boolean;
  onCloseCreditor: () => void;
  creditorOptions: any[];
  onSelectCreditor: (row: any) => void;
}

const CostLookupModals = ({
  branchModalOpen,
  onCloseBranch,
  activeBranches,
  onSelectBranch,
  employeeModalOpen,
  onCloseEmployee,
  mockEmployees,
  onSelectEmployee,
  creditorModalOpen,
  onCloseCreditor,
  creditorOptions,
  onSelectCreditor,
}: CostLookupModalsProps) => {
  return (
    <>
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
        data={mockEmployees}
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
