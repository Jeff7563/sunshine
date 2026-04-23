import { useState, useEffect } from 'react';
import {
  FaPlus,
  FaTrash,
  FaPencil,
  FaListUl,
} from 'react-icons/fa6';
import { TbTruckDelivery, TbFileDescription } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { useStockReceive } from '../hooks/useStockReceive';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { useStockWarehouse } from '../../stock-warehouse/hooks/useStockWarehouse';
import { LookupModal, InquiryButton, PageHeader, SearchBar, Pagination } from '../../components';
import { formatDate } from '../../utils/formatDate';
import type { StockReceiveFormData, ReceiveVehicleFormData, ReceiveVehicleItem } from '../types';
import { usePagination } from '../../hooks/usePagination';
import { useMotorcycleCategories } from '../../../motorcycles/hooks/useMotorcycles';
import { useAuth } from '../../../auth/hooks/useAuth';
import ReceiveTabContent from '../components/ReceiveTabContent';
import VehicleTabContent from '../components/VehicleTabContent';

// ========== Constants ==========
const currentYear = new Date().getFullYear();
const productTypes = ['รถใหม่', 'รถเก่า', 'รถมือสอง'];

const emptyReceiveForm: StockReceiveFormData = {
  receive_code: '', receive_date: new Date().toISOString().split('T')[0] ?? '',
  branch_id: 0, creditor_code: '', creditor_name: '',
  delivery_no: '', delivery_date: '', warehouse_id: 0,
  invoice_no: '', invoice_date: '', invoice_issuer_name: '',
  condition: 'รถใหม่',
  status: 'pending', remark: '',
  created_by: 'ผู้ดูแลระบบ', // Mock current user
  created_date: new Date().toISOString().split('T')[0],
};

const emptyVehicleForm: ReceiveVehicleFormData = {
  chassis_no: '', engine_no: '', key_no: '', license_plate: '', brand: '', model: '', sub_model: '', variant: '', color: '',
  type_code: '', cc: 0, year: currentYear, product_type: 'รถใหม่',
  vehicle_condition: 'new', mileage: 0, reference_no: '',
  receiver_code: '', receive_location: '',
  transfer_notice_no: '', transfer_notice_date: '',
  sell_price_vat: 0, inbound_grade: '', outbound_grade: '', source_from: 'พร้อมขาย', remark: '',
  aging_days: 0, created_by: 'ผู้ดูแลระบบ', created_date: new Date().toISOString().split('T')[0],
};

type ReceiveFormErrors = {
  branch_id?: string;
  receive_date?: string;
  receive_code?: string;
};

