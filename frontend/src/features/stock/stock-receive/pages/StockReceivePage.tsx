import {
  FaPlus,
  FaTimes, // added for modal closing
  FaExchangeAlt
} from 'react-icons/fa';
import { FaBoxOpen, FaMagnifyingGlass } from 'react-icons/fa6'; // from Quick Actions
import { TbTruckDelivery, TbFileDescription, TbTools, TbFileText, TbPackage } from 'react-icons/tb';
import { InquiryButton, SearchBar } from '../../components';
import { formatDate } from '../../utils/formatDate';
import ReceiveTabContent from '../components/ReceiveTabContent';
import VehicleTabContent from '../components/VehicleTabContent';
import ReceiveMainTable from '../components/ReceiveMainTable';
import ReceiveLookupModals from '../components/ReceiveLookupModals';
import { useStockReceiveForm } from '../hooks/useStockReceiveForm';
import type { ReceiveVehicleItem } from '../types';

const Modal = ({ title, open, onClose, children, maxWidth = 'max-w-2xl' }: { title: string; open: boolean; onClose: () => void; children: React.ReactNode; maxWidth?: string }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40" onClick={onClose} />
            <section className={`relative w-full ${maxWidth} rounded-2xl bg-white border border-gray-100 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col`}>
                <header className="px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0 bg-gray-50">
                    <h3 className="text-lg font-black text-gray-800 flex items-center gap-2"><TbPackage className="text-accent-500 w-5 h-5"/> {title}</h3>
                    <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 shadow-sm transition-all flex items-center justify-center text-gray-500 bg-gray-100">
                        <FaTimes />
                    </button>
                </header>
                <div className="p-0 overflow-y-auto flex-1">{children}</div>
            </section>
        </div>
    );
};

