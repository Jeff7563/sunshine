import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '@/utils/sweetalert';
import { useLeaveConfirmation } from '@/regionAPI/hooks/useLeaveConfirmation';
import { PageTitle, StickyFormHeader, ScrollToTop, StepFormLayout } from '@/components';
import { ModalFrame } from '@/components/ui/Modal';

import { TbBuildingWarehouse, TbFileDescription, TbReceiptTax, TbPlus, TbDeviceFloppy, TbFileImport, TbPrinter, TbInfoCircle, TbFileSpreadsheet, TbX, TbFileExcel, TbBarcode } from 'react-icons/tb';
import { VoidInformationBanner } from '@/features/stock/components';
import { Button } from '@/components';
import { formatDate } from '@/utils/format';
import ReceiveTabContent from '../components/ReceiveTabContent';
import VehicleTabContent from '../components/VehicleTabContent';
import ReceiveLookupModals from '../components/ReceiveLookupModals';
import { useStockReceiveForm } from '../hooks/useStockReceiveForm';
import { useVendorCompany } from "@/regionAPI";
import type { BranchItem } from '@/features/parameters/setup-organization/branch/types';
import type { WarehouseItem } from '@/features/parameters/setup-organization/warehouse/types';
import type { ReceiveVehicleItem, StockReceiveItem } from '../types';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const StockReceivePage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    allItems, filteredItems, branches, warehouses, brands, models, colors,
    activeTab, setActiveTab, editingId,
    modals, setModalOpen,
    formData, setFormData, vehicleList, setVehicleList,
    vehicleForm, setVehicleForm, editingVehicleId, setEditingVehicleId,
    receiveErrors, setReceiveErrors,
    resetForm, handleEdit: originalHandleEdit, handleSave,
    handleImportExcel, confirmImportExcel, closePreviewModal, handleCancelImport,
    handleChassisBlur, handleEngineBlur,
    importedFile, chassisStatus, engineStatus,
    previewImportData,
    userName, fetchItems, setIsFormOpen,
    isTransactionActive, setIsTransactionActive
  } = useStockReceiveForm();

  // On mount, check if there is an editItem in state
  useEffect(() => {
    setIsFormOpen(true);
    if (location.state?.editItem) {
      originalHandleEdit(location.state.editItem);
      // clear the state so it doesn't re-trigger on refresh
      window.history.replaceState({}, document.title);
    } else {
      resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Browser back navigation intercept ──
  const { handleGoBack } = useLeaveConfirmation({
    shouldConfirm: isTransactionActive || Boolean(editingId),
    onConfirmLeave: () => {
      setIsTransactionActive(false);
      resetForm();
    },
    backUrl: '/stock/receive/history'
  });

  const handleEditVehicleFromList = (v: ReceiveVehicleItem) => {
    handleEditVehicle(v);
    setActiveTab('vehicle_form');
  };

  const handleNew = (isQuickAction = false) => {
    const startNew = () => {
      resetForm();
      setActiveTab('receive');
      setIsFormOpen(true);
      setIsTransactionActive(true);
    };

    if (isTransactionActive || editingId) {
      Alert.confirm('ยกเลิกรายการ?', 'คุณต้องการยกเลิกการทำรายการนี้ใช่หรือไม่? ข้อมูลที่กรอกไว้จะถูกล้างทั้งหมด').then((result) => {
        if (result.isConfirmed) {
          resetForm();
          setIsTransactionActive(false);
          setActiveTab('receive');
        }
      });
      return;
    }

    if (isQuickAction) {
      startNew();
      return;
    }

    startNew();
  };

  const activeBranches = branches.filter((b: BranchItem) => b.is_active);
  const activeWarehouses = warehouses.filter((w: WarehouseItem) => w.is_active && (formData.branch_id === 0 || w.branch_id === formData.branch_id));

  const modelLookupData = models.map((m: any) => ({
    model_id: m.model_id,
    model_code: `M-${m.model_id}`,
    model_name: m.model_name,
    brand_name: brands.find((b: any) => b.brand_id === m.brand_id)?.brand_name ?? '',
  }));

  const { data: vendors } = useVendorCompany();

  const creditorOptions = Array.from(
    new Map(
      [...(vendors || []), ...filteredItems]
        .filter((i: any) => i.vendor_id || i.vendor_name || i.supplier_id || i.creditor_code || i.creditor_name)
        .map((i: any) => [
          `${i.vendor_id || i.supplier_id || i.creditor_code}-${i.vendor_name || i.creditor_name}`,
          { 
            id: i.vendor_id || i.supplier_id || i.creditor_code,
            supplier_id: String(i.vendor_id || i.supplier_id || i.creditor_code), 
            creditor_code: String(i.vendor_id || i.supplier_id || i.creditor_code),
            creditor_name: i.vendor_name || i.creditor_name 
          },
        ])
    ).values()
  );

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



  const stepItems = [
    {
      id: 'receive',
      title: 'ข้อมูลบิลรับสินค้า',
      subtitle: 'บันทึกรายละเอียดเอกสาร',
      isActive: activeTab === 'receive',
      onClick: () => setActiveTab('receive')
    },
    {
      id: 'vehicle_form',
      title: 'บันทึกรายละเอียดรถ',
      subtitle: 'กรอกข้อมูลรถยนต์',
      isActive: activeTab === 'vehicle_form',
      onClick: () => setActiveTab('vehicle_form')
    },
    {
      id: 'vehicle_list',
      title: 'รายการรับรถรวม',
      subtitle: `${vehicleList.length} รายการที่บันทึกแล้ว`,
      isActive: activeTab === 'vehicle_list',
      onClick: () => setActiveTab('vehicle_list')
    }
  ];

  const tools = (
    <>
      {!(Boolean(formData.branch_id && formData.receive_date && formData.source_from)) && formData.status === 'pending' && (
        <div className="flex items-start gap-1.5 text-amber-600 bg-amber-50/50 border border-amber-100 rounded-lg px-2.5 py-1.5 flex-1 xl:w-full">
          <TbInfoCircle size={14} className="shrink-0 mt-0.5" />
          <BodyText as="span" className="text-[11px] font-medium leading-tight">กรุณาเลือกสาขาและประเภทที่มาก่อนนำเข้า Excel</BodyText>
        </div>
      )}

      <input
        type="file"
        id="excel-import-input"
        className="hidden"
        accept=".xlsx,.xls"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          try {
            const { importFromExcel } = await import('@/features/stock/utils/excelUtils');
            const items = await importFromExcel(file);
            handleImportExcel(items, { fileName: file.name, vehicleCount: items.length });
          } catch {
            alert('ไม่สามารถนำเข้าข้อมูลได้ กรุณาตรวจสอบไฟล์ Excel อีกครั้ง');
          }
        }}
        onClick={(e) => { (e.target as HTMLInputElement).value = '' }}
      />

      <button 
        type="button"
        onClick={() => document.getElementById('excel-import-input')?.click()}
        disabled={!(Boolean(formData.branch_id && formData.receive_date && formData.source_from)) || formData.status !== 'pending'}
        className="flex-1 xl:w-full text-left p-2 rounded-xl border border-zinc-200 hover:border-primary-500 hover:bg-primary-50 transition-all group disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-zinc-200 disabled:hover:bg-transparent"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center group-hover:bg-primary-500 group-hover:text-white transition-colors shrink-0">
            <TbFileExcel size={18} />
          </div>
          <div className="min-w-0">
            <BodyText as="p" className="text-[12px] font-medium text-zinc-700 group-hover:text-primary-700 truncate">นำเข้า Excel</BodyText>
            <BodyText as="p" className="text-[10px] text-zinc-500 truncate">อัปโหลดไฟล์ (.xlsx)</BodyText>
          </div>
        </div>
      </button>

      {formData.status === 'completed' && (
        <button 
          onClick={handlePrintBarcode}
          className="flex-1 xl:w-full text-left p-2 rounded-xl border border-zinc-200 hover:border-blue-500 hover:bg-blue-50 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors shrink-0">
              <TbBarcode size={18} />
            </div>
            <div className="min-w-0">
              <BodyText as="p" className="text-[12px] font-medium text-zinc-700 group-hover:text-blue-700 truncate">พิมพ์บาร์โค้ด</BodyText>
              <BodyText as="p" className="text-[10px] text-zinc-500 truncate">พิมพ์บาร์โค้ดรถทุกคัน</BodyText>
            </div>
          </div>
        </button>
      )}
    </>
  );

  return (
    <StepFormLayout
      header={
        <StickyFormHeader
          title="บันทึกรับรถเข้าสต็อก"
          icon={TbBuildingWarehouse}
          onBack={handleGoBack}
          onSave={formData.status === 'pending' ? handleSave : undefined}
          recorderName={formData.created_by || userName || '-'}
          recordDate={formatMetaDate(formData.created_date) || '-'}
          docNo={formData.receive_id || '--'}
          docLabel="Receive ID"
          saveLabel="บันทึกข้อมูล"
          leftActions={null}
        />
      }
      steps={stepItems}
      tools={tools}
    >
      {/* Right Column (Main Form Content) - Handled by activeTab */}
      {/* Right Column (Main Form) */}
      <div className="flex-1 bg-white rounded-xl shadow-sm border border-zinc-200 flex flex-col min-w-0 relative">
                <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-zinc-800">
                        {activeTab === 'receive' ? (
                            <><TbBuildingWarehouse className="text-primary-500 w-6 h-6" /> <PageTitle>ข้อมูลบิลรับสินค้า</PageTitle></>
                        ) : activeTab === 'vehicle_form' ? (
                            <><TbFileDescription className="text-primary-500 w-6 h-6" /> <PageTitle>บันทึกรายละเอียดรถเข้าสต็อก</PageTitle></>
                        ) : (
                            <><TbFileDescription className="text-primary-500 w-6 h-6" /> <PageTitle>รายการรถที่บันทึกไว้</PageTitle></>
                        )}
                    </div>
                    <BodyText as="span" className="px-3 py-1.5 bg-primary-50 border border-primary-100 rounded-lg text-xs font-medium text-primary-600 uppercase tracking-widest italic">
                        {editingId ? `View Mode / ${formData.receive_id}` : 'รายการใหม่'}
                    </BodyText>
                </div>

                <div className="p-6">
                    {/* ── Excel Import Banner ── */}
                    {importedFile && (
                      <div className="flex items-center gap-4 bg-primary-500 text-white rounded-2xl px-6 py-4 mb-6 shadow-lg shadow-primary-200/40 animate-in slide-in-from-top duration-300">
                        <div className="p-2 bg-white/20 rounded-xl shrink-0">
                          <TbFileSpreadsheet size={22} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <BodyText as="p" className="text-xs font-medium uppercase tracking-widest opacity-80 leading-none">ไฟล์ที่นำเข้า</BodyText>
                          <BodyText as="p" className="text-base font-medium leading-tight mt-0.5 truncate">{importedFile.fileName}</BodyText>
                        </div>
                        <div className="text-center px-5 border-x border-white/20">
                          <BodyText as="p" className="text-xs font-medium uppercase tracking-widest opacity-80 leading-none">จำนวนรถรวม</BodyText>
                          <BodyText as="p" className="text-base font-medium leading-tight mt-0.5">{importedFile.vehicleCount} <BodyText as="span" className="text-sm font-medium opacity-80">คัน</BodyText></BodyText>
                        </div>
                        <div className="text-center px-5 border-r border-white/20">
                          <BodyText as="p" className="text-xs font-medium uppercase tracking-widest opacity-80 leading-none">นำเข้าตามสถานะ</BodyText>
                          <BodyText as="p" className="text-base font-medium leading-tight mt-0.5">{formData.source_from || '-'}</BodyText>
                        </div>
                        {formData.status === 'pending' && (
                          <button
                            type="button"
                            onClick={handleCancelImport}
                            className="shrink-0 flex items-center gap-2 px-4 py-2 bg-white/15 hover:bg-white/25 border border-white/30 rounded-xl text-sm font-bold transition-all active:scale-95"
                          >
                            <TbX size={16} />
                            ยกเลิก Excel นี้
                          </button>
                        )}
                      </div>
                    )}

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
                            onOpenInvoiceIssuerModal={() => setModalOpen('invoice_issuer', true)}
                            onOpenWarehouseModal={() => setModalOpen('warehouse', true)}
                            errors={receiveErrors}
                            onClearError={(field: string) => setReceiveErrors((prev) => ({ ...prev, [field]: undefined }))}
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
                            activeTab={activeTab === 'vehicle_form' || activeTab === 'vehicle_list' ? activeTab : undefined}
                            receiveCondition={formData.condition} vehicleForm={vehicleForm} setVehicleForm={setVehicleForm}
                            vehicleList={vehicleList} editingVehicleId={editingVehicleId}
                            isReadOnly={formData.status !== 'pending'}
                            onOpenBrandModal={() => setModalOpen('brand', true)} onOpenModelModal={() => setModalOpen('model', true)}
                            onOpenColorModal={() => setModalOpen('color', true)} onOpenStorageModal={() => setModalOpen('storage', true)}
                            onOpenInvoiceIssuerModal={() => setModalOpen('invoice_issuer', true)}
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
                                setActiveTab('vehicle_list');
                            }}
                            onEditVehicle={(v) => { handleEditVehicleFromList(v); }}
                            onDeleteVehicle={(id: number) => setVehicleList(prev => prev.filter(v => v.id !== id))}
                            onCancelEditVehicle={() => { setEditingVehicleId(null); setVehicleForm(prev => ({ ...prev, chassis_no: '', engine_no: '', license_plate: '' })); }}
                        />
                    )}
                </div>
            </div>

      <ReceiveLookupModals
        branchModalOpen={modals.branch} onCloseBranch={() => setModalOpen('branch', false)}
        activeBranches={activeBranches} onSelectBranch={(row) => { setFormData((p) => ({ ...p, branch_id: Number(row.id), warehouse_id: 0 })); setModalOpen('branch', false); }}
        warehouseModalOpen={modals.warehouse} onCloseWarehouse={() => setModalOpen('warehouse', false)}
        activeWarehouses={activeWarehouses} onSelectWarehouse={(row) => { setFormData((p) => ({ ...p, warehouse_id: Number(row.id) })); setModalOpen('warehouse', false); }}
        creditorOptions={creditorOptions} creditorModalOpen={modals.creditor} onCloseCreditor={() => setModalOpen('creditor', false)}
        onSelectCreditor={(row) => { setFormData((p) => ({ ...p, supplier_id: String(row.creditor_code ?? row.supplier_id ?? ''), creditor_name: String(row.creditor_name ?? '') })); setModalOpen('creditor', false); }}
        invoiceIssuerModalOpen={modals.invoice_issuer} onCloseInvoiceIssuer={() => setModalOpen('invoice_issuer', false)}
        onSelectInvoiceIssuer={(row) => { 
          if (activeTab === 'receive') {
            setFormData((p) => ({ ...p, invoice_issuer_name: String(row.creditor_name ?? '') })); 
          } else {
            setVehicleForm((p) => ({ ...p, invoice_issuer_name: String(row.creditor_name ?? '') }));
          }
          setModalOpen('invoice_issuer', false); 
        }}
        brandModalOpen={modals.brand} onCloseBrand={() => setModalOpen('brand', false)} brands={brands}
        onSelectBrand={(row) => { setVehicleForm((p) => ({ ...p, brand: String(row.brand_name ?? row.brand_code ?? '') })); setModalOpen('brand', false); }}
        modelModalOpen={modals.model} onCloseModel={() => setModalOpen('model', false)} modelLookupData={modelLookupData}
        selectedBrand={vehicleForm.brand} onSelectModel={(row) => { setVehicleForm((p) => ({ ...p, model_desc: String(row.model_name ?? row.model_code ?? ''), type_code: String(row.model_code ?? '') })); setModalOpen('model', false); }}
        colorModalOpen={modals.color} onCloseColor={() => setModalOpen('color', false)} colors={colors}
        onSelectColor={(row) => { setVehicleForm((p) => ({ ...p, color: String(row.color_name ?? row.color_code ?? '') })); setModalOpen('color', false); }}
        storageModalOpen={modals.storage} onCloseStorage={() => setModalOpen('storage', false)}
        onSelectStorage={(row) => { setVehicleForm((p) => ({ ...p, location: String(row.warehouse_code ?? row.warehouse_name ?? '') })); setModalOpen('storage', false); }}
      />
      {previewImportData && (
        <ModalFrame title="ตัวอย่างข้อมูลนำเข้า (Preview)" onClose={closePreviewModal} maxWidth="5xl">
          <div className="p-6 flex flex-col gap-4">
            <div className="bg-primary-50 border border-primary-200 text-primary-700 p-3 rounded-lg text-sm">
              พบรถทั้งหมด <strong>{previewImportData.items.length}</strong> คัน จากไฟล์ {previewImportData.fileInfo.fileName}
            </div>
            
            <div className="flex flex-col gap-4 max-h-[500px] overflow-y-auto pr-2">
              {Object.entries(
                previewImportData.items.reduce((acc, item) => {
                  const key = item.tax_invoice_no || item.invoice_no || 'ไม่ระบุเลขใบกำกับ';
                  if (!acc[key]) acc[key] = [];
                  acc[key].push(item);
                  return acc;
                }, {} as Record<string, typeof previewImportData.items>)
              ).map(([invoiceNo, items]) => (
                <details key={invoiceNo} className="group border border-zinc-200 rounded-xl bg-white overflow-hidden" open>
                  <summary className="px-5 py-3.5 bg-zinc-50 flex items-center justify-between cursor-pointer hover:bg-zinc-100 transition-colors select-none outline-none">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                        <TbReceiptTax size={18} />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-zinc-800">เลขใบกำกับ: {invoiceNo}</div>
                        <div className="text-xs text-zinc-500 mt-0.5">จำนวนรถ: {items.length} คัน</div>
                      </div>
                    </div>
                    <div className="text-zinc-400 group-open:rotate-180 transition-transform">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </div>
                  </summary>
                  <div className="border-t border-zinc-200 overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-zinc-50 text-xs text-zinc-500 uppercase">
                        <tr>
                          <th className="px-4 py-3">#</th>
                          <th className="px-4 py-3">เลขตัวถัง</th>
                          <th className="px-4 py-3">เลขเครื่อง</th>
                          <th className="px-4 py-3">ยี่ห้อ/รุ่น</th>
                          <th className="px-4 py-3">สี</th>
                          <th className="px-4 py-3">สถานะตรวจพบ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-200">
                        {items.map((item, idx) => (
                          <tr key={idx} className={item.importError ? "bg-red-50" : "hover:bg-zinc-50"}>
                            <td className="px-4 py-3">{idx + 1}</td>
                            <td className="px-4 py-3 font-medium">{item.chassis_no || '-'}</td>
                            <td className="px-4 py-3">{item.engine_no || '-'}</td>
                            <td className="px-4 py-3">{item.brand} {item.model_desc} {item.sub_model}</td>
                            <td className="px-4 py-3">{item.color}</td>
                            <td className="px-4 py-3">
                              {item.importError ? (
                                <span className="text-red-600 font-medium">❌ {item.importError}</span>
                              ) : (
                                <span className="text-green-600 font-medium">✅ พร้อมนำเข้า</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              ))}
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <Button variant="outline" onClick={closePreviewModal}>
                ยกเลิก
              </Button>
              <Button 
                variant="primary" 
                onClick={confirmImportExcel}
                disabled={previewImportData.items.some((i: any) => i.importError) || previewImportData.items.length === 0}
              >
                ยืนยันนำเข้ารถ {previewImportData.items.filter((i: any) => !i.importError).length} คัน
              </Button>
            </div>
          </div>
        </ModalFrame>
      )}
      <ScrollToTop />
    </StepFormLayout>
  );
};

export default StockReceivePage;
