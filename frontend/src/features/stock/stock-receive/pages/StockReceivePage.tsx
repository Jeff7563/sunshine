import {
  FaPlus,
} from 'react-icons/fa6';
import { TbTruckDelivery, TbFileDescription } from 'react-icons/tb';
import { PageHeader, InquiryButton, SearchBar } from '../../components';
import { formatDate } from '../../utils/formatDate';
import ReceiveTabContent from '../components/ReceiveTabContent';
import VehicleTabContent from '../components/VehicleTabContent';
import ReceiveMainTable from '../components/ReceiveMainTable';
import ReceiveLookupModals from '../components/ReceiveLookupModals';
import { useStockReceiveForm } from '../hooks/useStockReceiveForm';
import type { ReceiveVehicleItem } from '../types';

const StockReceivePage = () => {
  const {
    // Data & UI State
    filteredItems, branches, warehouses, brands, models, colors,
    searchTerm, setSearchTerm, activeTab, setActiveTab, editingId,
    selectedReceiveId, setSelectedReceiveId, isFormOpen, setIsFormOpen,
    modals, setModalOpen,
    // Form State
    formData, setFormData, vehicleList, setVehicleList,
    vehicleForm, setVehicleForm, editingVehicleId, setEditingVehicleId,
    receiveErrors, setReceiveErrors,
    // Handlers
    resetForm, handleEdit, handleDelete, handleCancelRequest, handleSave, handleImportExcel, handleExportExcel,
    validateForm, userName
  } = useStockReceiveForm();

  // === Constants & Helpers (re-mapped from hook results) ===
  const productTypes = ['รถใหม่', 'รถเก่า', 'รถมือสอง'];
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
      filteredItems
        .filter((i) => i.creditor_code || i.creditor_name)
        .map((i) => [
          `${i.creditor_code}-${i.creditor_name}`,
          { creditor_code: i.creditor_code, creditor_name: i.creditor_name },
        ])
    ).values()
  );

  const inquiryRows = filteredItems.map((item) => ({
    ...item,
    transfer_no: item.delivery_no,
    receive_date_display: formatDate(item.receive_date),
    chassis_no: item.vehicles.map((v) => v.chassis_no).filter(Boolean).join(', '),
  }));

  const handleEditVehicle = (vehicle: ReceiveVehicleItem) => {
    setEditingVehicleId(vehicle.id);
    setVehicleForm({
      ...vehicle,
      license_plate: vehicle.license_plate ?? '',
      sub_model: vehicle.sub_model ?? '',
      type_code: vehicle.type_code ?? '',
      tax_expire_date: vehicle.tax_expire_date ?? '',
      inbound_grade: vehicle.inbound_grade ?? '',
      outbound_grade: vehicle.outbound_grade ?? '',
      source_from: vehicle.source_from ?? '',
      remark: vehicle.remark ?? '',
      created_by: vehicle.created_by ?? userName,
      created_date: vehicle.created_date ?? ''
    });
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'received': return <span className="px-3.5 py-1.5 bg-green-100 text-green-600 rounded-full text-sm font-bold">รับแล้ว</span>;
      case 'pending': return <span className="px-3.5 py-1.5 bg-accent-100 text-accent-600 rounded-full text-sm font-bold">รอรับ</span>;
      case 'cancelled': return <span className="px-3.5 py-1.5 bg-red-100 text-red-500 rounded-full text-sm font-bold">ยกเลิก</span>;
      default: return null;
    }
  };

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';
  const labelClass = 'text-sm font-bold text-gray-700 block mb-1';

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
            onSelect={handleEdit}
          />
          <button onClick={() => { resetForm(); setIsFormOpen(true); setActiveTab('receive'); }}
            className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2">
            <FaPlus className="w-4 h-4" />รับรถเข้าใหม่
          </button>
        </div>
      </div>

      {isFormOpen && (
        <section id="form-section" className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center border-b border-gray-100">
            <button onClick={() => setActiveTab('receive')}
              className={`flex items-center gap-2 px-8 py-5 text-base font-bold transition-all border-b-2 ${activeTab === 'receive' ? 'border-accent-400 bg-accent-50/50 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbTruckDelivery className="w-5 h-5" />เลขที่รับรถ
            </button>
            <button onClick={() => setActiveTab('vehicles')}
              className={`flex items-center gap-2 px-8 py-5 text-base font-bold transition-all border-b-2 ${activeTab === 'vehicles' ? 'border-accent-400 bg-accent-50/50 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbFileDescription className="w-5 h-5" />รายการเลขถัง
              {vehicleList.length > 0 && (
                <span className="bg-accent-500 text-white text-sm rounded-full w-6 h-6 flex items-center justify-center font-bold">{vehicleList.length}</span>
              )}
            </button>
            <div className="flex-1" />
            <div className="pr-4 text-sm font-medium text-gray-400 italic">
              {editingId ? `แก้ไข: ${formData.receive_code}` : 'สร้างใบรับใหม่'}
            </div>
          </div>

          {activeTab === 'receive' && (
            <ReceiveTabContent
              formData={formData}
              setFormData={setFormData}
              activeBranches={activeBranches}
              activeWarehouses={activeWarehouses}
              creditorOptions={creditorOptions}
              inputClass={inputClass}
              labelClass={labelClass}
              onOpenBranchModal={() => setModalOpen('branch', true)}
              onOpenCreditorModal={() => setModalOpen('creditor', true)}
              onOpenWarehouseModal={() => setModalOpen('warehouse', true)}
              onCancel={() => { resetForm(); setIsFormOpen(false); }}
              onNext={() => validateForm() && setActiveTab('vehicles')}
              errors={receiveErrors}
              onClearError={(field) => setReceiveErrors((prev) => ({ ...prev, [field]: undefined }))}
              onImportExcel={handleImportExcel}
            />
          )}

          {activeTab === 'vehicles' && (
            <VehicleTabContent
              vehicleForm={vehicleForm}
              setVehicleForm={setVehicleForm}
              vehicleList={vehicleList}
              editingVehicleId={editingVehicleId}
              editingId={editingId}
              inputClass={inputClass}
              productTypes={productTypes}
              onOpenBrandModal={() => setModalOpen('brand', true)}
              onOpenModelModal={() => setModalOpen('model', true)}
              onOpenColorModal={() => setModalOpen('color', true)}
              onOpenStorageModal={() => setModalOpen('storage', true)}
              onAddVehicle={() => {
                if (!vehicleForm.chassis_no || !vehicleForm.engine_no) return;
                if (editingVehicleId !== null) {
                  setVehicleList(prev => prev.map(v => v.id === editingVehicleId ? { ...v, ...vehicleForm } : v));
                  setEditingVehicleId(null);
                } else {
                  setVehicleList(prev => [...prev, { ...vehicleForm, id: Date.now() }]);
                }
                setVehicleForm(prev => ({ ...prev, chassis_no: '', engine_no: '', license_plate: '' }));
              }}
              onEditVehicle={handleEditVehicle}
              onDeleteVehicle={(id) => setVehicleList(prev => prev.filter(v => v.id !== id))}
              onCancelEditVehicle={() => { setEditingVehicleId(null); setVehicleForm(prev => ({ ...prev, chassis_no: '', engine_no: '', license_plate: '' })); }}
              onBackToReceive={() => setActiveTab('receive')}
              onCancelForm={() => { resetForm(); setIsFormOpen(false); }}
              onSubmit={handleSave}
              onExport={handleExportExcel}
            />
          )}
        </section>
      )}

      <ReceiveMainTable
        filteredItems={filteredItems}
        paginatedItems={filteredItems} /* simplified for brevity */
        selectedReceiveId={selectedReceiveId}
        setSelectedReceiveId={setSelectedReceiveId}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onCancelRequest={handleCancelRequest}
        statusBadge={statusBadge}
        currentPage={1}
        totalItems={filteredItems.length}
        pageSize={10}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
      />

      <ReceiveLookupModals
        // Branch
        branchModalOpen={modals.branch}
        onCloseBranch={() => setModalOpen('branch', false)}
        activeBranches={activeBranches}
        onSelectBranch={(row) => { setFormData((p) => ({ ...p, branch_id: Number(row.id), warehouse_id: 0 })); setModalOpen('branch', false); }}
        // Warehouse
        warehouseModalOpen={modals.warehouse}
        onCloseWarehouse={() => setModalOpen('warehouse', false)}
        activeWarehouses={activeWarehouses}
        onSelectWarehouse={(row) => { setFormData((p) => ({ ...p, warehouse_id: Number(row.id) })); setModalOpen('warehouse', false); }}
        // Creditor
        creditorModalOpen={modals.creditor}
        onCloseCreditor={() => setModalOpen('creditor', false)}
        creditorOptions={creditorOptions}
        onSelectCreditor={(row) => { setFormData((p) => ({ ...p, creditor_code: String(row.creditor_code ?? ''), creditor_name: String(row.creditor_name ?? '') })); setModalOpen('creditor', false); }}
        // Brand
        brandModalOpen={modals.brand}
        onCloseBrand={() => setModalOpen('brand', false)}
        brands={brands}
        onSelectBrand={(row) => { setVehicleForm((p) => ({ ...p, brand: String(row.brand_name ?? row.brand_code ?? '') })); setModalOpen('brand', false); }}
        // Model
        modelModalOpen={modals.model}
        onCloseModel={() => setModalOpen('model', false)}
        modelLookupData={modelLookupData}
        selectedBrand={vehicleForm.brand}
        onSelectModel={(row) => { setVehicleForm((p) => ({ ...p, model: String(row.model_name ?? row.model_code ?? '') })); setModalOpen('model', false); }}
        // Color
        colorModalOpen={modals.color}
        onCloseColor={() => setModalOpen('color', false)}
        colors={colors}
        onSelectColor={(row) => { setVehicleForm((p) => ({ ...p, color: String(row.color_name ?? row.color_code ?? '') })); setModalOpen('color', false); }}
        // Storage
        storageModalOpen={modals.storage}
        onCloseStorage={() => setModalOpen('storage', false)}
        onSelectStorage={(row) => { setVehicleForm((p) => ({ ...p, storage_location: String(row.warehouse_code ?? row.warehouse_name ?? '') })); setModalOpen('storage', false); }}
      />
    </div>
  );
};

export default StockReceivePage;