const StockReceivePage = () => {
  const { items, addItem, updateItem, deleteItem } = useStockReceive();
  const { items: branches } = useStockBranch();
  const { items: warehouses } = useStockWarehouse();
  const { brands, models, colors } = useMotorcycleCategories();
  const { user } = useAuth();
  const userName = user 
    ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || user.AccUser || 'ไม่ระบุ'
    : 'ไม่ระบุ';

  // === UI State ===
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'receive' | 'vehicles'>('receive');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedReceiveId, setSelectedReceiveId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [warehouseModalOpen, setWarehouseModalOpen] = useState(false);
  const [creditorModalOpen, setCreditorModalOpen] = useState(false);
  const [brandModalOpen, setBrandModalOpen] = useState(false);
  const [modelModalOpen, setModelModalOpen] = useState(false);
  const [colorModalOpen, setColorModalOpen] = useState(false);
  const [receiverModalOpen, setReceiverModalOpen] = useState(false);
  const [storageModalOpen, setStorageModalOpen] = useState(false);

  // === Form State ===
  const [formData, setFormData] = useState<StockReceiveFormData>(() => ({ ...emptyReceiveForm, created_by: userName }));
  const [vehicleList, setVehicleList] = useState<ReceiveVehicleItem[]>([]);
  const [vehicleForm, setVehicleForm] = useState<ReceiveVehicleFormData>(() => ({ ...emptyVehicleForm, created_by: userName }));
  const [editingVehicleId, setEditingVehicleId] = useState<number | null>(null);
  const [receiveErrors, setReceiveErrors] = useState<ReceiveFormErrors>({});

  // Sync user info if loaded asynchronously
  useEffect(() => {
    if (userName !== 'ไม่ระบุ' && !editingId) {
      setFormData(p => (['ไม่ระบุ', 'ผู้ดูแลระบบ'].includes(p.created_by ?? '') ? { ...p, created_by: userName } : p));
      setVehicleForm(p => (['ไม่ระบุ', 'ผู้ดูแลระบบ'].includes(p.created_by ?? '') ? { ...p, created_by: userName } : p));
    }
  }, [userName, editingId]);

  // === Derived ===
  const filteredItems = items.filter(
    (item) =>
      item.receive_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.creditor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.delivery_no.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const inquiryRows = items.map((item) => ({
    ...item,
    transfer_no: item.delivery_no,
    receive_date_display: formatDate(item.receive_date),
    chassis_no: item.vehicles.map((v) => v.chassis_no).filter(Boolean).join(', '),
  }));

  const {
    currentPage, pageSize, paginatedItems, totalItems,
    setCurrentPage, setPageSize,
  } = usePagination(filteredItems);

  const activeBranches = branches.filter((b) => b.is_active);
  const activeWarehouses = warehouses.filter((w) => w.is_active && (formData.branch_id === 0 || w.branch_id === formData.branch_id));
  const modelLookupData = models.map((m: any) => ({
    model_id: m.model_id,
    model_code: `M-${m.model_id}`,
    model_name: m.model_name,
    brand_name: brands.find((b: any) => b.brand_id === m.brand_id)?.brand_name ?? '',
  }));
  const creditorOptions = Array.from(
    new Map(
      items
        .filter((i) => i.creditor_code || i.creditor_name)
        .map((i) => [
          `${i.creditor_code}-${i.creditor_name}`,
          { creditor_code: i.creditor_code, creditor_name: i.creditor_name },
        ])
    ).values()
  );

  const validateReceiveForm = () => {
    const errors: ReceiveFormErrors = {};
    if (!formData.branch_id) errors.branch_id = 'กรุณาเลือกสาขาที่รับสินค้า';
    if (!formData.receive_date) errors.receive_date = 'กรุณาระบุวันรับ';
    if (!formData.receive_code.trim()) errors.receive_code = 'กรุณาระบุเลขรับ';
    setReceiveErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // === Handlers ===
  const handleNewReceive = () => {
    resetForm();
    setIsFormOpen(true);
    setActiveTab('receive');
    setTimeout(() => document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleSubmit = () => {
    if (!validateReceiveForm()) {
      setActiveTab('receive');
      void Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลยังไม่ครบ',
        text: 'กรุณากรอกข้อมูลที่มีเครื่องหมาย * ให้ครบก่อนบันทึก',
        confirmButtonColor: '#ff6200',
      });
      return;
    }
    if (vehicleList.length === 0) {
      setActiveTab('vehicles');
      void Swal.fire({
        icon: 'warning',
        title: 'ยังไม่มีรายการเลขถัง',
        text: 'กรุณาเพิ่มรายการเลขถังอย่างน้อย 1 รายการ',
        confirmButtonColor: '#ff6200',
      });
      return;
    }

    const vehicleFormDataList: ReceiveVehicleFormData[] = vehicleList.map(({ chassis_no, engine_no, key_no, brand, model, variant, color, cc, year, product_type, vehicle_condition, mileage, reference_no, receiver_code, receive_location, transfer_notice_no, transfer_notice_date, last_receive_date, tax_expire_date, storage_location, sell_price_vat, inbound_grade, outbound_grade, source_from, remark, aging_days, created_by, created_date }) => ({
      chassis_no, engine_no, key_no, brand, model, variant, color, cc, year, product_type, vehicle_condition, mileage, reference_no, receiver_code, receive_location, transfer_notice_no, transfer_notice_date, last_receive_date, tax_expire_date: tax_expire_date ?? '', storage_location, sell_price_vat, inbound_grade: inbound_grade ?? '', outbound_grade: outbound_grade ?? '', source_from: source_from ?? '', remark: remark ?? '', aging_days: aging_days ?? 0, created_by: created_by ?? formData.created_by, created_date: created_date ?? formData.created_date,
    }));

    if (editingId) {
      updateItem(editingId, formData,  vehicleFormDataList);
    } else {
      addItem(formData, vehicleFormDataList);
    }
    resetForm();
    setIsFormOpen(false);
  };

  const handleEdit = (item: typeof items[0]) => {
    setSelectedReceiveId(item.id);
    setEditingId(item.id);
    setFormData({
      receive_code: item.receive_code, receive_date: item.receive_date,
      branch_id: item.branch_id, creditor_code: item.creditor_code,
      creditor_name: item.creditor_name, delivery_no: item.delivery_no,
      delivery_date: item.delivery_date, warehouse_id: item.warehouse_id,
      invoice_no: item.invoice_no ?? '', invoice_date: item.invoice_date ?? '',
      invoice_issuer_name: item.invoice_issuer_name ?? '',
      condition: item.condition,
      status: item.status, remark: item.remark ?? '',
      created_by: item.created_by ?? 'ไม่ระบุ',
      created_date: item.created_date ?? item.receive_date,
    });
    setVehicleList([...item.vehicles]);
    setReceiveErrors({});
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
    setFormData({ ...emptyReceiveForm, created_by: userName });
    setVehicleList([]);
    setVehicleForm({ ...emptyVehicleForm, created_by: userName });
    setEditingId(null);
    setEditingVehicleId(null);
    setReceiveErrors({});
  };

  const handleNextFromReceive = () => {
    if (!validateReceiveForm()) {
      void Swal.fire({
        icon: 'warning',
        title: 'ข้อมูลยังไม่ครบ',
        text: 'กรุณากรอกข้อมูลที่มีเครื่องหมาย * ให้ครบก่อน',
        confirmButtonColor: '#ff6200',
      });
      return;
    }
    setActiveTab('vehicles');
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
    setVehicleForm({ ...emptyVehicleForm, created_by: userName });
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
      last_receive_date: vehicle.last_receive_date, tax_expire_date: vehicle.tax_expire_date ?? '',
      storage_location: vehicle.storage_location,
      sell_price_vat: vehicle.sell_price_vat, inbound_grade: vehicle.inbound_grade ?? '',
      outbound_grade: vehicle.outbound_grade ?? '', source_from: vehicle.source_from ?? '', remark: vehicle.remark ?? '',
      aging_days: vehicle.aging_days ?? 0,
      created_by: vehicle.created_by ?? 'ไม่ระบุ',
      created_date: vehicle.created_date ?? '',
    });
  };

  const handleDeleteVehicle = (id: number) => {
    setVehicleList((prev) => prev.filter((v) => v.id !== id));
    if (editingVehicleId === id) {
      setEditingVehicleId(null);
      setVehicleForm({ ...emptyVehicleForm });
    }
  };

  const handleImportExcel = (importedItems: any[]) => {
    if (importedItems.length === 0) return;
    
    setVehicleList((prev) => [...prev, ...importedItems]);
    
    void Swal.fire({
      icon: 'success',
      title: 'นำเข้าข้อมูลสำเร็จ',
      text: `นำเข้าข้อมูลรถจำนวน ${importedItems.length} รายการเรียบร้อยแล้ว`,
      timer: 1500,
      showConfirmButton: false,
    });

    // Automatically switch to vehicles tab to see results
    setActiveTab('vehicles');
  };

  const handleExportExcel = async () => {
    if (vehicleList.length === 0) {
      void Swal.fire({
        icon: 'info',
        title: 'ไม่มีข้อมูล',
        text: 'กรุณาเพิ่มรายการชุดข้อมูลก่อนทำการส่งออก',
      });
      return;
    }

    try {
      const dataToExport = vehicleList.map((v) => ({
        ...v,
        receive_code: formData.receive_code,
        receive_date: formData.receive_date,
        branch_name: activeBranches.find((b) => b.id === formData.branch_id)?.branch_name || '',
        condition: formData.condition || 'รถใหม่',
      }));

      const { exportToExcel } = await import('../../utils/excelUtils');
      exportToExcel(dataToExport, `stock_receive_${formData.receive_code || 'new'}.xlsx`);
    } catch (error) {
      console.error('Export failed', error);
      void Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: 'ไม่สามารถส่งออกข้อมูลได้',
      });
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
              { key: 'receive_code', label: 'เลขที่ใบรับ' },
              { key: 'transfer_no', label: 'เลขที่แจ้งย้าย' },
              { key: 'receive_date_display', label: 'วันที่รับ' },
              { key: 'creditor_code', label: 'รหัสเจ้าหนี้' },
              { key: 'creditor_name', label: 'รายชื่อผู้จำหน่าย' },
              { key: 'delivery_no', label: 'เลขที่ใบส่งสินค้า' },
              { key: 'chassis_no', label: 'เลขตัวถัง' },
            ]}
            data={inquiryRows}
            selectedRowId={selectedReceiveId}
            selectOnRowClick
            onSelect={(row) => {
              handleEdit(row);
            }}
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
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'receive' ? 'border-accent-400 bg-accent-50/50 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbTruckDelivery className="w-4 h-4" />เลขที่รับรถ
            </button>
            <button onClick={() => setActiveTab('vehicles')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'vehicles' ? 'border-accent-400 bg-accent-50/50 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbFileDescription className="w-4 h-4" />รายการเลขถัง
              {vehicleList.length > 0 && (
                <span className="bg-accent-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{vehicleList.length}</span>
              )}
            </button>
            <div className="flex-1" />
            <div className="pr-4 text-xs text-gray-400">
              {editingId ? `แก้ไข: ${formData.receive_code}` : 'สร้างใบรับใหม่'}
            </div>
          </div>

          {/* ===== Tab 1: เลขที่รับรถ ===== */}
          {activeTab === 'receive' && (
            <ReceiveTabContent
              formData={formData}
              setFormData={setFormData}
              activeBranches={activeBranches}
              activeWarehouses={activeWarehouses}
              creditorOptions={creditorOptions}
              inputClass={inputClass}
              labelClass={labelClass}
              onOpenBranchModal={() => setBranchModalOpen(true)}
              onOpenCreditorModal={() => setCreditorModalOpen(true)}
              onOpenWarehouseModal={() => setWarehouseModalOpen(true)}
              onCancel={() => { resetForm(); setIsFormOpen(false); }}
              onNext={handleNextFromReceive}
              errors={receiveErrors}
              onClearError={(field) => setReceiveErrors((prev) => ({ ...prev, [field]: undefined }))}
              onImportExcel={handleImportExcel}
            />
          )}

          {/* ===== Tab 2: รายการเลขถัง ===== */}
          {activeTab === 'vehicles' && (
            <VehicleTabContent
              vehicleForm={vehicleForm}
              setVehicleForm={setVehicleForm}
              vehicleList={vehicleList}
              editingVehicleId={editingVehicleId}
              editingId={editingId}
              inputClass={inputClass}
              productTypes={productTypes}
              onOpenBrandModal={() => setBrandModalOpen(true)}
              onOpenModelModal={() => setModelModalOpen(true)}
              onOpenColorModal={() => setColorModalOpen(true)}
              onOpenReceiverModal={() => setReceiverModalOpen(true)}
              onOpenStorageModal={() => setStorageModalOpen(true)}
              onAddVehicle={handleAddVehicle}
              onEditVehicle={handleEditVehicle}
              onDeleteVehicle={handleDeleteVehicle}
              onCancelEditVehicle={() => {
                setEditingVehicleId(null);
                setVehicleForm({ ...emptyVehicleForm, created_by: userName });
              }}
              onBackToReceive={() => setActiveTab('receive')}
              onCancelForm={() => { resetForm(); setIsFormOpen(false); }}
              onSubmit={handleSubmit}
              onExport={handleExportExcel}
            />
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
                  <tr
                    key={item.id}
                    onClick={() => setSelectedReceiveId(item.id)}
                    className={`group transition-all cursor-pointer ${selectedReceiveId === item.id ? 'bg-accent-50/60' : 'hover:bg-accent-50/30'}`}
                  >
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
                        <button onClick={(event) => { event.stopPropagation(); handleEdit(item); }} className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100"><FaPencil className="w-3 h-3" /></button>
                        <button onClick={(event) => { event.stopPropagation(); handleDelete(item.id); }} className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"><FaTrash className="w-3 h-3" /></button>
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
          pageSizeOptions={[10, 20, 30]}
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
      <LookupModal
        open={creditorModalOpen}
        title="เลือกเจ้าหนี้"
        columns={[
          { key: 'creditor_code', label: 'รหัสเจ้าหนี้', width: '140px' },
          { key: 'creditor_name', label: 'ชื่อบริษัทเจ้าหนี้' },
        ]}
        data={creditorOptions}
        onSelect={(row) => setFormData((p) => ({
          ...p,
          creditor_code: String(row.creditor_code ?? ''),
          creditor_name: String(row.creditor_name ?? ''),
        }))}
        onClose={() => setCreditorModalOpen(false)}
      />

      {/* Lookup Modals for Vehicle fields */}
      <LookupModal
        open={brandModalOpen}
        title="เลือกยี่ห้อ"
        columns={[
          { key: 'brand_code', label: 'รหัสยี่ห้อ', width: '120px' },
          { key: 'brand_name', label: 'ชื่อยี่ห้อ' },
        ]}
        data={brands.map((b: any) => ({
          brand_id: b.brand_id,
          brand_code: `B-${b.brand_id}`,
          brand_name: b.brand_name,
        }))}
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
        data={vehicleForm.brand ? modelLookupData.filter((m) => m.brand_name === vehicleForm.brand) : modelLookupData}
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
        data={colors.map((c: any) => ({
          color_id: c.coler_id,
          color_code: `C-${c.coler_id}`,
          color_name: c.coler_name,
        }))}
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
        data={[
          { receiver_code: 'EMP-101', receiver_name: 'สมชาย รักการงาน' },
          { receiver_code: 'EMP-102', receiver_name: 'วิภา ตรากตรำ' },
          { receiver_code: 'EMP-202', receiver_name: 'มาณพ ขยันขันแข็ง' },
          { receiver_code: 'EMP-103', receiver_name: 'จิราพร ขยันดี' },
        ]}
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
        data={activeWarehouses.map((w) => ({ ...w, id: w.id }))}
        onSelect={(row) => { setVehicleForm((p) => ({ ...p, storage_location: String(row.warehouse_code ?? row.warehouse_name ?? '') })); setStorageModalOpen(false); }}
        onClose={() => setStorageModalOpen(false)}
      />
    </div>
  );
};

export default StockReceivePage;
