// หน้า: โอนย้ายสินค้า (หน้าหลัก)
import { useMemo, useState } from 'react';
import { FaExchangeAlt } from 'react-icons/fa';
import Swal from 'sweetalert2';
import { useStockTransfer, mockAvailableVehicles } from '../hooks/useStockTransfer';
import { useSetupBranch } from '../../../parameters/setup-branch/hooks/useSetupBranch';
import { useSetupWarehouse } from '../../../parameters/setup-warehouse/hooks/useSetupWarehouse';
import type { StockTransferFormData, TransferVehicleItem, TransferVehicleFormData } from '../types';
import WarehouseTransferModal from '../../../premiums/components/transfer/WarehouseTransfer';
import BranchTransferModal from '../../../premiums/components/transfer/BranchTransfer';
import InTransitItemsModal, { type InTransitRow } from '../../../premiums/components/transfer/InTransitItems';

interface BranchTransferRecord {
  id: number;
  transfer_code: string;
  transfer_date: string;
  from_branch_id: number;
  from_branch_name: string;
  to_branch_id: number;
  to_branch_name: string;
  approver: string;
  status: 'pending' | 'completed' | 'cancelled';
  note: string;
  vehicles: TransferVehicleItem[];
}

interface BranchTransferForm {
  transfer_code: string;
  transfer_date: string;
  from_branch_id: number;
  to_branch_id: number;
  approver: string;
  status: 'pending' | 'completed' | 'cancelled';
  note: string;
}

const emptyWarehouseTransferForm: StockTransferFormData = {
  transfer_code: '',
  transfer_date: new Date().toISOString().split('T')[0] ?? '',
  from_branch_id: 0,
  from_warehouse_id: 0,
  to_branch_id: 0,
  to_warehouse_id: 0,
  approver: '',
  status: 'pending',
  note: '',
};

const emptyBranchTransferForm: BranchTransferForm = {
  transfer_code: '',
  transfer_date: new Date().toISOString().split('T')[0] ?? '',
  from_branch_id: 0,
  to_branch_id: 0,
  approver: '',
  status: 'pending',
  note: '',
};

