import { useState } from 'react';
import {
  FaPlus, FaTrash, FaPencil, FaPrint,
  FaMagnifyingGlass, FaListUl, FaFloppyDisk, FaXmark,
  FaChevronRight, FaChevronLeft,
} from 'react-icons/fa6';
import { TbArrowsTransferDown, TbFileDescription } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { useStockTransfer, mockAvailableVehicles } from '../hooks/useStockTransfer';
import { useStockBranch } from '../../branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../warehouse/hooks/useStockWarehouse';
import type { StockTransferFormData, TransferVehicleItem, TransferVehicleFormData } from '../types';
import LookupModal from '../../components/LookupModal';
import LookupField from '../../components/LookupField';
import InquiryButton from '../../components/InquiryButton';
import { formatDate } from '../../utils/formatDate';

const emptyTransferForm: StockTransferFormData = {
  transfer_code: '', transfer_date: new Date().toISOString().split('T')[0] ?? '',
  from_branch_id: 0, from_warehouse_id: 0,
  to_branch_id: 0, to_warehouse_id: 0,
  approver: '', status: 'pending', note: '',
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
      item.from_warehouse_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.to_warehouse_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeBranches = branches.filter((b) => b.is_active);
  const fromWarehouses = warehouses.filter((w) => w.is_active && (formData.from_branch_id === 0 || w.branch_id === formData.from_branch_id));
  const toWarehouses = warehouses.filter((w) => w.is_active && (formData.to_branch_id === 0 || w.branch_id === formData.to_branch_id));

  // Available vehicles = mock vehicles minus already selected
  const selectedChassisSet = new Set(selectedVehicles.map((v) => v.chassis_no));
  const availableVehicles = mockAvailableVehicles.filter((v) => !selectedChassisSet.has(v.chassis_no));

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
      approver: item.approver, status: item.status, note: item.note ?? '',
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
      case 'pending': return <span className="px-3 py-1 bg-primary-100 text-primary-600 rounded-full text-xs font-bold">รอโอน</span>;
      case 'cancelled': return <span className="px-3 py-1 bg-red-100 text-red-500 rounded-full text-xs font-bold">ยกเลิก</span>;
      default: return null;
    }
  };

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all';
  const labelClass = 'text-sm font-semibold text-gray-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <TbArrowsTransferDown className="w-6 h-6 text-primary-500" />
        <div>
          <h2 className="text-xl font-bold text-gray-800">บันทึกโอนย้ายสินค้าระหว่างคลัง</h2>
          <nav className="flex text-xs text-gray-400 gap-2 mt-1">
            <span>จัดการสต๊อก</span><span>/</span><span>โอนย้ายรถ</span><span>/</span>
            <span className="text-primary-500 font-semibold">โอนย้ายสินค้าระหว่างคลัง</span>
          </nav>
        </div>
      </div>

      {/* Search + Add */}
      <div className="flex items-center justify-between">
        <div className="relative">
          <input type="text" placeholder="ค้นหาเลขที่โอน, คลัง..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 bg-gray-100 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-400 rounded-full text-sm w-80 transition-all outline-none border" />
          <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
        </div>
        <div className="flex items-center gap-3">
          <InquiryButton
            title="สอบถามรายการโอนย้ายสินค้า"
            columns={[
              { key: 'transfer_code', label: 'เลขที่โอน' },
              { key: 'transfer_date', label: 'วันที่โอน' },
              { key: 'from_warehouse_name', label: 'จากคลัง' },
              { key: 'to_warehouse_name', label: 'ไปยังคลัง' },
              { key: 'approver', label: 'ผู้อนุมัติ' },
              { key: 'status', label: 'สถานะ' },
            ]}
            data={items}
            onSelect={(row) => handleEdit(row)}
          />
          <button onClick={handleNewTransfer}
            className="bg-gradient-to-r from-primary-400 to-primary-500 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2">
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
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'header' ? 'border-primary-400 text-primary-700 bg-primary-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbArrowsTransferDown className="w-4 h-4" />ข้อมูลการโอนย้าย
            </button>
            <button onClick={() => setActiveTab('vehicles')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'vehicles' ? 'border-primary-400 text-primary-700 bg-primary-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbFileDescription className="w-4 h-4" />เลือกรถที่จะโอน
              {selectedVehicles.length > 0 && (
                <span className="bg-primary-400 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{selectedVehicles.length}</span>
              )}
            </button>
            <div className="flex-1" />
            <div className="pr-4 text-xs text-gray-400">
              {editingId ? `แก้ไข: ${formData.transfer_code}` : 'สร้างใบโอนย้ายใหม่'}
            </div>
          </div>

          {/* ===== Tab 1: Header ===== */}
          {activeTab === 'header' && (
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className={labelClass}>เลขที่โอนย้าย <span className="text-red-500">*</span></label>
                  <input type="text" value={formData.transfer_code} onChange={(e) => setFormData((p) => ({ ...p, transfer_code: e.target.value }))}
                    className={inputClass} placeholder="เช่น 01TS-260400001" />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>วันที่โอนย้าย <span className="text-red-500">*</span></label>
                  <input type="date" value={formData.transfer_date} onChange={(e) => setFormData((p) => ({ ...p, transfer_date: e.target.value }))}
                    className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>ผู้อนุมัติ</label>
                  <input type="text" value={formData.approver} onChange={(e) => setFormData((p) => ({ ...p, approver: e.target.value }))}
                    className={inputClass} placeholder="ชื่อผู้อนุมัติ" />
                </div>
                {/* From */}
                <div className="space-y-2">
                  <LookupField label="จากสาขา" required value={activeBranches.find((b) => b.id === formData.from_branch_id)?.branch_name ?? ''} placeholder="-- เลือกสาขาต้นทาง --" onClick={() => setFromBranchModalOpen(true)} />
                </div>
                <div className="space-y-2">
                  <LookupField label="จากคลัง" required value={fromWarehouses.find((w) => w.id === formData.from_warehouse_id)?.warehouse_name ?? ''} placeholder="-- เลือกคลังต้นทาง --" onClick={() => setFromWarehouseModalOpen(true)} />
                </div>
                {/* To */}
                <div className="space-y-2">
                  <LookupField label="ไปยังสาขา" required value={activeBranches.find((b) => b.id === formData.to_branch_id)?.branch_name ?? ''} placeholder="-- เลือกสาขาปลายทาง --" onClick={() => setToBranchModalOpen(true)} />
                </div>
                <div className="space-y-2">
                  <LookupField label="ไปยังคลัง" required value={toWarehouses.find((w) => w.id === formData.to_warehouse_id)?.warehouse_name ?? ''} placeholder="-- เลือกคลังปลายทาง --" onClick={() => setToWarehouseModalOpen(true)} />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>สถานะ</label>
                  <select value={formData.status} onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value as StockTransferFormData['status'] }))}
                    className={`${inputClass} bg-white cursor-pointer`}>
                    <option value="pending">รอโอน</option>
                    <option value="completed">โอนแล้ว</option>
                    <option value="cancelled">ยกเลิก</option>
                  </select>
                </div>
                <div className="space-y-2 lg:col-span-3">
                  <label className={labelClass}>หมายเหตุ</label>
                  <textarea rows={2} value={formData.note} onChange={(e) => setFormData((p) => ({ ...p, note: e.target.value }))}
                    className={`${inputClass} resize-none`} placeholder="ระบุรายละเอียดเพิ่มเติม..." />
                </div>
              </div>
              <div className="mt-8 flex items-center justify-end gap-3 border-t pt-6">
                <button onClick={() => { resetForm(); setIsFormOpen(false); }}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
                  <FaXmark className="w-3 h-3" />ยกเลิก
                </button>
                <button onClick={() => setActiveTab('vehicles')}
                  className="bg-gradient-to-r from-primary-400 to-primary-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all">
                  ถัดไป → เลือกรถที่จะโอน
                </button>
              </div>
            </div>
          )}

          {/* ===== Tab 2: Vehicle Selection (Dual Panel) ===== */}
          {activeTab === 'vehicles' && (
            <div className="p-8 space-y-6">
              {/* Dual-panel layout */}
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 items-start">
                {/* LEFT: Available Vehicles */}
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="bg-blue-50 px-4 py-3 border-b border-blue-100">
                    <h4 className="text-sm font-bold text-blue-700">รายการรถในคลังต้นทาง ({availableVehicles.length} คัน)</h4>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider sticky top-0">
                        <tr>
                          <th className="px-3 py-2 w-8"><input type="checkbox" onChange={(e) => { if (e.target.checked) setSelectedSourceIds(new Set(availableVehicles.map((v) => v.id))); else setSelectedSourceIds(new Set()); }} className="rounded" /></th>
                          <th className="px-3 py-2 font-bold">เลขตัวถัง</th>
                          <th className="px-3 py-2 font-bold">ยี่ห้อ</th>
                          <th className="px-3 py-2 font-bold">รุ่น</th>
                          <th className="px-3 py-2 font-bold">แบบ</th>
                          <th className="px-3 py-2 font-bold">สี</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {availableVehicles.length === 0 ? (
                          <tr><td colSpan={6} className="px-3 py-6 text-center text-gray-400">ไม่มีรถในคลังต้นทาง</td></tr>
                        ) : (
                          availableVehicles.map((v) => (
                            <tr key={v.id} className={`hover:bg-blue-50/50 cursor-pointer transition-all ${selectedSourceIds.has(v.id) ? 'bg-blue-50' : ''}`}
                              onClick={() => toggleSourceSelect(v.id)}>
                              <td className="px-3 py-2"><input type="checkbox" checked={selectedSourceIds.has(v.id)} onChange={() => toggleSourceSelect(v.id)} className="rounded" /></td>
                              <td className="px-3 py-2 font-mono font-medium text-gray-900">{v.chassis_no}</td>
                              <td className="px-3 py-2 text-gray-600">{v.brand}</td>
                              <td className="px-3 py-2 text-gray-600">{v.model}</td>
                              <td className="px-3 py-2 text-gray-600">{v.type}</td>
                              <td className="px-3 py-2 text-gray-600">{v.color}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* CENTER: Transfer Buttons */}
                <div className="flex lg:flex-col items-center justify-center gap-2 py-4">
                  <button onClick={moveToTarget} disabled={selectedSourceIds.size === 0}
                    className="w-10 h-10 rounded-xl bg-gradient-to-r from-primary-400 to-primary-500 text-white flex items-center justify-center shadow-sm hover:opacity-90 disabled:opacity-30 transition-all">
                    <FaChevronRight className="w-4 h-4" />
                  </button>
                  <button onClick={moveToSource} disabled={selectedTargetIds.size === 0}
                    className="w-10 h-10 rounded-xl bg-gray-200 text-gray-600 flex items-center justify-center hover:bg-gray-300 disabled:opacity-30 transition-all">
                    <FaChevronLeft className="w-4 h-4" />
                  </button>
                </div>

                {/* RIGHT: Selected Vehicles */}
                <div className="border border-green-200 rounded-xl overflow-hidden">
                  <div className="bg-green-50 px-4 py-3 border-b border-green-100">
                    <h4 className="text-sm font-bold text-green-700">รายการที่เลือกโอน ({selectedVehicles.length} คัน)</h4>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider sticky top-0">
                        <tr>
                          <th className="px-3 py-2 w-8"><input type="checkbox" onChange={(e) => { if (e.target.checked) setSelectedTargetIds(new Set(selectedVehicles.map((v) => v.id))); else setSelectedTargetIds(new Set()); }} className="rounded" /></th>
                          <th className="px-3 py-2 font-bold">เลขตัวถัง</th>
                          <th className="px-3 py-2 font-bold">ยี่ห้อ</th>
                          <th className="px-3 py-2 font-bold">รุ่น</th>
                          <th className="px-3 py-2 font-bold">แบบ</th>
                          <th className="px-3 py-2 font-bold">สี</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedVehicles.length === 0 ? (
                          <tr><td colSpan={6} className="px-3 py-6 text-center text-gray-400">ยังไม่มีรายการ — กรุณาเลือกรถจากด้านซ้าย</td></tr>
                        ) : (
                          selectedVehicles.map((v) => (
                            <tr key={v.id} className={`hover:bg-green-50/50 cursor-pointer transition-all ${selectedTargetIds.has(v.id) ? 'bg-green-50' : ''}`}
                              onClick={() => toggleTargetSelect(v.id)}>
                              <td className="px-3 py-2"><input type="checkbox" checked={selectedTargetIds.has(v.id)} onChange={() => toggleTargetSelect(v.id)} className="rounded" /></td>
                              <td className="px-3 py-2 font-mono font-medium text-gray-900">{v.chassis_no}</td>
                              <td className="px-3 py-2 text-gray-600">{v.brand}</td>
                              <td className="px-3 py-2 text-gray-600">{v.model}</td>
                              <td className="px-3 py-2 text-gray-600">{v.type}</td>
                              <td className="px-3 py-2 text-gray-600">{v.color}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between border-t pt-6">
                <button onClick={() => setActiveTab('header')}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
                  ← กลับไปข้อมูลการโอนย้าย
                </button>
                <div className="flex gap-3">
                  <button onClick={() => { resetForm(); setIsFormOpen(false); }}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
                    <FaXmark className="w-3 h-3" />ยกเลิก
                  </button>
                  <button onClick={() => window.print()}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all flex items-center gap-2">
                    <FaPrint className="w-3 h-3" />พิมพ์ใบโอนย้าย
                  </button>
                  <button onClick={handleSubmit}
                    className="bg-gradient-to-r from-primary-400 to-primary-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2">
                    <FaFloppyDisk className="w-3 h-3" />{editingId ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ========== Data Table ========== */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
          <h3 className="font-bold flex items-center gap-2 text-gray-700">
            <FaListUl className="text-primary-500 w-4 h-4" />รายการโอนย้ายสินค้า
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">เลขที่โอน</th>
                <th className="px-6 py-4 font-bold">วันที่</th>
                <th className="px-6 py-4 font-bold">จากคลัง</th>
                <th className="px-6 py-4 font-bold">ไปยังคลัง</th>
                <th className="px-6 py-4 font-bold">ผู้อนุมัติ</th>
                <th className="px-6 py-4 font-bold text-center">จำนวนคัน</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-6 py-4 font-bold text-right">เครื่องมือ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-primary-50/30 transition-all group">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.transfer_code}</td>
                    <td className="px-6 py-4 text-gray-600">{formatDate(item.transfer_date)}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <div>
                        <p className="font-medium">{item.from_warehouse_name}</p>
                        <p className="text-xs text-gray-400">{item.from_branch_name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      <div>
                        <p className="font-medium">{item.to_warehouse_name}</p>
                        <p className="text-xs text-gray-400">{item.to_branch_name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{item.approver}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-bold">{item.vehicles.length} คัน</span>
                    </td>
                    <td className="px-6 py-4 text-center">{statusBadge(item.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button onClick={() => handleEdit(item)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100"><FaPencil className="w-3 h-3" /></button>
                        <button onClick={() => handleDelete(item.id)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"><FaTrash className="w-3 h-3" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Lookup Modals */}
      <LookupModal open={fromBranchModalOpen} title="เลือกสาขาต้นทาง"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }, { key: 'address', label: 'ที่อยู่' }]}
        data={activeBranches as any[]} onClose={() => setFromBranchModalOpen(false)}
        onSelect={(b) => { setFormData((p) => ({ ...p, from_branch_id: Number(b.id), from_warehouse_id: 0 })); setFromBranchModalOpen(false); }} />
      <LookupModal open={fromWarehouseModalOpen} title="เลือกคลังต้นทาง"
        columns={[{ key: 'warehouse_code', label: 'รหัสคลัง' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }, { key: 'branch_name', label: 'สาขา' }]}
        data={fromWarehouses as any[]} onClose={() => setFromWarehouseModalOpen(false)}
        onSelect={(w) => { setFormData((p) => ({ ...p, from_warehouse_id: Number(w.id) })); setFromWarehouseModalOpen(false); }} />
      <LookupModal open={toBranchModalOpen} title="เลือกสาขาปลายทาง"
        columns={[{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }, { key: 'address', label: 'ที่อยู่' }]}
        data={activeBranches as any[]} onClose={() => setToBranchModalOpen(false)}
        onSelect={(b) => { setFormData((p) => ({ ...p, to_branch_id: Number(b.id), to_warehouse_id: 0 })); setToBranchModalOpen(false); }} />
      <LookupModal open={toWarehouseModalOpen} title="เลือกคลังปลายทาง"
        columns={[{ key: 'warehouse_code', label: 'รหัสคลัง' }, { key: 'warehouse_name', label: 'ชื่อคลัง' }, { key: 'branch_name', label: 'สาขา' }]}
        data={toWarehouses as any[]} onClose={() => setToWarehouseModalOpen(false)}
        onSelect={(w) => { setFormData((p) => ({ ...p, to_warehouse_id: Number(w.id) })); setToWarehouseModalOpen(false); }} />
    </div>
  );
};

export default StockTransferPage;
