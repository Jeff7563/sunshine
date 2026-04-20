import { useState } from 'react';
import {
  FaPlus,
  FaTrash,
  FaPencil,
  FaPrint,
  FaListUl,
  FaFloppyDisk,
  FaXmark,
  FaMagnifyingGlass,
} from 'react-icons/fa6';
import { TbTruckDelivery, TbFileDescription } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { useStockReceive } from '../hooks/useStockReceive';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { LookupModal, LookupField, InquiryButton, PageHeader, SearchBar, Pagination } from '../../components';
import { formatDate } from '../../utils/formatDate';
import type { StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';
import { usePagination } from '../../hooks/usePagination';

// ========== Constants ==========
const currentYear = new Date().getFullYear();
const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - i);
const productTypes = ['รถใหม่', 'รถเก่า', 'รถมือสอง'];

const emptyReceiveForm: StockReceiveFormData = {
  receive_code: '', receive_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0, creditor_code: '', creditor_name: '',
  delivery_no: '', delivery_date: '', warehouse_id: 0,
  status: 'pending', note: '',
};

const emptyVehicleForm: ReceiveVehicleFormData = {
  chassis_no: '', engine_no: '', key_no: '', brand: '', model: '', variant: '', color: '',
  cc: 0, year: currentYear, product_type: 'รถใหม่',
  vehicle_condition: 'new', mileage: 0, reference_no: '',
  receiver_code: '', receive_location: '',
  transfer_notice_no: '', transfer_notice_date: '',
  last_receive_date: '', storage_location: '',
  sell_price_vat: 0, note: '',
};