const StockTransferPage = () => {
  const { items, addItem } = useStockTransfer();
  const { items: branches } = useSetupBranch();
  const { items: warehouses } = useSetupWarehouse();

  const [warehouseModalOpen, setWarehouseModalOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [inTransitModalOpen, setInTransitModalOpen] = useState(false);
  const [inTransitSearch, setInTransitSearch] = useState('');

  const [warehouseForm, setWarehouseForm] = useState<StockTransferFormData>({ ...emptyWarehouseTransferForm });
  const [branchForm, setBranchForm] = useState<BranchTransferForm>({ ...emptyBranchTransferForm });

  const [warehouseSelectedVehicles, setWarehouseSelectedVehicles] = useState<TransferVehicleItem[]>([]);
  const [branchSelectedVehicles, setBranchSelectedVehicles] = useState<TransferVehicleItem[]>([]);
  const [branchTransferItems, setBranchTransferItems] = useState<BranchTransferRecord[]>([]);

  const activeBranches = branches.filter((b) => b.is_active);
  const fromWarehouses = warehouses.filter((w) => w.is_active && (warehouseForm.from_branch_id === 0 || w.branch_id === warehouseForm.from_branch_id));
  const toWarehouses = warehouses.filter((w) => w.is_active && (warehouseForm.to_branch_id === 0 || w.branch_id === warehouseForm.to_branch_id));

  const warehouseSelectedSet = new Set(warehouseSelectedVehicles.map((v) => v.id));
  const branchSelectedSet = new Set(branchSelectedVehicles.map((v) => v.id));
  const availableForWarehouse = mockAvailableVehicles.filter((v) => !warehouseSelectedSet.has(v.id));
  const availableForBranch = mockAvailableVehicles.filter((v) => !branchSelectedSet.has(v.id));

  const inTransitRows = useMemo<InTransitRow[]>(() => {
    const warehouseRows = items
      .filter((item) => item.status === 'pending')
      .map((item) => ({
        transfer_code: item.transfer_code,
        transfer_date: item.transfer_date,
        transfer_type: 'โอนย้ายระหว่างคลัง',
        from_name: item.from_warehouse_name || '-',
        to_name: item.to_warehouse_name || '-',
        approver: item.approver || '-',
        qty: item.vehicles.length,
      }));

    const branchRows = branchTransferItems
      .filter((item) => item.status === 'pending')
      .map((item) => ({
        transfer_code: item.transfer_code,
        transfer_date: item.transfer_date,
        transfer_type: 'โอนย้ายระหว่างสาขา',
        from_name: item.from_branch_name,
        to_name: item.to_branch_name,
        approver: item.approver || '-',
        qty: item.vehicles.length,
      }));

    const allRows = [...warehouseRows, ...branchRows];
    return allRows.filter((row) => {
      const term = inTransitSearch.trim().toLowerCase();
      if (!term) return true;
      return (
        row.transfer_code.toLowerCase().includes(term) ||
        row.transfer_type.toLowerCase().includes(term) ||
        row.from_name.toLowerCase().includes(term) ||
        row.to_name.toLowerCase().includes(term)
      );
    });
  }, [items, branchTransferItems, inTransitSearch]);

  const exportInTransit = () => {
    if (inTransitRows.length === 0) {
      void Swal.fire('ไม่มีข้อมูล', 'ยังไม่มีรายการสินค้าระหว่างทางสำหรับ Export', 'info');
      return;
    }

    const header = ['เลขที่โอน', 'วันที่', 'ประเภท', 'ต้นทาง', 'ปลายทาง', 'ผู้อนุมัติ', 'จำนวนคัน'];
    const lines = inTransitRows.map((row) => [
      row.transfer_code,
      row.transfer_date,
      row.transfer_type,
      row.from_name,
      row.to_name,
      row.approver,
      String(row.qty),
    ]);

    const csv = [header, ...lines].map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `in-transit-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const submitWarehouseTransfer = () => {
    if (!warehouseForm.transfer_code || !warehouseForm.from_warehouse_id || !warehouseForm.to_warehouse_id) {
      void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลโอนย้ายระหว่างคลังให้ครบ', 'warning');
      return;
    }
    if (warehouseForm.from_warehouse_id === warehouseForm.to_warehouse_id) {
      void Swal.fire('ข้อมูลไม่ถูกต้อง', 'คลังต้นทางและปลายทางต้องไม่ซ้ำกัน', 'warning');
      return;
    }
    if (warehouseSelectedVehicles.length === 0) {
      void Swal.fire('ยังไม่เลือกรายการ', 'กรุณาเลือกรายการสินค้าที่จะโอน', 'warning');
      return;
    }

    const vehicleFormList: TransferVehicleFormData[] = warehouseSelectedVehicles.map((v) => ({
      chassis_no: v.chassis_no,
      engine_no: v.engine_no,
      brand: v.brand,
      model: v.model,
      color: v.color,
      cc: v.cc,
      type: v.type,
    }));

    addItem(warehouseForm, vehicleFormList);
    setWarehouseForm({ ...emptyWarehouseTransferForm });
    setWarehouseSelectedVehicles([]);
    setWarehouseModalOpen(false);
    void Swal.fire('สำเร็จ', 'บันทึกโอนย้ายระหว่างคลังเรียบร้อย', 'success');
  };

  const submitBranchTransfer = () => {
    if (!branchForm.transfer_code || !branchForm.from_branch_id || !branchForm.to_branch_id) {
      void Swal.fire('ข้อมูลไม่ครบ', 'กรุณากรอกข้อมูลโอนย้ายระหว่างสาขาให้ครบ', 'warning');
      return;
    }
    if (branchForm.from_branch_id === branchForm.to_branch_id) {
      void Swal.fire('ข้อมูลไม่ถูกต้อง', 'สาขาต้นทางและปลายทางต้องไม่ซ้ำกัน', 'warning');
      return;
    }
    if (branchSelectedVehicles.length === 0) {
      void Swal.fire('ยังไม่เลือกรายการ', 'กรุณาเลือกรายการสินค้าที่จะโอน', 'warning');
      return;
    }

    const fromBranch = activeBranches.find((b) => b.id === branchForm.from_branch_id);
    const toBranch = activeBranches.find((b) => b.id === branchForm.to_branch_id);

    const newRecord: BranchTransferRecord = {
      id: Date.now(),
      transfer_code: branchForm.transfer_code,
      transfer_date: branchForm.transfer_date,
      from_branch_id: branchForm.from_branch_id,
      from_branch_name: fromBranch?.branch_name ?? '-',
      to_branch_id: branchForm.to_branch_id,
      to_branch_name: toBranch?.branch_name ?? '-',
      approver: branchForm.approver,
      status: branchForm.status,
      note: branchForm.note,
      vehicles: branchSelectedVehicles,
    };

    setBranchTransferItems((prev) => [newRecord, ...prev]);
    setBranchForm({ ...emptyBranchTransferForm });
    setBranchSelectedVehicles([]);
    setBranchModalOpen(false);
    void Swal.fire('สำเร็จ', 'บันทึกโอนย้ายระหว่างสาขาเรียบร้อย', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <FaExchangeAlt className="w-6 h-6 text-primary-500" />
        <div>
          <h2 className="text-2xl font-black text-gray-800">โอนย้ายสินค้า</h2>
          <p className="text-sm text-gray-500">เลือกประเภทการโอนย้ายจากหัวข้อด้านล่าง ทุกหัวข้อใช้งานแบบป็อปอัพ</p>
        </div>
      </div>

      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 md:p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => setWarehouseModalOpen(true)}
            className="text-left rounded-xl border border-orange-200 bg-orange-50 px-4 py-4 hover:bg-orange-100 transition-colors"
          >
            <p className="text-sm font-black text-orange-700">1. โอนย้ายระหว่างคลัง</p>
            <p className="text-xs text-orange-700/80 mt-1">เปิดฟอร์มโอนย้ายภายในสาขา/ข้ามคลัง</p>
          </button>

          <button
            onClick={() => setBranchModalOpen(true)}
            className="text-left rounded-xl border border-blue-200 bg-blue-50 px-4 py-4 hover:bg-blue-100 transition-colors"
          >
            <p className="text-sm font-black text-blue-700">2. โอนย้ายระหว่างสาขา</p>
            <p className="text-xs text-blue-700/80 mt-1">ระบุสาขาต้นทาง/ปลายทาง แล้วเลือกรายการ</p>
          </button>

          <button
            onClick={() => setInTransitModalOpen(true)}
            className="text-left rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-4 hover:bg-emerald-100 transition-colors"
          >
            <p className="text-sm font-black text-emerald-700">3. รายการสินค้าระหว่างทาง</p>
            <p className="text-xs text-emerald-700/80 mt-1">ดูรายการที่ยังไม่รับเข้า พร้อม Export</p>
          </button>
        </div>
      </section>

      <WarehouseTransferModal
        open={warehouseModalOpen}
        form={warehouseForm}
        activeBranches={activeBranches}
        fromWarehouses={fromWarehouses}
        toWarehouses={toWarehouses}
        availableVehicles={availableForWarehouse}
        selectedVehicles={warehouseSelectedVehicles}
        onFormChange={(updater) => setWarehouseForm((prev) => updater(prev))}
        onSelectVehicle={(vehicle) => setWarehouseSelectedVehicles((prev) => [...prev, vehicle])}
        onRemoveVehicle={(id) => setWarehouseSelectedVehicles((prev) => prev.filter((v) => v.id !== id))}
        onClose={() => setWarehouseModalOpen(false)}
        onSubmit={submitWarehouseTransfer}
      />

      <BranchTransferModal
        open={branchModalOpen}
        form={branchForm}
        activeBranches={activeBranches}
        availableVehicles={availableForBranch}
        selectedVehicles={branchSelectedVehicles}
        onFormChange={(updater) => setBranchForm((prev) => updater(prev))}
        onSelectVehicle={(vehicle) => setBranchSelectedVehicles((prev) => [...prev, vehicle])}
        onRemoveVehicle={(id) => setBranchSelectedVehicles((prev) => prev.filter((v) => v.id !== id))}
        onClose={() => setBranchModalOpen(false)}
        onSubmit={submitBranchTransfer}
      />

      <InTransitItemsModal
        open={inTransitModalOpen}
        search={inTransitSearch}
        rows={inTransitRows}
        onSearchChange={setInTransitSearch}
        onExport={exportInTransit}
        onClose={() => setInTransitModalOpen(false)}
      />

      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
        <h3 className="text-sm font-bold text-gray-700 mb-3">ภาพรวมล่าสุด</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
          <div className="rounded-xl border border-orange-100 bg-orange-50 p-3">
            <p className="text-orange-700 font-semibold">โอนย้ายระหว่างคลัง</p>
            <p className="text-2xl font-black text-orange-700">{items.length}</p>
          </div>
          <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
            <p className="text-blue-700 font-semibold">โอนย้ายระหว่างสาขา</p>
            <p className="text-2xl font-black text-blue-700">{branchTransferItems.length}</p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
            <p className="text-emerald-700 font-semibold">สินค้าระหว่างทาง</p>
            <p className="text-2xl font-black text-emerald-700">{inTransitRows.length}</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default StockTransferPage;
