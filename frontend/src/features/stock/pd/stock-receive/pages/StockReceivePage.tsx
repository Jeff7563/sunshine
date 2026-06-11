import { useState, useEffect, useRef } from 'react';
import { Alert } from '@/utils/sweetalert';
import { PageTitle } from '@/components';

import { TbBuildingWarehouse, TbFileDescription, TbReceiptTax, TbPlus, TbDeviceFloppy, TbFileImport, TbPrinter } from 'react-icons/tb';
import { VoidInformationBanner } from '@/features/stock/components';
import { ScrollToTop, StickyFormHeader, InquiryButton, ActionSpeedDial, LineTabs } from '@/components';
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
    userName, fetchItems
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
    globalThis.addEventListener('pathname-click', handleNavClick);
    return () => globalThis.removeEventListener('pathname-click', handleNavClick);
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
          <div className="flex flex-col h-full bg-gray-50/50">
            <StickyFormHeader
              title="บันทึกรับรถเข้าสต็อก"
              icon={TbBuildingWarehouse}
              onBack={() => { resetForm(); setIsFormOpen(false); }}
              onSave={formData.status === 'pending' ? handleSave : undefined}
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

            <div className="flex-1 p-6 flex gap-6 max-w-[1600px] mx-auto w-full">
               
               {/* Left Column (Steps & Tools) */}
               <div className="w-[300px] shrink-0 flex flex-col gap-6 sticky top-24 h-max pb-6 pr-2">
                  
                  {/* Step Card */}
                  <div className="bg-white rounded-xl shadow-sm border border-zinc-200 p-5">
                      <h3 className="text-[13px] font-bold text-zinc-800 mb-4 uppercase tracking-wider">ขั้นตอนการทำงาน</h3>
                      
                      <button 
                         onClick={() => setActiveTab('receive')}
                         className={`w-full text-left p-3 rounded-xl border-2 transition-all ${activeTab === 'receive' ? 'border-orange-500 bg-orange-50/50' : 'border-transparent hover:bg-zinc-50'}`}
                      >
                         <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-black text-sm ${activeTab === 'receive' ? 'bg-orange-500 text-white' : 'bg-zinc-100 text-zinc-400'}`}>1</div>
                            <div className="flex-1 min-w-0">
                               <p className={`text-[13px] font-bold truncate ${activeTab === 'receive' ? 'text-orange-700' : 'text-zinc-700'}`}>ข้อมูลบิลรับสินค้า</p>
                               <p className="text-[11px] text-zinc-500 truncate">บันทึกรายละเอียดเอกสาร</p>
                            </div>
                         </div>
                      </button>

                      {/* Line connector */}
                      <div className="w-0.5 h-4 bg-zinc-200 ml-7 my-1"></div>

                      <button 
                         onClick={() => setActiveTab('vehicles')}
                         className={`w-full text-left p-3 rounded-xl border-2 transition-all ${activeTab === 'vehicles' ? 'border-orange-500 bg-orange-50/50' : 'border-transparent hover:bg-zinc-50'}`}
                      >
                         <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-black text-sm ${activeTab === 'vehicles' ? 'bg-orange-500 text-white' : 'bg-zinc-100 text-zinc-400'}`}>2</div>
                            <div className="flex-1 min-w-0">
                               <p className={`text-[13px] font-bold truncate ${activeTab === 'vehicles' ? 'text-orange-700' : 'text-zinc-700'}`}>รายการเลขถังมวลรถ</p>
                               <p className="text-[11px] text-zinc-500 truncate">{vehicleList.length} รายการที่บันทึกแล้ว</p>
                            </div>
                         </div>
                      </button>
                  </div>

                  {/* Tools Card */}
                  <div className="bg-white rounded-xl shadow-sm border border-zinc-200 p-5">
                      <h3 className="text-[13px] font-bold text-zinc-800 mb-4 uppercase tracking-wider">เครื่องมือ (Tools)</h3>
                      <div className="flex flex-col gap-2">

                         <button onClick={() => setModalOpen('import', true)} className="w-full flex items-center justify-center gap-2 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 p-3 rounded-xl font-bold text-[13px] transition-colors">
                            <TbFileImport className="w-5 h-5 text-zinc-400" /> นำเข้าข้อมูล Excel
                         </button>
                         <button onClick={() => Alert.info('กำลังพิมพ์เอกสาร...')} className="w-full flex items-center justify-center gap-2 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-700 p-3 rounded-xl font-bold text-[13px] transition-colors">
                            <TbPrinter className="w-5 h-5 text-zinc-400" /> พิมพ์เอกสาร
                         </button>
                      </div>
                  </div>
               </div>

               {/* Right Column (Main Form) */}
               <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0">
                   <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
                       <div className="flex items-center gap-2 text-zinc-800">
                           {activeTab === 'receive' ? (
                               <><TbBuildingWarehouse className="text-orange-500 w-6 h-6" /> <PageTitle>ข้อมูลบิลรับสินค้า</PageTitle></>
                           ) : (
                               <><TbFileDescription className="text-orange-500 w-6 h-6" /> <PageTitle>รายการเลขถังมวลรถ</PageTitle></>
                           )}
                       </div>
                       <span className="px-3 py-1 bg-orange-50 border border-orange-100 rounded-lg text-xs font-semibold text-orange-600 uppercase tracking-widest italic">
                           {editingId ? `View Mode / ${formData.receive_id}` : 'New Transaction'}
                       </span>
                   </div>

                   <div className="p-6">
                       {formData.status === 'cancelled' && (
                          <div className="mb-6">
                            <VoidInformationBanner
                              reason={formData.cancel_reason}
                              cancelledBy={formData.cancelled_by}
                              recordDate={formData.cancelled_date}
                            />
                          </div>
                       )}

                       {activeTab === 'receive' ? (
                            <ReceiveTabContent
                                formData={formData} setFormData={setFormData}
                                activeBranches={activeBranches} activeWarehouses={activeWarehouses} creditorOptions={creditorOptions}
                                onOpenBranchModal={() => setModalOpen('branch', true)}
                                onOpenCreditorModal={() => setModalOpen('creditor', true)}
                                onOpenWarehouseModal={() => setModalOpen('warehouse', true)}
                                errors={receiveErrors}
                                onClearError={(field: string) => setReceiveErrors((prev) => ({ ...prev, [field]: undefined }))}
                                onImportExcel={handleImportExcel}
                                onCancelImport={handleCancelImport}
                                importedFile={importedFile}
                                isReadOnly={formData.status !== 'pending'}
                                existingItems={allItems.filter(i => i.status !== 'cancelled').flatMap(i => {
                                    const invoices = [];
                                    if (i.invoice_no) invoices.push({ id: i.id, invoice_no: i.invoice_no, ref_id: i.receive_id });
                                    i.vehicles.forEach(v => {
                                        const vInv = v.invoice_no || v.tax_invoice_no;
                                        if (vInv && vInv !== i.invoice_no) {
                                            invoices.push({ id: i.id, invoice_no: vInv, ref_id: i.receive_id });
                                        }
                                    });
                                    return invoices;
                                })}
                                editingItemId={editingId}
                            />
                       ) : (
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
                                onEditVehicle={handleEditVehicle} onDeleteVehicle={(id: number) => setVehicleList(prev => prev.filter(v => v.id !== id))}
                                onCancelEditVehicle={() => { setEditingVehicleId(null); setVehicleForm(prev => ({ ...prev, chassis_no: '', engine_no: '', license_plate: '' })); }}
                            />
                       )}
                   </div>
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
                onBack={() => setIsRetroModalOpen(false)}
                onSave={() => retroRef.current?.handleSave()}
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
      {!isFormOpen && (
        <ActionSpeedDial 
          actions={['print_form']} 
          onAction={(action: any) => {
            if (action === 'print_form') {
              Alert.info('กำลังพิมพ์เอกสาร...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด');
            }
          }} 
          onNew={() => handleNew(false)} 
          onImport={() => setModalOpen('import', true)} 
        />
      )}
    </div>
  );
};

export default StockReceivePage;
