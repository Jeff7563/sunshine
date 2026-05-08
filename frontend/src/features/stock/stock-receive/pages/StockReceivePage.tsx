import { useState, useEffect } from 'react';
import { Alert } from '@/utils/sweetalert';
import { FaPencil, FaTrash } from 'react-icons/fa6';
import { TbBuildingWarehouse, TbFileDescription, TbReceiptTax, TbCalendarSearch, TbBan, TbInfoCircle, TbClockHour4 } from 'react-icons/tb';
import { ScrollToTop, StickyFormHeader, InquiryButton, SummaryCard, SearchBar, DashboardMainTable, ActionSpeedDial } from '@/components';
import { formatDate } from '../../utils/formatDate';
import ReceiveTabContent from '../components/ReceiveTabContent';
import VehicleTabContent from '../components/VehicleTabContent';
import ReceiveLookupModals from '../components/ReceiveLookupModals';
import RetroactiveTaxInvoiceContent from '../components/RetroactiveTaxInvoiceContent';
import ReceiveDashboard from '../components/ReceiveDashboard';
import { useStockReceiveForm } from '../hooks/useStockReceiveForm';
import type { ReceiveVehicleItem, StockReceiveItem } from '../types';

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
    resetForm, handleEdit: originalHandleEdit, handleDelete, handleCancelRequest, handleSave,
    handleImportExcel, handleCancelImport, handleExportExcel,
    handleChassisBlur,
    importedFile, chassisStatus,
    validateForm, userName
  } = useStockReceiveForm();

  // ── Countdown Timer Logic ──
  const [timeLeft, setTimeLeft] = useState<string>('24:00:00');
  useEffect(() => {
    if (formData.status !== 'cancelled') {
      setTimeLeft('24:00:00');
      return;
    }

    const timer = setInterval(() => {
      // ฐานเวลา: ใช้ created_date ถ้ามี ถ้าไม่มีใช้เวลาปัจจุบัน (สำหรับเคสที่เพิ่งยกเลิก)
      const baseDate = formData.created_date || new Date().toISOString();
      const cancelledTime = new Date(baseDate).getTime();
      
      if (isNaN(cancelledTime)) {
        setTimeLeft('24:00:00');
        return;
      }

      const endTime = cancelledTime + (24 * 60 * 60 * 1000); // +24 hours
      const now = Date.now();
      const diff = endTime - now;

      if (diff <= 0) {
        setTimeLeft('00:00:00');
        clearInterval(timer);
        return;
      }

      const h = Math.floor(diff / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
    }, 1000);

    return () => clearInterval(timer);
  }, [formData.status, formData.created_date]);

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

  const handleEdit = (row: StockReceiveItem) => {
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
      Tax_Expire_Dat: vehicle.Tax_Expire_Dat ?? '',
      receive_condition: vehicle.receive_condition ?? '',
      current_status: vehicle.current_status ?? '',
      source_from: vehicle.source_from ?? '',
      remark: vehicle.remark ?? '',
      created_by: vehicle.created_by ?? userName,
      created_date: vehicle.created_date ?? ''
    });
    setModalOpen({ ...modals, vehicle: true });
  };

  const statusBadge = (status: string) => {
    const base = "px-3 py-1 rounded-full text-sm font-semibold uppercase tracking-widest shadow-sm border whitespace-nowrap";
    switch (status) {
      case 'received': return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200`}>✓ รับสินค้าแล้ว</span>;
      case 'pending': return <span className={`${base} bg-amber-50 text-amber-600 border-amber-200`}>◷ รอดำเนินการ</span>;
      case 'cancelled': return <span className={`${base} bg-red-50 text-red-500 border-red-200`}>✕ ยกเลิกรายการ</span>;
      default: return null;
    }
  };

  const inputClass = 'w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all font-semibold';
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
    const handleNavClick = (e: Event) => {
      const customEvent = e as CustomEvent<{ path: string }>;
      const { path } = customEvent.detail || {};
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
                icon={TbBuildingWarehouse}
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
                  className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'receive' ? 'text-orange-600 border-orange-500 font-semibold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}
                >
                  <div className="flex items-center gap-2">
                    <TbBuildingWarehouse size={18} />
                    ข้อมูลบิลรับสินค้า
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('vehicles')}
                  className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'vehicles' ? 'text-orange-600 border-orange-500 font-semibold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}
                >
                  <div className="flex items-center gap-2">
                    <TbFileDescription size={18} />
                    รายการเลขถังมวลรถ
                    {vehicleList.length > 0 && (
                      <span className="bg-gray-100 text-gray-500 rounded text-sm font-semibold px-1.5 py-0.5 ml-1">
                        {vehicleList.length}
                      </span>
                    )}
                  </div>
                </button>
                <div className="flex-1" />
                <div className="flex items-center pr-10">
                  <span className="px-3 py-1 bg-orange-50 border border-orange-100 rounded-lg text-sm font-semibold text-orange-600 uppercase tracking-widest italic">
                    {editingId ? `Edit / ${formData.receive_id}` : 'New Transaction'}
                  </span>
                </div>
              </div>

              <div className="flex-1 min-h-0 bg-gray-50/30 p-8">
                {/* ── Void Information Banner (Global for all tabs) ── */}
                {formData.status === 'cancelled' && (
                  <div className="mb-8 flex items-center gap-6 bg-slate-950 text-white rounded-[2rem] px-8 py-6 shadow-2xl border-l-[12px] border-l-red-600 animate-in slide-in-from-top duration-500 overflow-hidden relative group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none" />
                    <div className="p-4 bg-red-600/20 text-red-500 rounded-2xl border border-red-500/30 shrink-0 shadow-lg shadow-red-500/10">
                      <TbBan size={32} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-xl font-bold tracking-tight text-white uppercase">เอกสารฉบับนี้ถูกยกเลิกแล้ว</h3>
                        <span className="px-3 py-0.5 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full">Read-Only Mode</span>
                      </div>
                      <p className="text-slate-400 text-sm font-semibold flex items-center gap-2">
                        <TbInfoCircle className="text-red-500" />
                        เหตุผล: <span className="text-white italic">{formData.cancel_reason || 'ไม่ได้ระบุเหตุผลการยกเลิก'}</span>
                      </p>
                    </div>

                    {/* Countdown Timer Display */}
                    <div className="flex flex-col items-center px-8 border-x border-white/10">
                      <div className="flex items-center gap-2 text-red-500 mb-1">
                        <TbClockHour4 size={18} className="animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em]">Expires In</span>
                      </div>
                      <div className="text-3xl font-black tabular-nums tracking-tighter text-white font-mono">
                        {timeLeft}
                      </div>
                    </div>

                    <div className="text-right pl-6 hidden md:block min-w-[120px]">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">ยกเลิกโดย</p>
                      <p className="text-base font-bold text-white leading-tight">{formData.cancelled_by || 'ไม่ระบุชื่อ'}</p>
                    </div>
                  </div>
                )}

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
                      onCancelImport={handleCancelImport}
                      importedFile={importedFile}
                      isReadOnly={formData.status === 'cancelled'}
                      existingItems={items.map(i => ({ id: i.id, invoice_no: i.invoice_no }))}
                      editingItemId={editingId}
                      userName={userName}
                    />
                  </div>
                ) : (
                  <div>
                    <VehicleTabContent
                      receiveCondition={formData.condition} vehicleForm={vehicleForm} setVehicleForm={setVehicleForm}
                      vehicleList={vehicleList} editingVehicleId={editingVehicleId}
                      isReadOnly={formData.status === 'cancelled'}
                      onOpenBrandModal={() => setModalOpen('brand', true)} onOpenModelModal={() => setModalOpen('model', true)}
                      onOpenColorModal={() => setModalOpen('color', true)} onOpenStorageModal={() => setModalOpen('storage', true)}
                      onChassisBlur={handleChassisBlur}
                      chassisStatus={chassisStatus}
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
                      onEditVehicle={handleEditVehicle} onDeleteVehicle={(id) => setVehicleList(prev => prev.filter(v => v.id !== id))}
                      onCancelEditVehicle={() => { setEditingVehicleId(null); setVehicleForm(prev => ({ ...prev, chassis_no: '', engine_no: '', license_plate: '' })); }}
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
                onSave={() => { }}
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
          <ReceiveDashboard
            items={items}
            filteredItems={filteredItems}
            paginatedItems={paginatedItems}
            totalVehicles={totalVehicles}
            inquiryRows={inquiryRows}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            pageSize={pageSize}
            setPageSize={setPageSize}
            onNew={() => handleNew(true)}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onCancelRequest={handleCancelRequest}
            onOpenRetro={() => { setIsFormOpen(false); setIsRetroModalOpen(true); }}
            userName={userName}
          />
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
        selectedBrand={vehicleForm.brand} onSelectModel={(row) => { setVehicleForm((p) => ({ ...p, model_desc: String(row.model_name ?? row.model_code ?? '') })); setModalOpen('model', false); }}
        colorModalOpen={modals.color} onCloseColor={() => setModalOpen('color', false)} colors={colors}
        onSelectColor={(row) => { setVehicleForm((p) => ({ ...p, color: String(row.color_name ?? row.color_code ?? '') })); setModalOpen('color', false); }}
        storageModalOpen={modals.storage} onCloseStorage={() => setModalOpen('storage', false)}
        onSelectStorage={(row) => { setVehicleForm((p) => ({ ...p, location: String(row.warehouse_code ?? row.warehouse_name ?? '') })); setModalOpen('storage', false); }}
      />
      <ScrollToTop />
      <ActionSpeedDial 
        actions={['print_form']} 
        onAction={(action: string) => {
          if (action === 'print_form') {
            Alert.info('กำลังพิมพ์เอกสาร...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด');
          }
        }} 
        onNew={handleNew} 
        onImport={() => setModalOpen({ ...modals, import: true })} 
      />
    </div>
  );
};

export default StockReceivePage;
