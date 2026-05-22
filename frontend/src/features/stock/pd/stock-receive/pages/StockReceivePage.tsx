import { useState, useEffect, useRef } from 'react';
import { Alert } from '@/utils/sweetalert';

import { TbBuildingWarehouse, TbFileDescription, TbReceiptTax } from 'react-icons/tb';
import { VoidInformationBanner } from '@/features/stock/components';
import { ScrollToTop, StickyFormHeader } from '@/components/layout';
import { InquiryButton } from '@/components/forms';
import { ActionSpeedDial } from '@/components/navigation';
import { formatDate } from '@/utils/format';
import ReceiveTabContent from '../components/ReceiveTabContent';
import VehicleTabContent from '../components/VehicleTabContent';
import ReceiveLookupModals from '../components/ReceiveLookupModals';
import RetroactiveTaxInvoiceContent from '../components/RetroactiveTaxInvoiceContent';
import ReceiveDashboard from '../components/ReceiveDashboard';
import { useStockReceiveForm } from '../hooks/useStockReceiveForm';
import type { BranchItem } from '@/features/parameters/setup-organization/branch/types';
import type { WarehouseItem } from '@/features/parameters/setup-organization/warehouse/types';
import type { ReceiveVehicleItem, StockReceiveItem } from '../types';