const StockReceivePage = () => {
  const {
    filteredItems, branches, warehouses, brands, models, colors,
    searchTerm, setSearchTerm, activeTab, setActiveTab, editingId,
    selectedReceiveId, setSelectedReceiveId, isFormOpen, setIsFormOpen,
    modals, setModalOpen,
    formData, setFormData, vehicleList, setVehicleList,
    vehicleForm, setVehicleForm, editingVehicleId, setEditingVehicleId,
    receiveErrors, setReceiveErrors,
    resetForm, handleEdit, handleDelete, handleCancelRequest, handleSave, handleImportExcel, handleExportExcel,
    validateForm, userName
  } = useStockReceiveForm();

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

  const totalVehicles = filteredItems.reduce((sum, item) => sum + (item.vehicles?.length || 0), 0);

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
      case 'received': return <span className="px-3.5 py-1.5 bg-green-100 text-green-600 rounded-full text-sm font-bold shadow-sm border border-green-200">รับแล้ว</span>;
      case 'pending': return <span className="px-3.5 py-1.5 bg-accent-100 text-accent-600 rounded-full text-sm font-bold shadow-sm border border-accent-200">รอรับ</span>;
      case 'cancelled': return <span className="px-3.5 py-1.5 bg-red-100 text-red-500 rounded-full text-sm font-bold shadow-sm border border-red-200">ยกเลิก</span>;
      default: return null;
    }
  };

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium';
  const labelClass = 'text-sm font-bold text-gray-700 block mb-1';

  return (
    <div className="space-y-6">
      
      {/* 🚀 Dashboard Header & Quick Actions */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
          {/* Decorative shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
          
          <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
                      <TbTruckDelivery size={28} />
                  </div>
                  <div>
                      <h2 className="text-2xl font-black text-gray-800">การจัดการสต็อกและบิลรับรถ</h2>
                      <p className="mt-1 text-sm font-medium text-gray-500">ศูนย์กลางการบันทึกเอกสารรับเข้า, เพิ่มรถในคลัง และตรวจสอบสถานะรายการปัจจุบัน</p>
                  </div>
              </div>

              <h3 className="text-sm font-bold text-gray-700 mb-4 px-1">รายการบันทึกด่วน</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  {/* Action 1: Receive Form (Opens Modal) */}
                  <button 
                      onClick={() => { resetForm(); setIsFormOpen(true); setActiveTab('receive'); }}
                      className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group"
                  >
                      <div className="flex items-center gap-3 mb-3">
                          <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600">
                              <FaBoxOpen size={18} />
                          </div>
                          <p className="font-black text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">บันทึกรับรถเข้าสต็อก</p>
                      </div>
                      <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">สร้างบิลรับเข้าใหม่ และเพิ่มรายการรถยนต์ลงในสต็อกปกติ</p>
                  </button>

                  {/* Placeholder Actions */}
                  <button className="text-left rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white px-5 py-5 hover:border-blue-300 hover:shadow-md transition-all active:scale-[0.98] group">
                      <div className="flex items-center gap-3 mb-3">
                          <div className="p-2.5 bg-blue-100 text-blue-700 rounded-lg group-hover:bg-blue-500 group-hover:text-white transition-colors shadow-inner border border-blue-200 group-hover:border-blue-600">
                              <FaExchangeAlt size={18} />
                          </div>
                          <p className="font-black text-gray-800 text-[15px] group-hover:text-blue-700 transition-colors">โอนย้ายสต็อก</p>
                      </div>
                      <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">บันทึกส่งรถ โอนย้ายรายการรถยนต์ระหว่างสาขา หรือ คลังสินค้า</p>
                  </button>

                  <button className="text-left rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white px-5 py-5 hover:border-indigo-300 hover:shadow-md transition-all active:scale-[0.98] group">
                      <div className="flex items-center gap-3 mb-3">
                          <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-lg group-hover:bg-indigo-500 group-hover:text-white transition-colors shadow-inner border border-indigo-200 group-hover:border-indigo-600">
                              <FaMagnifyingGlass size={18} />
                          </div>
                          <p className="font-black text-gray-800 text-[15px] group-hover:text-indigo-700 transition-colors">สอบถามประวัติรถ</p>
                      </div>
                      <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">ค้นหาประวัติการรับเข้า และข้อมูลเชิงลึกของรถจากเลขตัวถัง</p>
                  </button>

                  <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 py-5 flex flex-col items-center justify-center opacity-60">
                     <p className="text-sm font-bold text-gray-400">เพิ่มเมนูลัด...</p>
                     <p className="text-[10px] text-gray-400 mt-1 uppercase tracking-widest">Coming Soon</p>
                  </div>
              </div>
          </div>
      </section>

      {/* 📋 Data Table Section */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
                <h3 className="text-lg font-black text-gray-800">รายการใบรับรถระบบสต็อก (Receive Documents)</h3>
                <p className="text-xs font-medium text-gray-500 mt-0.5">ค้นหาและจัดการเอกสารที่รับเข้ามาในระบบแล้ว</p>
            </div>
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
                <div className="w-[1px] h-8 bg-gray-200 mx-1"></div>
                <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่รับ, เจ้าหนี้..." />
            </div>
        </div>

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
      </section>

      {/* 📊 Summary Cards (History) */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-5 flex flex-col justify-center items-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
          <p className="text-sm font-bold text-gray-500 relative z-10">รถทั้งหมดในระบบ</p>
          <p className="text-3xl font-black text-blue-600 mt-2 relative z-10">{totalVehicles} <span className="text-base font-bold text-blue-400">คัน</span></p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-sm font-bold text-gray-500">ใบรับทั้งหมด</p>
          <p className="text-3xl font-black text-gray-800 mt-2">{filteredItems.length} <span className="text-base font-bold text-gray-400">บิล</span></p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-sm font-bold text-gray-500">สถานะ: รับแล้ว</p>
          <p className="text-3xl font-black text-green-600 mt-2">{filteredItems.filter((i) => i.status === 'received').length} <span className="text-base font-bold text-green-400">บิล</span></p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border border-accent-100 p-5 flex flex-col justify-center items-center text-center">
          <p className="text-sm font-bold text-gray-500">สถานะ: รอรับ (รอยืนยัน)</p>
          <p className="text-3xl font-black text-accent-600 mt-2">{filteredItems.filter((i) => i.status === 'pending').length} <span className="text-base font-bold text-accent-400">บิล</span></p>
        </div>
      </section>

      {/* 🪄 Popup Modal Form */}
      <Modal title="บันทึกรับรถเข้าสต็อกปกติ" open={isFormOpen} onClose={() => setIsFormOpen(false)} maxWidth="max-w-[72rem]">
        <div className="flex flex-col h-full bg-gray-50/30">
            {/* Modal Navigation Tabs */}
            <div className="flex border-b border-gray-200 bg-white px-2 pt-2">
                <button onClick={() => setActiveTab('receive')}
                    className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'receive' ? 'border-accent-500 bg-accent-50/80 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
                    <TbTruckDelivery className="w-5 h-5 opacity-80" /> ข้อมูลบิลรับสินค้า
                </button>
                <button onClick={() => setActiveTab('vehicles')}
                    className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'vehicles' ? 'border-accent-500 bg-accent-50/80 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}>
                    <TbFileDescription className="w-5 h-5 opacity-80" /> รายการเลขถังรหัสรถ
                    {vehicleList.length > 0 && (
                        <span className="bg-accent-500 font-black text-white text-[10px] rounded px-1.5 py-0.5 shadow-sm">{vehicleList.length}</span>
                    )}
                </button>
                <div className="flex-1" />
                <div className="pr-4 py-3 flex items-center">
                    <span className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-md text-[11px] font-black text-amber-600 uppercase shadow-sm">
                        {editingId ? `Edit / ${formData.receive_code}` : 'New Record'}
                    </span>
                </div>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto">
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
            </div>

            {/* Bottom Action Bar */}
            <div className="bg-gray-100 px-6 py-4 border-t border-gray-200 flex flex-wrap gap-2 justify-between shrink-0">
                <div className="flex items-center gap-2">
                    <button type="button" className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 flex items-center justify-center transition-colors"><TbTools className="text-gray-600 w-5 h-5" /></button>
                    <button type="button" className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 flex items-center justify-center transition-colors"><TbFileText className="text-gray-600 w-5 h-5" /></button>
                </div>
                <div className="flex items-center gap-2">
                    <button type="button" onClick={() => { resetForm(); setActiveTab('receive'); }} className="px-6 py-2 border border-blue-200 rounded-lg bg-blue-50 hover:bg-blue-100 text-sm font-bold text-blue-700 flex items-center gap-2 transition-colors">
                        <span className="text-blue-500 font-bold text-base leading-none">+</span> เริ่มรายการใหม่
                    </button>
                    <InquiryButton
                        title="สอบถามใบรับรถเข้าสต็อก"
                        columns={[
                            { key: 'receive_code', label: 'เลขที่ใบรับ' },
                            { key: 'transfer_no', label: 'เลขที่แจ้งย้าย' },
                            { key: 'receive_date_display', label: 'วันที่รับ' },
                            { key: 'creditor_name', label: 'รายชื่อผู้จำหน่าย' },
                            { key: 'delivery_no', label: 'เลขที่ใบส่ง' },
                            { key: 'chassis_no', label: 'เลขตัวถัง' },
                        ]}
                        data={inquiryRows}
                        selectedRowId={selectedReceiveId}
                        selectOnRowClick
                        onSelect={handleEdit}
                        customTrigger={(onClick) => (
                            <button type="button" onClick={onClick} className="px-6 py-2 border border-indigo-200 rounded-lg hover:bg-indigo-50 bg-white text-sm font-bold text-indigo-700 flex items-center gap-2 transition-colors">
                                <span className="text-indigo-500 font-bold text-base leading-none">?</span> สอบถาม
                            </button>
                        )}
                    />
                    <button type="button" onClick={handleSave} className="px-8 py-2 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 text-sm font-bold flex items-center gap-2 shadow-md shadow-emerald-200 transition-all hover:-translate-y-0.5">
                        บันทึกข้อมูล
                    </button>
                    <div className="w-[1px] h-6 bg-gray-300 mx-2"></div>
                    <button type="button" onClick={() => { resetForm(); setIsFormOpen(false); }} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-white bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-colors">
                        ยกเลิก
                    </button>
                    <button type="button" onClick={() => setIsFormOpen(false)} className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 bg-white text-sm font-bold text-gray-700 flex items-center gap-2 transition-all">
                        ออก
                    </button>
                </div>
            </div>
        </div>
      </Modal>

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