const StockReceivePage = () => {
  const { items, addItem, updateItem, deleteItem } = useStockReceive();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();

  // === UI State ===
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'receive' | 'vehicles'>('receive');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [warehouseModalOpen, setWarehouseModalOpen] = useState(false);
  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [modelModalOpen, setModelModalOpen] = useState(false);
  const [colorModalOpen, setColorModalOpen] = useState(false);
  const [receiverModalOpen, setReceiverModalOpen] = useState(false);
  const [storageModalOpen, setStorageModalOpen] = useState(false);

  // === Form State ===
  const [formData, setFormData] = useState<StockReceiveFormData>({ ...emptyReceiveForm });
  const [vehicleList, setVehicleList] = useState<ReceiveVehicleItem[]>([]);
  const [vehicleForm, setVehicleForm] = useState<ReceiveVehicleFormData>({ ...emptyVehicleForm });
  const [editingVehicleId, setEditingVehicleId] = useState<number | null>(null);

  // === Derived ===
  const filteredItems = items.filter(
    (item) =>
      item.receive_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.creditor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.delivery_no.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const {
    currentPage, pageSize, paginatedItems, totalItems,
    setCurrentPage, setPageSize,
  } = usePagination(filteredItems);

  const activeBranches = branches.filter((b) => b.is_active);
  const activeWarehouses = warehouses.filter((w) => w.is_active && (formData.branch_id === 0 || w.branch_id === formData.branch_id));

  // === Handlers ===
  const handleNewReceive = () => {
    resetForm();
    setIsFormOpen(true);
    setActiveTab('receive');
    setTimeout(() => document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleSubmit = () => {
    if (!formData.receive_code || !formData.receive_date || !formData.branch_id) return;
    if (vehicleList.length === 0) {
      setActiveTab('vehicles');
      return;
    }

    const vehicleFormDataList: ReceiveVehicleFormData[] = vehicleList.map(({ chassis_no, engine_no, key_no, brand, model, variant, color, cc, year, product_type, vehicle_condition, mileage, reference_no, receiver_code, receive_location, transfer_notice_no, transfer_notice_date, last_receive_date, storage_location, sell_price_vat, note }) => ({
      chassis_no, engine_no, key_no, brand, model, variant, color, cc, year, product_type, vehicle_condition, mileage, reference_no, receiver_code, receive_location, transfer_notice_no, transfer_notice_date, last_receive_date, storage_location, sell_price_vat, note: note ?? '',
    }));

    if (editingId) {
      updateItem(editingId, formData, vehicleFormDataList);
    } else {
      addItem(formData, vehicleFormDataList);
    }
    resetForm();
    setIsFormOpen(false);
  };

  const handleEdit = (item: typeof items[0]) => {
    setEditingId(item.id);
    setFormData({
      receive_code: item.receive_code, receive_date: item.receive_date,
      branch_id: item.branch_id, creditor_code: item.creditor_code,
      creditor_name: item.creditor_name, delivery_no: item.delivery_no,
      delivery_date: item.delivery_date, warehouse_id: item.warehouse_id,
      status: item.status, note: item.note ?? '',
    });
    setVehicleList([...item.vehicles]);
    setIsFormOpen(true);
    setActiveTab('receive');
    setTimeout(() => document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณต้องการลบใบรับรถนี้หรือไม่?',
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
    setFormData({ ...emptyReceiveForm });
    setVehicleList([]);
    setVehicleForm({ ...emptyVehicleForm });
    setEditingId(null);
    setEditingVehicleId(null);
  };

  // === Vehicle Sub-form Handlers ===
  const handleAddVehicle = () => {
    if (!vehicleForm.chassis_no || !vehicleForm.engine_no) return;
    if (editingVehicleId !== null) {
      setVehicleList((prev) => prev.map((v) => (v.id === editingVehicleId ? { ...v, ...vehicleForm } : v)));
      setEditingVehicleId(null);
    } else {
      setVehicleList((prev) => [...prev, { ...vehicleForm, id: Date.now() }]);
    }
    setVehicleForm({ ...emptyVehicleForm });
  };

  const handleEditVehicle = (vehicle: ReceiveVehicleItem) => {
    setEditingVehicleId(vehicle.id);
    setVehicleForm({
      chassis_no: vehicle.chassis_no, engine_no: vehicle.engine_no,
      key_no: vehicle.key_no, brand: vehicle.brand, model: vehicle.model,
      variant: vehicle.variant, color: vehicle.color, cc: vehicle.cc,
      year: vehicle.year, product_type: vehicle.product_type,
      vehicle_condition: vehicle.vehicle_condition,
      mileage: vehicle.mileage, reference_no: vehicle.reference_no,
      receiver_code: vehicle.receiver_code, receive_location: vehicle.receive_location,
      transfer_notice_no: vehicle.transfer_notice_no, transfer_notice_date: vehicle.transfer_notice_date,
      last_receive_date: vehicle.last_receive_date, storage_location: vehicle.storage_location,
      sell_price_vat: vehicle.sell_price_vat, note: vehicle.note ?? '',
    });
  };

  const handleDeleteVehicle = (id: number) => {
    setVehicleList((prev) => prev.filter((v) => v.id !== id));
    if (editingVehicleId === id) {
      setEditingVehicleId(null);
      setVehicleForm({ ...emptyVehicleForm });
    }
  };

  // === Status Badge ===
  const statusBadge = (status: string) => {
    switch (status) {
      case 'received': return <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">รับแล้ว</span>;
      case 'pending': return <span className="px-3 py-1 bg-accent-100 text-accent-600 rounded-full text-xs font-bold">รอรับ</span>;
      case 'cancelled': return <span className="px-3 py-1 bg-red-100 text-red-500 rounded-full text-xs font-bold">ยกเลิก</span>;
      default: return null;
    }
  };

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';
  const labelClass = 'text-sm font-semibold text-gray-600';

  return (
    <div className="space-y-6">
      <PageHeader
        icon={TbTruckDelivery}
        title="รับรถเข้าสต็อก"
        breadcrumbs={[
          { label: 'รับสินค้าเข้าสต็อก' },
          { label: 'รับรถเข้าสต็อก' },
          { label: 'รับรถเข้าสต็อก', active: true },
        ]}
      />

      {/* Search + Add */}
      <div className="flex items-center justify-between">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่รับ, เจ้าหนี้, เลขที่ใบส่ง..." />
        <div className="flex items-center gap-3">
          <InquiryButton
            title="สอบถามใบรับรถเข้าสต็อก"
            columns={[
              { key: 'receive_code', label: 'เลขที่แจ้งย้าย' },
              { key: 'receipt_number', label: 'เลขที่ใบรับ' },
              { key: 'creditor_code', label: 'รหัสเจ้าหนี้' },
              { key: 'delivery_note', label: 'ใบส่งสินค้า' },
              { key: 'tax_invoice_no', label: 'ใบกำกับภาษี' },
              { key: 'chassis_no', label: 'เลขตัวถัง' },
            ]}
            data={items}
            onSelect={(row) => handleEdit(row)}
          />
          <button onClick={handleNewReceive}
            className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2">
            <FaPlus className="w-4 h-4" />รับรถเข้าใหม่
          </button>
        </div>
      </div>

      {/* ========== Form Section ========== */}
      {isFormOpen && (
        <section id="form-section" className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Tab Header */}
          <div className="flex items-center border-b border-gray-100">
            <button onClick={() => setActiveTab('receive')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'receive' ? 'border-accent-400 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbTruckDelivery className="w-4 h-4" />เลขที่รับรถ
            </button>
            <button onClick={() => setActiveTab('vehicles')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'vehicles' ? 'border-accent-400 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbFileDescription className="w-4 h-4" />รายการเลขถัง
              {vehicleList.length > 0 && (
                <span className="bg-accent-400 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{vehicleList.length}</span>
              )}
            </button>
            <div className="flex-1" />
            <div className="pr-4 text-xs text-gray-400">
              {editingId ? `แก้ไข: ${formData.receive_code}` : 'สร้างใบรับใหม่'}
            </div>
          </div>

          {/* ===== Tab 1: เลขที่รับรถ ===== */}
          {activeTab === 'receive' && (
            <div className="p-8">
              <div className="bg-accent-50/40 rounded-xl p-6 border border-accent-100">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <LookupField
                    label="สาขาที่รับสินค้า"
                    required
                    value={activeBranches.find((b) => b.id === formData.branch_id)?.branch_name ?? ''}
                    placeholder="คลิกเพื่อเลือกสาขา..."
                    onClick={() => setBranchModalOpen(true)}
                  />
                  <div className="space-y-2">
                    <label className={labelClass}>วันรับ <span className="text-red-500">*</span></label>
                    <input type="date" value={formData.receive_date} onChange={(e) => setFormData((p) => ({ ...p, receive_date: e.target.value }))}
                      className={inputClass} />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>เลขรับ <span className="text-red-500">*</span></label>
                    <input type="text" value={formData.receive_code} onChange={(e) => setFormData((p) => ({ ...p, receive_code: e.target.value }))}
                      className={inputClass} placeholder="เช่น DIRC-260400001" />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>รหัสเจ้าหนี้</label>
                    <input type="text" value={formData.creditor_code} onChange={(e) => setFormData((p) => ({ ...p, creditor_code: e.target.value }))}
                      className={inputClass} placeholder="เช่น HONDA" />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>ชื่อบริษัทเจ้าหนี้</label>
                    <input type="text" value={formData.creditor_name} onChange={(e) => setFormData((p) => ({ ...p, creditor_name: e.target.value }))}
                      className={inputClass} placeholder="เช่น บริษัท เอ.พี.ฮอนด้า จำกัด" />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>สถานะ</label>
                    <select value={formData.status} onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value as StockReceiveFormData['status'] }))}
                      className={`${inputClass} bg-white cursor-pointer`}>
                      <option value="pending">รอรับ</option>
                      <option value="received">รับแล้ว</option>
                      <option value="cancelled">ยกเลิก</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>เลขที่ใบส่งสินค้า</label>
                    <input type="text" value={formData.delivery_no} onChange={(e) => setFormData((p) => ({ ...p, delivery_no: e.target.value }))}
                      className={inputClass} placeholder="เลขที่ใบส่ง" />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>วันส่งสินค้า</label>
                    <input type="date" value={formData.delivery_date} onChange={(e) => setFormData((p) => ({ ...p, delivery_date: e.target.value }))}
                      className={inputClass} />
                  </div>
                  <LookupField
                    label="คลังกลางที่เก็บรถ"
                    value={activeWarehouses.find((w) => w.id === formData.warehouse_id)?.warehouse_name ?? ''}
                    placeholder="คลิกเพื่อเลือกคลัง..."
                    onClick={() => setWarehouseModalOpen(true)}
                  />
                  <div className="space-y-2 lg:col-span-3">
                    <label className={labelClass}>หมายเหตุ</label>
                    <textarea rows={2} value={formData.note} onChange={(e) => setFormData((p) => ({ ...p, note: e.target.value }))}
                      className={`${inputClass} resize-none`} placeholder="ระบุรายละเอียดเพิ่มเติม..." />
                  </div>
                </div>
              </div>
              <div className="mt-8 flex items-center justify-end gap-3 border-t pt-6">
                <button onClick={() => { resetForm(); setIsFormOpen(false); }}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
                  <FaXmark className="w-3 h-3" />ยกเลิก
                </button>
                <button onClick={() => setActiveTab('vehicles')}
                  className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all">
                  ถัดไป → รายการเลขถัง
                </button>
              </div>
            </div>
          )}

          {/* ===== Tab 2: รายการเลขถัง ===== */}
          {activeTab === 'vehicles' && (
            <div className="p-8 space-y-6">
              {/* Vehicle Sub-form */}
              <div className="bg-accent-50/40 rounded-xl p-6 border border-accent-100">
                <h4 className="text-sm font-bold text-gray-700 mb-4 flex items-center gap-2">
                  <FaPlus className="w-3 h-3 text-accent-500" />
                  {editingVehicleId ? 'แก้ไขรายการ' : 'เพิ่มรายการเลขถัง'}
                </h4>

                {/* ── กลุ่ม 1: ข้อมูลตัวถัง ── */}
                <div className="bg-white rounded-xl p-5 border border-gray-100 mb-6">
                  <div className="flex items-center gap-2 mb-3 border-l-4 border-accent-400 pl-3">
                    <span className="text-sm font-bold text-accent-600">ข้อมูลตัวถัง</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">เลขตัวถัง <span className="text-red-500">*</span></label>
                      <input type="text" value={vehicleForm.chassis_no} onChange={(e) => setVehicleForm((p) => ({ ...p, chassis_no: e.target.value }))}
                        className={inputClass} placeholder="Chassis No." />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">เลขเครื่อง <span className="text-red-500">*</span></label>
                      <input type="text" value={vehicleForm.engine_no} onChange={(e) => setVehicleForm((p) => ({ ...p, engine_no: e.target.value }))}
                        className={inputClass} placeholder="Engine No." />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">เลขกุญแจ</label>
                      <input type="text" value={vehicleForm.key_no} onChange={(e) => setVehicleForm((p) => ({ ...p, key_no: e.target.value }))}
                        className={inputClass} placeholder="Key No." />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">เลขที่อ้างอิง</label>
                      <input type="text" value={vehicleForm.reference_no} onChange={(e) => setVehicleForm((p) => ({ ...p, reference_no: e.target.value }))}
                        className={inputClass} placeholder="Reference No." />
                    </div>
                  </div>
                </div>

                {/* ── กลุ่ม 2: รายละเอียดรถ ── */}
                <div className="bg-white rounded-xl p-5 border border-gray-100 mb-6">
                  <div className="flex items-center gap-2 mb-3 border-l-4 border-blue-400 pl-3">
                    <span className="text-sm font-bold text-blue-600">รายละเอียดรถ</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">ยี่ห้อ</label>
                      <div className="flex">
                        <input type="text" value={vehicleForm.brand} onChange={(e) => setVehicleForm((p) => ({ ...p, brand: e.target.value }))}
                          className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น HONDA" />
                        <button type="button" onClick={() => setBrandModalOpen(true)}
                          className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-accent-500 text-white hover:bg-accent-600 transition-all flex items-center justify-center">
                          <FaMagnifyingGlass className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">รุ่น</label>
                      <div className="flex">
                        <input type="text" value={vehicleForm.model} onChange={(e) => setVehicleForm((p) => ({ ...p, model: e.target.value }))}
                          className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น Wave 110i" />
                        <button type="button" onClick={() => setModelModalOpen(true)}
                          className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-accent-500 text-white hover:bg-accent-600 transition-all flex items-center justify-center">
                          <FaMagnifyingGlass className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">แบบ</label>
                      <input type="text" value={vehicleForm.variant} onChange={(e) => setVehicleForm((p) => ({ ...p, variant: e.target.value }))}
                        className={inputClass} placeholder="Variant" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">สี</label>
                      <div className="flex">
                        <input type="text" value={vehicleForm.color} onChange={(e) => setVehicleForm((p) => ({ ...p, color: e.target.value }))}
                          className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น แดง" />
                        <button type="button" onClick={() => setColorModalOpen(true)}
                          className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-accent-500 text-white hover:bg-accent-600 transition-all flex items-center justify-center">
                          <FaMagnifyingGlass className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">ขนาด (cc)</label>
                      <input type="number" value={vehicleForm.cc || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, cc: Number(e.target.value) }))}
                        className={inputClass} placeholder="110" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">ปีที่ผลิต</label>
                      <select value={vehicleForm.year} onChange={(e) => setVehicleForm((p) => ({ ...p, year: Number(e.target.value) }))}
                        className={`${inputClass} bg-white cursor-pointer`}>
                        {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">ประเภทสินค้า</label>
                      <select value={vehicleForm.product_type} onChange={(e) => setVehicleForm((p) => ({ ...p, product_type: e.target.value }))}
                        className={`${inputClass} bg-white cursor-pointer`}>
                        {productTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">สถานะภาพรถ</label>
                      <select value={vehicleForm.vehicle_condition} onChange={(e) => setVehicleForm((p) => ({ ...p, vehicle_condition: e.target.value as 'new' | 'used' }))}
                        className={`${inputClass} bg-white cursor-pointer`}>
                        <option value="new">ใหม่</option>
                        <option value="used">เก่า</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* ── กลุ่ม 3: การรับ-จัดเก็บ ── */}
                <div className="bg-white rounded-xl p-5 border border-gray-100 mb-6">
                  <div className="flex items-center gap-2 mb-3 border-l-4 border-emerald-400 pl-3">
                    <span className="text-sm font-bold text-emerald-600">การรับ-จัดเก็บ</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">รหัสผู้รับรถ</label>
                      <div className="flex">
                        <input type="text" value={vehicleForm.receiver_code} onChange={(e) => setVehicleForm((p) => ({ ...p, receiver_code: e.target.value }))}
                          className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น TL105" />
                        <button type="button" onClick={() => setReceiverModalOpen(true)}
                          className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-accent-500 text-white hover:bg-accent-600 transition-all flex items-center justify-center">
                          <FaMagnifyingGlass className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">สถานที่รับรถ</label>
                      <input type="text" value={vehicleForm.receive_location} onChange={(e) => setVehicleForm((p) => ({ ...p, receive_location: e.target.value }))}
                        className={inputClass} placeholder="เช่น 01" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">วันที่รับรถล่าสุด</label>
                      <input type="date" value={vehicleForm.last_receive_date} onChange={(e) => setVehicleForm((p) => ({ ...p, last_receive_date: e.target.value }))}
                        className={inputClass} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">สถานที่เก็บรถ</label>
                      <div className="flex">
                        <input type="text" value={vehicleForm.storage_location} onChange={(e) => setVehicleForm((p) => ({ ...p, storage_location: e.target.value }))}
                          className={`${inputClass} rounded-r-none border-r-0`} placeholder="เช่น W01" />
                        <button type="button" onClick={() => setStorageModalOpen(true)}
                          className="px-3 py-2.5 rounded-r-xl border border-gray-200 bg-accent-500 text-white hover:bg-accent-600 transition-all flex items-center justify-center">
                          <FaMagnifyingGlass className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">เลขที่แจ้งย้าย</label>
                      <input type="text" value={vehicleForm.transfer_notice_no} onChange={(e) => setVehicleForm((p) => ({ ...p, transfer_notice_no: e.target.value }))}
                        className={inputClass} placeholder="เลขที่แจ้งย้าย" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">วันที่แจ้งย้าย</label>
                      <input type="date" value={vehicleForm.transfer_notice_date} onChange={(e) => setVehicleForm((p) => ({ ...p, transfer_notice_date: e.target.value }))}
                        className={inputClass} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">เลขไมล์ (กม.)</label>
                      <input type="number" value={vehicleForm.mileage || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, mileage: Number(e.target.value) }))}
                        className={inputClass} placeholder="0" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500">ราคาขายหน้าร้าน+VAT</label>
                      <input type="number" value={vehicleForm.sell_price_vat || ''} onChange={(e) => setVehicleForm((p) => ({ ...p, sell_price_vat: Number(e.target.value) }))}
                        className={inputClass} placeholder="0.00" />
                    </div>
                  </div>
                </div>

                {/* ── หมายเหตุ + ปุ่ม ── */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                  <div className="space-y-1 lg:col-span-3">
                    <label className="text-xs font-semibold text-gray-500">หมายเหตุ</label>
                    <input type="text" value={vehicleForm.note} onChange={(e) => setVehicleForm((p) => ({ ...p, note: e.target.value }))}
                      className={inputClass} placeholder="หมายเหตุ" />
                  </div>
                  <div className="flex items-end justify-end gap-2">
                    <button onClick={handleAddVehicle}
                      className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:opacity-90 transition-all flex items-center gap-2">
                      <FaPlus className="w-3 h-3" />{editingVehicleId ? 'อัพเดท' : 'เพิ่มรายการ'}
                    </button>
                    {editingVehicleId && (
                      <button onClick={() => { setEditingVehicleId(null); setVehicleForm({ ...emptyVehicleForm }); }}
                        className="px-4 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-200 transition-all">
                        ยกเลิกแก้ไข
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Vehicle List Table */}
              <div className="overflow-x-auto border border-gray-100 rounded-xl">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-3 py-3 font-bold w-8">#</th>
                      <th className="px-3 py-3 font-bold">เลขตัวถัง</th>
                      <th className="px-3 py-3 font-bold">เลขเครื่อง</th>
                      <th className="px-3 py-3 font-bold">กุญแจ</th>
                      <th className="px-3 py-3 font-bold">ยี่ห้อ</th>
                      <th className="px-3 py-3 font-bold">รุ่น</th>
                      <th className="px-3 py-3 font-bold">สี</th>
                      <th className="px-3 py-3 font-bold text-center">cc</th>
                      <th className="px-3 py-3 font-bold text-center">ปี</th>
                      <th className="px-3 py-3 font-bold">ภาพรถ</th>
                      <th className="px-3 py-3 font-bold text-right">ไมล์</th>
                      <th className="px-3 py-3 font-bold text-right">ราคาขาย+VAT</th>
                      <th className="px-3 py-3 font-bold text-right">เครื่องมือ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-sm">
                    {vehicleList.length === 0 ? (
                      <tr><td colSpan={13} className="px-4 py-8 text-center text-gray-400">ยังไม่มีรายการเลขถัง — กรุณาเพิ่มรายการด้านบน</td></tr>
                    ) : (
                      vehicleList.map((v, idx) => (
                        <tr key={v.id} className={`hover:bg-accent-50/30 transition-all group ${editingVehicleId === v.id ? 'bg-accent-50' : ''}`}>
                          <td className="px-3 py-3 text-gray-400 text-xs">{idx + 1}</td>
                          <td className="px-3 py-3 font-mono text-xs text-gray-900 font-medium">{v.chassis_no}</td>
                          <td className="px-3 py-3 font-mono text-xs text-gray-600">{v.engine_no}</td>
                          <td className="px-3 py-3 text-xs text-gray-600">{v.key_no}</td>
                          <td className="px-3 py-3 text-gray-600">{v.brand}</td>
                          <td className="px-3 py-3 text-gray-600">{v.model}</td>
                          <td className="px-3 py-3 text-gray-600">{v.color}</td>
                          <td className="px-3 py-3 text-center text-gray-600">{v.cc}</td>
                          <td className="px-3 py-3 text-center text-gray-600">{v.year}</td>
                          <td className="px-3 py-3 text-gray-600">{v.vehicle_condition === 'new' ? 'ใหม่' : 'เก่า'}</td>
                          <td className="px-3 py-3 text-right text-gray-600">{v.mileage > 0 ? v.mileage.toLocaleString() : '-'}</td>
                          <td className="px-3 py-3 text-right text-gray-600">{v.sell_price_vat.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                              <button onClick={() => handleEditVehicle(v)} className="w-7 h-7 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100"><FaPencil className="w-2.5 h-2.5" /></button>
                              <button onClick={() => handleDeleteVehicle(v.id)} className="w-7 h-7 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"><FaTrash className="w-2.5 h-2.5" /></button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {vehicleList.length > 0 && (
                    <tfoot className="bg-gray-50 text-sm font-bold">
                      <tr>
                        <td colSpan={11} className="px-4 py-3 text-right text-gray-600">รวมทั้งหมด {vehicleList.length} คัน</td>
                        <td className="px-4 py-3 text-right text-gray-900">
                          {vehicleList.reduce((sum, v) => sum + v.sell_price_vat, 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                        </td>
                        <td />
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between border-t pt-6">
                <button onClick={() => setActiveTab('receive')}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
                  ← กลับไปเลขที่รับรถ
                </button>
                <div className="flex gap-3">
                  <button onClick={() => { resetForm(); setIsFormOpen(false); }}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
                    <FaXmark className="w-3 h-3" />ยกเลิก
                  </button>
                  <button onClick={() => window.print()}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all flex items-center gap-2">
                    <FaPrint className="w-3 h-3" />พิมพ์ใบตรวจรับ
                  </button>
                  <button onClick={handleSubmit}
                    className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2">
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
            <FaListUl className="text-accent-500 w-4 h-4" />รายการใบรับรถเข้า
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">เลขที่รับ</th>
                <th className="px-6 py-4 font-bold">วันที่รับ</th>
                <th className="px-6 py-4 font-bold">สาขา</th>
                <th className="px-6 py-4 font-bold">เจ้าหนี้</th>
                <th className="px-6 py-4 font-bold">เลขที่ใบส่ง</th>
                <th className="px-6 py-4 font-bold">คลัง</th>
                <th className="px-6 py-4 font-bold text-center">จำนวนคัน</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-6 py-4 font-bold text-right">เครื่องมือ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={9} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                paginatedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-accent-50/30 transition-all group">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.receive_code}</td>
                    <td className="px-6 py-4 text-gray-600">{formatDate(item.receive_date)}</td>
                    <td className="px-6 py-4 text-gray-600">{item.branch_name}</td>
                    <td className="px-6 py-4 text-gray-600">
                      <div>
                        <p className="font-medium">{item.creditor_code}</p>
                        <p className="text-xs text-gray-400">{item.creditor_name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-xs">{item.delivery_no}</td>
                    <td className="px-6 py-4 text-gray-600">{item.warehouse_name}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-bold">
                        {item.vehicles.length} คัน
                      </span>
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
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </section>

      {/* ===== Lookup Modals ===== */}
      <LookupModal
        open={branchModalOpen}
        title="เลือกสาขา"
        columns={[
          { key: 'branch_code', label: 'รหัสสาขา', width: '120px' },
          { key: 'branch_name', label: 'ชื่อสาขา' },
          { key: 'address', label: 'ที่อยู่' },
        ]}
        data={activeBranches.map((b) => ({ ...b, id: b.id }))}
        onSelect={(row) => setFormData((p) => ({ ...p, branch_id: Number(row.id), warehouse_id: 0 }))}
        onClose={() => setBranchModalOpen(false)}
      />
      <LookupModal
        open={warehouseModalOpen}
        title="เลือกคลังสินค้า"
        columns={[
          { key: 'warehouse_code', label: 'รหัสคลัง', width: '120px' },
          { key: 'warehouse_name', label: 'ชื่อคลัง' },
          { key: 'branch_name', label: 'สาขา' },
        ]}
        data={activeWarehouses.map((w) => ({ ...w, id: w.id }))}
        onSelect={(row) => setFormData((p) => ({ ...p, warehouse_id: Number(row.id) }))}
        onClose={() => setWarehouseModalOpen(false)}
      />

      {/* Lookup Modals for Vehicle fields */}
      <LookupModal
        open={brandModalOpen}
        title="เลือกยี่ห้อ"
        columns={[
          { key: 'brand_code', label: 'รหัสยี่ห้อ', width: '120px' },
          { key: 'brand_name', label: 'ชื่อยี่ห้อ' },
        ]}
        data={[]}
        onSelect={(row) => { setVehicleForm((p) => ({ ...p, brand: String(row.brand_name ?? row.brand_code ?? '') })); setBrandModalOpen(false); }}
        onClose={() => setBrandModalOpen(false)}
      />
      <LookupModal
        open={modelModalOpen}
        title="เลือกรุ่นรถ"
        columns={[
          { key: 'model_code', label: 'รหัสรุ่น', width: '120px' },
          { key: 'model_name', label: 'ชื่อรุ่น' },
          { key: 'brand_name', label: 'ยี่ห้อ' },
        ]}
        data={[]}
        onSelect={(row) => { setVehicleForm((p) => ({ ...p, model: String(row.model_name ?? row.model_code ?? '') })); setModelModalOpen(false); }}
        onClose={() => setModelModalOpen(false)}
      />
      <LookupModal
        open={colorModalOpen}
        title="เลือกสี"
        columns={[
          { key: 'color_code', label: 'รหัสสี', width: '120px' },
          { key: 'color_name', label: 'ชื่อสี' },
        ]}
        data={[]}
        onSelect={(row) => { setVehicleForm((p) => ({ ...p, color: String(row.color_name ?? row.color_code ?? '') })); setColorModalOpen(false); }}
        onClose={() => setColorModalOpen(false)}
      />
      <LookupModal
        open={receiverModalOpen}
        title="เลือกผู้รับรถ"
        columns={[
          { key: 'receiver_code', label: 'รหัสผู้รับ', width: '120px' },
          { key: 'receiver_name', label: 'ชื่อผู้รับ' },
        ]}
        data={[]}
        onSelect={(row) => { setVehicleForm((p) => ({ ...p, receiver_code: String(row.receiver_code ?? '') })); setReceiverModalOpen(false); }}
        onClose={() => setReceiverModalOpen(false)}
      />
      <LookupModal
        open={storageModalOpen}
        title="เลือกสถานที่เก็บรถ"
        columns={[
          { key: 'warehouse_code', label: 'รหัสคลัง', width: '120px' },
          { key: 'warehouse_name', label: 'ชื่อคลัง' },
        ]}
        data={[]}
        onSelect={(row) => { setVehicleForm((p) => ({ ...p, storage_location: String(row.location_code ?? '') })); setStorageModalOpen(false); }}
        onClose={() => setStorageModalOpen(false)}
      />
    </div>
  );
};

export default StockReceivePage;
