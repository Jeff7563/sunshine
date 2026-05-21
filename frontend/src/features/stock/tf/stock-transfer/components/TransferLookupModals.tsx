import { LookupModal } from '@/features/stock/components';

interface TransferLookupModalsProps {
  // From Branch
  fromBranchModalOpen: boolean;
  onCloseFromBranch: () => void;
  onSelectFromBranch: (row: any) => void;
  // From Warehouse
  fromWarehouseModalOpen: boolean;
  onCloseFromWarehouse: () => void;
  fromWarehouses: any[];
  onSelectFromWarehouse: (row: any) => void;
  // To Branch
  toBranchModalOpen: boolean;
  onCloseToBranch: () => void;
  onSelectToBranch: (row: any) => void;
  // To Warehouse
  toWarehouseModalOpen: boolean;
  onCloseToWarehouse: () => void;
  toWarehouses: any[];
  onSelectToWarehouse: (row: any) => void;
  // Shared Data
  activeBranches: any[];
}

const TransferLookupModals = ({
  fromBranchModalOpen,
  onCloseFromBranch,
  onSelectFromBranch,
  fromWarehouseModalOpen,
  onCloseFromWarehouse,
  fromWarehouses,
  onSelectFromWarehouse,
  toBranchModalOpen,
  onCloseToBranch,
  onSelectToBranch,
  toWarehouseModalOpen,
  onCloseToWarehouse,
  toWarehouses,
  onSelectToWarehouse,
  activeBranches,
}: TransferLookupModalsProps) => {
  return (
    <>
      <LookupModal
        open={fromBranchModalOpen}
        title="เลือกสาขาต้นทาง"
        columns={[
          { key: 'branch_code', label: 'รหัสสาขา' },
          { key: 'branch_name', label: 'ชื่อสาขา' },
          { key: 'address', label: 'ที่อยู่' },
        ]}
        data={activeBranches as any[]}
        onClose={onCloseFromBranch}
        onSelect={onSelectFromBranch}
      />
      <LookupModal
        open={fromWarehouseModalOpen}
        title="เลือกคลังต้นทาง"
        columns={[
          { key: 'warehouse_code', label: 'รหัสคลัง' },
          { key: 'warehouse_name', label: 'ชื่อคลัง' },
          { key: 'branch_name', label: 'สาขา' },
        ]}
        data={fromWarehouses as any[]}
        onClose={onCloseFromWarehouse}
        onSelect={onSelectFromWarehouse}
      />
      <LookupModal
        open={toBranchModalOpen}
        title="เลือกสาขาปลายทาง"
        columns={[
          { key: 'branch_code', label: 'รหัสสาขา' },
          { key: 'branch_name', label: 'ชื่อสาขา' },
          { key: 'address', label: 'ที่อยู่' },
        ]}
        data={activeBranches as any[]}
        onClose={onCloseToBranch}
        onSelect={onSelectToBranch}
      />
      <LookupModal
        open={toWarehouseModalOpen}
        title="เลือกคลังปลายทาง"
        columns={[
          { key: 'warehouse_code', label: 'รหัสคลัง' },
          { key: 'warehouse_name', label: 'ชื่อคลัง' },
          { key: 'branch_name', label: 'สาขา' },
        ]}
        data={toWarehouses as any[]}
        onClose={onCloseToWarehouse}
        onSelect={onSelectToWarehouse}
      />
    </>
  );
};

export default TransferLookupModals;
