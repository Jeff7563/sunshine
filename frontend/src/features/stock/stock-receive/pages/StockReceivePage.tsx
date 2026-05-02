import { useState, useEffect } from 'react';
import { Alert } from '@/utils/sweetalert';
import { FaArrowLeft, FaBoxOpen, FaFloppyDisk, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbTruckDelivery, TbFileDescription, TbReceiptTax, TbUserCircle, TbCalendarSearch } from 'react-icons/tb';
import { InquiryButton, SearchBar, PageHeader, ScrollToTop, StickyFormHeader } from '../../components';
import { formatDate } from '../../utils/formatDate';
import ReceiveTabContent from '../components/ReceiveTabContent';
import VehicleTabContent from '../components/VehicleTabContent';
import ReceiveMainTable from '../components/ReceiveMainTable';
import ReceiveLookupModals from '../components/ReceiveLookupModals';
import RetroactiveTaxInvoiceContent from '../components/RetroactiveTaxInvoiceContent';
import { useStockReceiveForm } from '../hooks/useStockReceiveForm';
import type { ReceiveVehicleItem } from '../types';

const StockReceivePage = () => {
  const {
    items, filteredItems, branches, warehouses, brands, models, colors,
    searchTerm, setSearchTerm, activeTab, setActiveTab, editingId,
    selectedReceiveId, setSelectedReceiveId, isFormOpen, setIsFormOpen,
    statusFilter, setStatusFilter,
    modals, setModalOpen,
    formData, setFormData, vehicleList, setVehicleList,
    vehicleForm, setVehicleForm, editingVehicleId, setEditingVehicleId,
    receiveErrors, setReceiveErrors,
    resetForm, handleEdit: originalHandleEdit, handleDelete, handleCancelRequest, handleSave, handleImportExcel, handleExportExcel,
    validateForm, userName
  } = useStockReceiveForm();

  const handleNew = (isQuickAction = false) => {
    const reset = () => {
      resetForm();
      setActiveTab('receive');
      setIsFormOpen(true);
      setIsRetroModalOpen(false);
    };

    if (isQuickAction) {
      reset();
      return;
    }

    Alert.confirm('เริ่มรายการใหม่?', 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด').then((result) => {
      if (result.isConfirmed) reset();
    });
  };

  const handleEdit = (row: any) => {
    setIsRetroModalOpen(false);
    originalHandleEdit(row);
  };

  const [isRetroModalOpen, setIsRetroModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const productTypes = ['รถใหม่', 'รถมือสอง'];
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
        .filter((i) => i.supplier_id || i.creditor_name)
        .map((i) => [
          `${i.supplier_id}-${i.creditor_name}`,
          { supplier_id: i.supplier_id, creditor_name: i.creditor_name },
        ])
    ).values()
  );

  const totalVehicles = items.reduce((sum, item) => sum + (item.vehicles?.length || 0), 0);

  const inquiryRows = filteredItems.map((item) => ({
    ...item,
    transfer_no: item.delivery_no,
    receive_date_display: formatDate(item.receive_date),
    chassis_no: item.vehicles.map((v) => v.chassis_no).filter(Boolean).join(', '),
  }));

  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleEditVehicle = (vehicle: ReceiveVehicleItem) => {
    setEditingVehicleId(vehicle.id);
    setVehicleForm({
      ...vehicle,
      license_plate: vehicle.license_plate ?? '',
      sub_model: vehicle.sub_model ?? '',
      type_code: vehicle.type_code ?? '',
      tax_expire_date: vehicle.tax_expire_date ?? '',
      receive_condition: vehicle.receive_condition ?? '',
      current_status: vehicle.current_status ?? '',
      source_from: vehicle.source_from ?? '',
      remark: vehicle.remark ?? '',
      created_by: vehicle.created_by ?? userName,
      created_date: vehicle.created_date ?? ''
    });
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'received': return <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-bold border border-emerald-200">✓ รับแล้ว</span>;
      case 'pending': return <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-full text-xs font-bold border border-amber-200">◷ รอรับ</span>;
      case 'cancelled': return <span className="px-3 py-1 bg-red-50 text-red-500 rounded-full text-xs font-bold border border-red-200">✕ ยกเลิก</span>;
      default: return null;
    }
  };

  const inputClass = 'w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all font-medium';
  const labelClass = 'text-sm font-semibold text-gray-700 mb-1.5 block';

  const formatMetaDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      return date.toLocaleString('th-TH', { 
        year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
    } catch { return dateStr; }
  };

  useEffect(() => {
    const handleNavClick = (e: any) => {
      const { path } = e.detail;
      if (path === '/stock/receive') {
        setIsFormOpen(false);
        setIsRetroModalOpen(false);
        resetForm();
      }
    };
    window.addEventListener('pathname-click', handleNavClick);
    return () => window.removeEventListener('pathname-click', handleNavClick);
  }, [setIsFormOpen, setIsRetroModalOpen, resetForm]);

  const viewMode = isRetroModalOpen ? 'retro' : isFormOpen ? 'receive' : 'dashboard';

  const renderContent = () => {
    switch (viewMode) {
      case 'receive':
        return (
          <div>
            <div className="flex flex-col h-full bg-white">
                <StickyFormHeader
                  title="บันทึกรับรถเข้าสต็อก"
                  icon={TbTruckDelivery}
                  breadcrumbs={[{ label: 'Stock' }, { label: 'Receive' }, { label: 'Form', active: true }]}
                  onBack={() => { resetForm(); setIsFormOpen(false); }}
                  onSave={handleSave}
                  onExit={() => setIsFormOpen(false)}
                  onNew={() => handleNew(false)}
                  recorderName={formData.created_by || userName || '-'}
                  recordDate={formatMetaDate(formData.created_date) || '-'}
                  docNo={formData.receive_id || '--'}
                  docLabel="Receive ID"
                  saveLabel="บันทึกข้อมูล"
                  leftActions={
                    <InquiryButton
                      title="สอบถามใบรับรถเข้าสต็อก"
                      columns={[
                        { key: 'receive_id', label: 'เลขที่ใบรับ' },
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
                    />
                  }
                />

              <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('receive')}
                  className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'receive' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}
                >
                  <div className="flex items-center gap-2">
                    <TbTruckDelivery size={18} />
                    ข้อมูลบิลรับสินค้า
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('vehicles')}
                  className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'vehicles' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}
                >
                  <div className="flex items-center gap-2">
                    <TbFileDescription size={18} />
                    รายการเลขถังมวลรถ
                    {vehicleList.length > 0 && (
                      <span className="bg-gray-100 text-gray-500 rounded text-[10px] px-1.5 py-0.5 ml-1">
                        {vehicleList.length}
                      </span>
                    )}
                  </div>
                </button>
                <div className="flex-1" />
                <div className="flex items-center pr-10">
                  <span className="px-3 py-1 bg-orange-50 border border-orange-100 rounded-lg text-[10px] font-bold text-orange-600 uppercase tracking-widest italic font-mono">
                    {editingId ? `Edit / ${formData.receive_id}` : 'New Transaction'}
                  </span>
                </div>
              </div>

              <div className="flex-1 min-h-0 bg-gray-50/30 p-8">
                {activeTab === 'receive' ? (
                  <div>
                    <ReceiveTabContent
                      formData={formData} setFormData={setFormData}
                      activeBranches={activeBranches} activeWarehouses={activeWarehouses} creditorOptions={creditorOptions}
                      inputClass={inputClass} labelClass={labelClass}
                      onOpenBranchModal={() => setModalOpen('branch', true)}
                      onOpenCreditorModal={() => setModalOpen('creditor', true)}
                      onOpenWarehouseModal={() => setModalOpen('warehouse', true)}
                      onCancel={() => { resetForm(); setIsFormOpen(false); }}
                      onNext={() => validateForm() && setActiveTab('vehicles')}
                      errors={receiveErrors}
                      onClearError={(field) => setReceiveErrors((prev) => ({ ...prev, [field]: undefined }))}
                      onImportExcel={handleImportExcel}
                    />
                  </div>
                ) : (
                  <div>
                    <VehicleTabContent
                      receiveCondition={formData.condition} vehicleForm={vehicleForm} setVehicleForm={setVehicleForm}
                      vehicleList={vehicleList} editingVehicleId={editingVehicleId} editingId={editingId}
                      inputClass={inputClass} productTypes={productTypes}
                      onOpenBrandModal={() => setModalOpen('brand', true)} onOpenModelModal={() => setModalOpen('model', true)}
                      onOpenColorModal={() => setModalOpen('color', true)} onOpenStorageModal={() => setModalOpen('storage', true)}
                      onAddVehicle={() => {
                        if (!vehicleForm.chassis_no || !vehicleForm.engine_no) return;
                        if (editingVehicleId !== null) {
                          setVehicleList(prev => prev.map(v => v.id === editingVehicleId ? { ...v, ...(vehicleForm as any) } : v));
                          setEditingVehicleId(null);
                        } else {
                          setVehicleList(prev => [...prev, { ...(vehicleForm as any), id: Date.now() }]);
                        }
                        setVehicleForm(prev => ({ ...prev, chassis_no: '', engine_no: '', license_plate: '' }));
                      }}
                      onEditVehicle={handleEditVehicle} onDeleteVehicle={(id) => setVehicleList(prev => prev.filter(v => v.id !== id))}
                      onCancelEditVehicle={() => { setEditingVehicleId(null); setVehicleForm(prev => ({ ...prev, chassis_no: '', engine_no: '', license_plate: '' })); }}
                      onBackToReceive={() => setActiveTab('receive')} onCancelForm={() => { resetForm(); setIsFormOpen(false); }}
                      onSubmit={handleSave} onExport={handleExportExcel}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'retro':
        return (
          <div>
            <div className="bg-white">
              <StickyFormHeader
                title="ใบกำกับภาษีย้อนหลัง"
                icon={TbReceiptTax}
                breadcrumbs={[{ label: 'Stock' }, { label: 'Receive' }, { label: 'Retroactive' }]}
                onBack={() => setIsRetroModalOpen(false)}
                onSave={() => {}} // Handle save for retro if needed
                onExit={() => setIsRetroModalOpen(false)}
                recorderName={userName}
                recordDate={formatDate(new Date())}
                docNo="--"
                docLabel="Doc No."
                saveLabel="บันทึก"
              />
              <div className="p-8">
                <RetroactiveTaxInvoiceContent />
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-6 p-8">
            {/* 🧾 Dashboard Header Container - McLaren Style */}
            <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />

              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm">
                    <TbTruckDelivery size={32} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">การจัดการสต็อกและบิลรับรถเข้าพอร์ต</h1>
                    <p className="mt-0.5 text-sm font-medium text-gray-400">Inventory Management / Stock Receive Dashboard</p>
                  </div>
                </div>

                <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4 px-1">รายการบันทึกด่วน (Quick Actions)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                  {/* Card 1: บันทึกรับรถ */}
                  <button
                    onClick={() => handleNew(true)}
                    className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all  group shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                        <FaBoxOpen size={18} />
                      </div>
                      <p className="font-bold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">บันทึกรับรถเข้าสต็อก</p>
                    </div>
                    <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">ลงทะเบียนรับรถใหม่เข้าสู่ระบบ พร้อมจัดเก็บประวัติแยกตามดีลเลอร์</p>
                  </button>

                  {/* Card 2: ใบกำกับย้อนหลัง */}
                  <button
                    onClick={() => { setIsFormOpen(false); setIsRetroModalOpen(true); }}
                    className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all  group shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                        <TbReceiptTax size={18} />
                      </div>
                      <p className="font-bold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">ใบกำกับภาษีย้อนหลัง</p>
                    </div>
                    <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">บันทึกข้อมูลภาษีซื้อย้อนหลังสำหรับรถที่รับเข้าคลังไปแล้ว</p>
                  </button>
                </div>
              </div>
            </section>

            {/* Summary Row - Standard V4 Badge Style */}
            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              {[
                { label: 'รถทั้งหมดในสต็อก', value: totalVehicles, unit: 'คัน', color: 'orange', status: 'all', bg: 'bg-orange-50' },
                { label: 'ใบรับรถสะสม (ทั้งหมด)', value: items.length, unit: 'บิล', color: 'gray', status: 'all', bg: 'bg-gray-50' },
                { label: 'ยืนยันการรับแล้ว', value: items.filter(i => i.status === 'received').length, unit: 'บิล', color: 'emerald', status: 'received', bg: 'bg-emerald-50' },
                { label: 'รอโอนย้าย/ตรวจสอบ', value: items.filter(i => i.status === 'pending').length, unit: 'บิล', color: 'amber', status: 'pending', bg: 'bg-amber-50' },
              ].map((card, i) => (
                <button
                  key={i}
                  onClick={() => setStatusFilter(card.status as any)}
                  className={`bg-white rounded-3xl shadow-sm border p-8 flex flex-col justify-center items-center text-center relative overflow-hidden transition-all hover:shadow-xl hover:shadow-gray-200/40 group ${statusFilter === card.status ? `border-orange-300 ring-4 ring-orange-500/10` : `border-gray-100`}`}
                >
                  <div className={`absolute top-0 right-0 w-20 h-20 ${card.bg} rounded-full blur-[40px] opacity-40 -translate-y-1/2 translate-x-1/2`} />
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest relative z-10">{card.label}</p>
                  <p className={`text-3xl font-bold mt-2 tabular-nums relative z-10 tracking-tight ${card.color === 'orange' ? 'text-orange-600' : card.color === 'gray' ? 'text-gray-700' : `text-${card.color}-600`}`}>
                    {card.value}
                    <span className="text-base font-bold text-gray-200 italic ml-1">{card.unit}</span>
                  </p>
                </button>
              ))}
            </section>

            {/* Main Table Container */}
            <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
              <div className="bg-gray-950 px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-orange-500">
                <div className="flex items-center gap-4">
                  <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
                    <TbFileDescription size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">รายงานการรับสินค้า (Receive Logs)</h3>
                    <p className="text-[11px] font-medium text-gray-400 mt-0.5 uppercase tracking-widest">ประวัติการรับรถและเอกสารอ้างอิงทั้งหมดในระบบ</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <InquiryButton
                    title="สอบถามใบรับรถเข้าสต็อก"
                    columns={[
                      { key: 'receive_id', label: 'เลขที่ใบรับ' },
                      { key: 'receive_date_display', label: 'วันที่รับ' },
                      { key: 'creditor_name', label: 'ผู้จำหน่าย' },
                      { key: 'chassis_no', label: 'เลขตัวถัง', width: '300px' },
                    ]}
                    data={inquiryRows}
                    onSelect={handleEdit}
                    customTrigger={(onClick) => (
                      <button onClick={onClick} className="px-5 py-2 border-2 border-gray-700 rounded-xl bg-gray-900 hover:bg-gray-800 text-sm font-bold text-white flex items-center gap-2 transition-all  shadow-lg shadow-black/20">
                        <FaMagnifyingGlass size={16} /> สอบถาม
                      </button>
                    )}
                  />
                  <div className="w-px h-8 bg-gray-800"></div>
                  <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขรับ, เลขเครื่อง..." />
                </div>
              </div>
              <div className="p-8 bg-white">

              <ReceiveMainTable
                filteredItems={filteredItems} paginatedItems={paginatedItems} selectedReceiveId={selectedReceiveId}
                setSelectedReceiveId={setSelectedReceiveId} onEdit={handleEdit} onDelete={handleDelete}
                onCancelRequest={handleCancelRequest} statusBadge={statusBadge} branches={activeBranches}
                warehouses={activeWarehouses} currentPage={currentPage} totalItems={filteredItems.length}
                pageSize={pageSize} onPageChange={setCurrentPage}
                onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
              />
              </div>
            </section>
          </div>
        );
    }
  };

  return (
    <div className="min-h-0 relative">
      {renderContent()}

      <ReceiveLookupModals
        branchModalOpen={modals.branch} onCloseBranch={() => setModalOpen('branch', false)}
        activeBranches={activeBranches} onSelectBranch={(row) => { setFormData((p) => ({ ...p, branch_id: Number(row.id), warehouse_id: 0 })); setModalOpen('branch', false); }}
        warehouseModalOpen={modals.warehouse} onCloseWarehouse={() => setModalOpen('warehouse', false)}
        activeWarehouses={activeWarehouses} onSelectWarehouse={(row) => { setFormData((p) => ({ ...p, warehouse_id: Number(row.id) })); setModalOpen('warehouse', false); }}
        creditorOptions={creditorOptions} creditorModalOpen={modals.creditor} onCloseCreditor={() => setModalOpen('creditor', false)}
        onSelectCreditor={(row) => { setFormData((p) => ({ ...p, supplier_id: String(row.creditor_code ?? row.supplier_id ?? ''), creditor_name: String(row.creditor_name ?? '') })); setModalOpen('creditor', false); }}
        brandModalOpen={modals.brand} onCloseBrand={() => setModalOpen('brand', false)} brands={brands}
        onSelectBrand={(row) => { setVehicleForm((p) => ({ ...p, brand: String(row.brand_name ?? row.brand_code ?? '') })); setModalOpen('brand', false); }}
        modelModalOpen={modals.model} onCloseModel={() => setModalOpen('model', false)} modelLookupData={modelLookupData}
        selectedBrand={vehicleForm.brand} onSelectModel={(row) => { setVehicleForm((p) => ({ ...p, model: String(row.model_name ?? row.model_code ?? '') })); setModalOpen('model', false); }}
        colorModalOpen={modals.color} onCloseColor={() => setModalOpen('color', false)} colors={colors}
        onSelectColor={(row) => { setVehicleForm((p) => ({ ...p, color: String(row.color_name ?? row.color_code ?? '') })); setModalOpen('color', false); }}
        storageModalOpen={modals.storage} onCloseStorage={() => setModalOpen('storage', false)}
        onSelectStorage={(row) => { setVehicleForm((p) => ({ ...p, storage_location: String(row.warehouse_code ?? row.warehouse_name ?? '') })); setModalOpen('storage', false); }}
      />
      <ScrollToTop />
    </div>
  );
};

export default StockReceivePage;
