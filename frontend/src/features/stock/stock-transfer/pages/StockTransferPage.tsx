import { useState } from 'react';
import { FaPlus } from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileDescription } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { useStockTransfer } from '../hooks/useStockTransfer';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import type { StockTransferFormData, TransferVehicleItem, TransferVehicleFormData } from '../types';
import { InquiryButton, PageHeader, SearchBar } from '../../components';
import { usePagination } from '../../hooks/usePagination';
import TransferMainTable from '../components/TransferMainTable';
import TransferLookupModals from '../components/TransferLookupModals';
import TransferFormHeader from '../components/TransferFormHeader';
import TransferVehicleSelection from '../components/TransferVehicleSelection';

const emptyTransferForm: StockTransferFormData = {
  transfer_code: '', transfer_date: new Date().toISOString().split('T')[0] ?? '',
  from_branch_id: 0, from_warehouse_id: 0,
  to_branch_id: 0, to_warehouse_id: 0,
  recall_no: '', status: 'completed', note: '',
};

const StockTransferPage = () => {
  const { items, addItem, updateItem, deleteItem } = useStockTransfer();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();

  // === UI State ===
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'header' | 'vehicles'>('header');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTransferId, setSelectedTransferId] = useState<number | null>(null);
  const [fromBranchModalOpen, setFromBranchModalOpen] = useState(false);
  const [fromWarehouseModalOpen, setFromWarehouseModalOpen] = useState(false);
  const [toBranchModalOpen, setToBranchModalOpen] = useState(false);
  const [toWarehouseModalOpen, setToWarehouseModalOpen] = useState(false);

  // === Form State ===
  const [formData, setFormData] = useState<StockTransferFormData>({ ...emptyTransferForm });
  const [selectedVehicles, setSelectedVehicles] = useState<TransferVehicleItem[]>([]);
  const [selectedSourceIds, setSelectedSourceIds] = useState<Set<number>>(new Set());
  const [selectedTargetIds, setSelectedTargetIds] = useState<Set<number>>(new Set());

  // === Derived ===
  const filteredItems = items.filter(
    (item) =>
      item.transfer_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.transfer_date.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.from_warehouse_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.to_warehouse_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const {
    currentPage, pageSize, paginatedItems, totalItems,
    setCurrentPage, setPageSize,
  } = usePagination(filteredItems);

  const activeBranches = branches.filter((b) => b.is_active);
  const fromWarehouses = warehouses.filter((w) => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));
  const toWarehouses = warehouses.filter((w) => w.is_active && (formData.to_branch_id === 0 || w.branch_id === formData.to_branch_id));

  const availableVehicles: TransferVehicleItem[] = [];

  // === Handlers ===
  const handleNewTransfer = () => {
    resetForm();
    setIsFormOpen(true);
    setActiveTab('header');
    setTimeout(() => document.getElementById('transfer-form-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleSubmit = () => {
    if (!formData.transfer_code || !formData.from_warehouse_id || !formData.to_warehouse_id) return;
    if (selectedVehicles.length === 0) { setActiveTab('vehicles'); return; }

    const vehicleFormList: TransferVehicleFormData[] = selectedVehicles.map(({ chassis_no, engine_no, brand, model, color, cc, type }) => ({
      chassis_no, engine_no, brand, model, color, cc, type,
    }));

    if (editingId) {
      updateItem(editingId, formData, vehicleFormList);
    } else {
      addItem(formData, vehicleFormList);
    }
    resetForm();
    setIsFormOpen(false);
  };

  const handleEdit = (item: typeof items[0]) => {
    setEditingId(item.id);
    setFormData({
      transfer_code: item.transfer_code, transfer_date: item.transfer_date,
      from_branch_id: item.from_branch_id, from_warehouse_id: item.from_warehouse_id,
      to_branch_id: item.to_branch_id, to_warehouse_id: item.to_warehouse_id,
      recall_no: item.recall_no ?? '', status: item.status, note: item.note ?? '',
    });
    setSelectedVehicles([...item.vehicles]);
    setIsFormOpen(true);
    setActiveTab('header');
    setTimeout(() => document.getElementById('transfer-form-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณต้องการลบเอกสารโอนย้ายนี้หรือไม่?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ff6200',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ใช่, ลบเลย',
      cancelButtonText: 'ยกเลิก',
    });
    if (!result.isConfirmed) return;
    deleteItem(id);
  };

  const resetForm = () => {
    setFormData({ ...emptyTransferForm });
    setSelectedVehicles([]);
    setSelectedSourceIds(new Set());
    setSelectedTargetIds(new Set());
    setEditingId(null);
  };

  // === Vehicle Transfer Handlers ===
  const toggleSourceSelect = (id: number) => {
    setSelectedSourceIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleTargetSelect = (id: number) => {
    setSelectedTargetIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const moveToTarget = () => {
    const toMove = availableVehicles.filter((v) => selectedSourceIds.has(v.id));
    setSelectedVehicles((prev) => [...prev, ...toMove]);
    setSelectedSourceIds(new Set());
  };

  const moveToSource = () => {
    setSelectedVehicles((prev) => prev.filter((v) => !selectedTargetIds.has(v.id)));
    setSelectedTargetIds(new Set());
  };

  // === Status Badge ===
  const statusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">โอนแล้ว</span>;
      case 'cancelled': return <span className="px-3 py-1 bg-red-100 text-red-500 rounded-full text-xs font-bold">ยกเลิก</span>;
      default: return null;
    }
  };

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';
  const labelClass = 'text-sm font-semibold text-gray-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader icon={TbArrowsTransferDown} title="บันทึกโอนย้ายสินค้าระหว่างคลัง" breadcrumbs={[{ label: 'รับสินค้าเข้าสต็อก' }, { label: 'การโอนย้ายสต็อก' }, { label: 'บันทึกโอนย้ายสินค้าระหว่างคลัง', active: true }]} />

      {/* Search + Add */}
      <div className="flex items-center justify-between">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่โอน, คลัง..." />
        <div className="flex items-center gap-3">
          <InquiryButton
            title="สอบถามรายการโอนย้ายสินค้า"
            columns={[
              { key: 'transfer_code', label: 'เลขที่โอน' },
              { key: 'transfer_date', label: 'วันที่โอน' },
              { key: 'from_warehouse_name', label: 'จากคลัง' },
              { key: 'to_warehouse_name', label: 'ไปยังคลัง' },
              { key: 'status', label: 'สถานะ' },
            ]}
            data={items}
            selectedRowId={selectedTransferId}
            selectOnRowClick
            onSelect={(row) => handleEdit(row)}
          />
          <button onClick={handleNewTransfer}
            className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2">
            <FaPlus className="w-4 h-4" />สร้างรายการโอนย้าย
          </button>
        </div>
      </div>

      {/* ========== Form Section ========== */}
      {isFormOpen && (
        <section id="transfer-form-section" className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Tab Header */}
          <div className="flex items-center border-b border-gray-100">
            <button onClick={() => setActiveTab('header')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'header' ? 'border-accent-400 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbArrowsTransferDown className="w-4 h-4" />ข้อมูลการโอนย้าย
            </button>
            <button onClick={() => setActiveTab('vehicles')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'vehicles' ? 'border-accent-400 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbFileDescription className="w-4 h-4" />เลือกรถที่จะโอน
              {selectedVehicles.length > 0 && (
                <span className="bg-accent-400 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{selectedVehicles.length}</span>
              )}
            </button>
            <div className="flex-1" />
            <div className="pr-4 text-xs text-gray-400">
              {editingId ? `แก้ไข: ${formData.transfer_code}` : 'สร้างใบโอนย้ายใหม่'}
            </div>
          </div>

          {/* ===== Tab 1: Header ===== */}
          {activeTab === 'header' && (
            <TransferFormHeader
              formData={formData}
              setFormData={setFormData}
              activeBranches={activeBranches}
              fromWarehouses={fromWarehouses}
              toWarehouses={toWarehouses}
              onOpenFromBranch={() => setFromBranchModalOpen(true)}
              onOpenFromWarehouse={() => setFromWarehouseModalOpen(true)}
              onOpenToBranch={() => setToBranchModalOpen(true)}
              onOpenToWarehouse={() => setToWarehouseModalOpen(true)}
              onCancel={() => { resetForm(); setIsFormOpen(false); }}
              onNext={() => setActiveTab('vehicles')}
              inputClass={inputClass}
              labelClass={labelClass}
            />
          )}

          {/* ===== Tab 2: Vehicle Selection ===== */}
          {activeTab === 'vehicles' && (
            <TransferVehicleSelection
              availableVehicles={availableVehicles}
              selectedVehicles={selectedVehicles}
              selectedSourceIds={selectedSourceIds}
              selectedTargetIds={selectedTargetIds}
              onToggleSource={toggleSourceSelect}
              onToggleTarget={toggleTargetSelect}
              onSelectAllSource={(selected) => { if (selected) setSelectedSourceIds(new Set(availableVehicles.map((v) => v.id))); else setSelectedSourceIds(new Set()); }}
              onSelectAllTarget={(selected) => { if (selected) setSelectedTargetIds(new Set(selectedVehicles.map((v) => v.id))); else setSelectedTargetIds(new Set()); }}
              onMoveToTarget={moveToTarget}
              onMoveToSource={moveToSource}
              onBack={() => setActiveTab('header')}
              onCancel={() => { resetForm(); setIsFormOpen(false); }}
              onPrint={() => window.print()}
              onSubmit={handleSubmit}
              isEditing={!!editingId}
            />
          )}
        </section>
      )}

      <TransferMainTable
        filteredItems={filteredItems}
        paginatedItems={paginatedItems}
        selectedTransferId={selectedTransferId}
        setSelectedTransferId={setSelectedTransferId}
        onEdit={handleEdit}
        onDelete={handleDelete}
        statusBadge={statusBadge}
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

      <TransferLookupModals
        // From
        fromBranchModalOpen={fromBranchModalOpen}
        onCloseFromBranch={() => setFromBranchModalOpen(false)}
        onSelectFromBranch={(b) => { setFormData((p) => ({ ...p, from_branch_id: Number(b.id), from_warehouse_id: 0 })); setFromBranchModalOpen(false); }}
        fromWarehouseModalOpen={fromWarehouseModalOpen}
        onCloseFromWarehouse={() => setFromWarehouseModalOpen(false)}
        fromWarehouses={fromWarehouses}
        onSelectFromWarehouse={(w) => { setFormData((p) => ({ ...p, from_warehouse_id: Number(w.id) })); setFromWarehouseModalOpen(false); }}
        // To
        toBranchModalOpen={toBranchModalOpen}
        onCloseToBranch={() => setToBranchModalOpen(false)}
        onSelectToBranch={(b) => { setFormData((p) => ({ ...p, to_branch_id: Number(b.id), to_warehouse_id: 0 })); setToBranchModalOpen(false); }}
        toWarehouseModalOpen={toWarehouseModalOpen}
        onCloseToWarehouse={() => setToWarehouseModalOpen(false)}
        toWarehouses={toWarehouses}
        onSelectToWarehouse={(w) => { setFormData((p) => ({ ...p, to_warehouse_id: Number(w.id) })); setToWarehouseModalOpen(false); }}
        // Shared
        activeBranches={activeBranches}
      />
    </div>
  );
};

export default StockTransferPage;
