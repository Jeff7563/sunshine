import { LookupModal } from '../../components';

interface CostLookupModalsProps {
  branchModalOpen: boolean;
  onCloseBranch: () => void;
  activeBranches: Record<string, any>[];
  onSelectBranch: (row: Record<string, any>) => void;
  employeeModalOpen: boolean;
  onCloseEmployee: () => void;
  mockEmployees: Record<string, any>[];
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
  employeeModalOpen, onCloseEmployee, mockEmployees, onSelectEmployee,
  creditorModalOpen, onCloseCreditor, creditorOptions, onSelectCreditor,
  receiveModalOpen, onCloseReceive, receiveItems, onSelectReceive,
}: CostLookupModalsProps) => {
  return (
    <>
      <LookupModal
        open={receiveModalOpen}
        title="เลือกใบรับสินค้า"
        columns={[
          { key: 'receive_id', label: 'เลขที่ใบรับ', width: '180px' },
          { key: 'receive_date', label: 'วันที่รับ', width: '140px' },
          { key: 'creditor_name', label: 'เจ้าหนี้ / ผู้จำหน่าย', width: '280px' },
          { key: 'delivery_no', label: 'เลขใบส่งของ', width: '160px' },
          {
            key: 'status',
            label: 'สถานะ',
            width: '160px',
            render: (val) => {
              if (val === 'received') return <span className="text-emerald-600 font-bold whitespace-nowrap">✓ รับสินค้าแล้ว</span>;
              if (val === 'cancelled') return <span className="text-red-500 font-bold whitespace-nowrap">✕ ยกเลิกรายการ</span>;
              return <span className="whitespace-nowrap">{val}</span>;
            }
          },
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
          { key: 'employee_code', label: 'รหัสพนักงาน' },
          { key: 'display_name', label: 'ชื่อ-นามสกุล' },
          { key: 'role', label: 'ตำแหน่ง' },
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