const StockReceivePage = () => {
  const {
    items, allItems, filteredItems, branches, warehouses, brands, models, colors,
    searchTerm, setSearchTerm, activeTab, setActiveTab, editingId,
    selectedReceiveId, isFormOpen, setIsFormOpen,
    statusFilter, setStatusFilter,
    dateFilterVal, setDateFilterVal,
    modals, setModalOpen,
    formData, setFormData, vehicleList, setVehicleList,
    vehicleForm, setVehicleForm, editingVehicleId, setEditingVehicleId,
    receiveErrors, setReceiveErrors,
    resetForm, handleEdit: originalHandleEdit, handleDelete, handleCancelRequest, handleSave,
    handleImportExcel, handleCancelImport,
    handleChassisBlur, handleEngineBlur,
    importedFile, chassisStatus, engineStatus,
    validateForm, userName, fetchItems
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

  const handleEdit = (row: StockReceiveItem) => {
    setIsRetroModalOpen(false);
    originalHandleEdit(row);
  };

  const [isRetroModalOpen, setIsRetroModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const retroRef = useRef<any>(null);

  const activeBranches = branches.filter((b: BranchItem) => b.is_active);
  const activeWarehouses = warehouses.filter((w: WarehouseItem) => w.is_active && (formData.branch_id === 0 || w.branch_id === formData.branch_id));

  const modelLookupData = models.map((m: any) => ({
    model_id: m.model_id,
    model_code: `M-${m.model_id}`,
    model_name: m.model_name,
    brand_name: brands.find((b: any) => b.brand_id === m.brand_id)?.brand_name ?? '',
  }));

  const UI_CREDITORS = [
    { supplier_id: 'CRD-001', creditor_name: 'บริษัท ไทยฮอนด้า จำกัด' },
    { supplier_id: 'CRD-002', creditor_name: 'บริษัท ไทยยามาฮ่ามอเตอร์ จำกัด' },
    { supplier_id: 'CRD-003', creditor_name: 'บริษัท คาวาซากิ มอเตอร์ เอ็นเตอร์ไพรส์ (ประเทศไทย) จำกัด' },
  ];

  const creditorOptions = Array.from(
    new Map(
      [...UI_CREDITORS, ...filteredItems]
        .filter((i: any) => i.supplier_id || i.creditor_code || i.creditor_name)
        .map((i: any) => [
          `${i.supplier_id || i.creditor_code}-${i.creditor_name}`,
          { 
            id: i.supplier_id || i.creditor_code,
            supplier_id: i.supplier_id || i.creditor_code, 
            creditor_code: i.supplier_id || i.creditor_code,
            creditor_name: i.creditor_name 
          },
        ])
    ).values()
  );

  const totalVehicles = items.reduce((sum, item) => sum + (item.vehicles?.length || 0), 0);

  const inquiryRows = filteredItems.map((item) => ({
    ...item,
    transfer_no: item.delivery_no,
    receive_date_display: formatDate(item.receive_date),
    vehicle_count_display: `${item.vehicles?.length || 0} คัน`,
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
      created_date: vehicle.created_date ?? '',
      contract_no: vehicle.contract_no ?? '',
      cost_before_vat: vehicle.cost_before_vat ?? 0,
      cost_vat: vehicle.cost_vat ?? 0,
      cost_total: vehicle.cost_total ?? 0,
      repair_before_vat: vehicle.repair_before_vat ?? 0,
      repair_vat: vehicle.repair_vat ?? 0,
      repair_total: vehicle.repair_total ?? 0,
      total_before_vat: vehicle.total_before_vat ?? 0,
      total_vat: vehicle.total_vat ?? 0,
      total_cost: vehicle.total_cost ?? 0,
      tax_invoice_no: vehicle.tax_invoice_no ?? '',
      tax_invoice_date: vehicle.tax_invoice_date ?? '',
      transfer_no: vehicle.transfer_no ?? '',
      transfer_date: vehicle.transfer_date ?? '',
      credit_note_no: vehicle.credit_note_no ?? '',
      credit_note_date: vehicle.credit_note_date ?? '',
      product_type: vehicle.product_type ?? '',
    });
    setModalOpen('vehicle', true);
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

  // 🔄 REFRESH: เมื่อปิดหน้าจอใบกำกับภาษีย้อนหลัง ให้ดึงข้อมูลใหม่เพื่อไม่ให้ข้อมูลในตาราง Dashboard สับสน/Stale
  useEffect(() => {
    if (!isRetroModalOpen) {
      fetchItems(statusFilter);
    }
  }, [isRetroModalOpen, fetchItems, statusFilter]);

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
                onSave={formData.status === 'pending' ? handleSave : undefined}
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
                      { key: 'vehicle_count_display', label: 'จำนวนรถ' },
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
                    {editingId ? `View Mode / ${formData.receive_id}` : 'New Transaction'}
                  </span>
                </div>
              </div>

              <div className="flex-1 min-h-0 bg-gray-50/30 p-8">
                {/* ── Void Information Banner (Global for all tabs) ── */}
                {formData.status === 'cancelled' && (
                  <VoidInformationBanner
                    reason={formData.cancel_reason}
                    cancelledBy={formData.cancelled_by}
                    recordDate={formData.cancelled_date}
                  />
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
                      isReadOnly={formData.status !== 'pending'}
                      existingItems={allItems.filter(i => i.status !== 'cancelled').flatMap(i => {
                        const invoices = [];
                        // จากหัวบิล
                        if (i.invoice_no) invoices.push({ id: i.id, invoice_no: i.invoice_no, ref_id: i.receive_id });
                        
                        // จากในตัวรถ (เช็คทั้ง 2 ฟิลด์ที่อาจจะซ้ำซ้อนกัน)
                        i.vehicles.forEach(v => {
                          const vInv = v.invoice_no || v.tax_invoice_no;
                          if (vInv && vInv !== i.invoice_no) {
                            invoices.push({ id: i.id, invoice_no: vInv, ref_id: i.receive_id });
                          }
                        });
                        return invoices;
                      })}
                      editingItemId={editingId}
                      userName={userName}
                    />
                  </div>
                ) : (
                  <div>
                    <VehicleTabContent
                      receiveCondition={formData.condition} vehicleForm={vehicleForm} setVehicleForm={setVehicleForm}
                      vehicleList={vehicleList} editingVehicleId={editingVehicleId}
                      isReadOnly={formData.status !== 'pending'}
                      onOpenBrandModal={() => setModalOpen('brand', true)} onOpenModelModal={() => setModalOpen('model', true)}
                      onOpenColorModal={() => setModalOpen('color', true)} onOpenStorageModal={() => setModalOpen('storage', true)}
                      onChassisBlur={handleChassisBlur}
                      chassisStatus={chassisStatus}
                      onEngineBlur={handleEngineBlur}
                      engineStatus={engineStatus}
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
                onSave={() => retroRef.current?.handleSave()}
                onExit={() => setIsRetroModalOpen(false)}
                recorderName={userName}
                recordDate={formatDate(new Date())}
                docNo="--"
                docLabel="Doc No."
                saveLabel="บันทึก"
              />
              <div className="p-8">
                <RetroactiveTaxInvoiceContent ref={retroRef} />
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
            setStatusFilter={setStatusFilter as any}
            dateFilterVal={dateFilterVal}
            setDateFilterVal={setDateFilterVal}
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
        selectedBrand={vehicleForm.brand} onSelectModel={(row) => { setVehicleForm((p) => ({ ...p, model_desc: String(row.model_name ?? row.model_code ?? ''), type_code: String(row.model_code ?? '') })); setModalOpen('model', false); }}
        colorModalOpen={modals.color} onCloseColor={() => setModalOpen('color', false)} colors={colors}
        onSelectColor={(row) => { setVehicleForm((p) => ({ ...p, color: String(row.color_name ?? row.color_code ?? '') })); setModalOpen('color', false); }}
        storageModalOpen={modals.storage} onCloseStorage={() => setModalOpen('storage', false)}
        onSelectStorage={(row) => { setVehicleForm((p) => ({ ...p, location: String(row.warehouse_code ?? row.warehouse_name ?? '') })); setModalOpen('storage', false); }}
      />
      <ScrollToTop />
      <ActionSpeedDial 
        actions={['print_form']} 
        onAction={(action: any) => {
          if (action === 'print_form') {
            Alert.info('กำลังพิมพ์เอกสาร...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด');
          }
        }} 
        onNew={handleNew} 
        onImport={() => setModalOpen('import', true)} 
      />
    </div>
  );
};

export default StockReceivePage;
