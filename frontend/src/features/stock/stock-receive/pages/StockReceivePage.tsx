import { useState, useEffect } from 'react';
import { FaArrowRight, FaArrowLeft, FaBoxOpen } from 'react-icons/fa6';
import { TbTruckDelivery, TbFileDescription, TbReceiptTax, TbUserCircle, TbCalendarSearch } from 'react-icons/tb';
import { InquiryButton, SearchBar } from '../../components';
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

  const handleEdit = (row: any) => {
    setIsRetroModalOpen(false);
    originalHandleEdit(row);
  };

  const [isRetroModalOpen, setIsRetroModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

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

  // Metadata Format Helper (DD/MM/YYYY HH:mm)
  const formatMetaDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const datePart = d.toLocaleDateString('th-TH', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timePart = d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false });
    return `${datePart} ${timePart}`;
  };
  
  // Reset form when clicking the same nav link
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

  // Determine current view mode for exclusive rendering
  const viewMode = isRetroModalOpen ? 'retro' : isFormOpen ? 'receive' : 'dashboard';

  // Strict mutually exclusive rendering logic
  const renderContent = () => {
    switch (viewMode) {
      case 'receive':
        return (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col">
              {/* Header Bar (Static Flow) */}
              <div className="bg-white px-6 py-5 border-b border-gray-200 flex items-center justify-between gap-4 shrink-0 shadow-sm relative z-10">
                <div className="flex-1 flex items-center gap-2">
                  <button 
                    type="button" 
                    onClick={() => { resetForm(); setActiveTab('receive'); }} 
                    className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-lg bg-blue-50/50 hover:bg-blue-100 text-[13px] font-bold text-blue-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm"
                  >
                    <div className="w-5 h-5 rounded-md bg-blue-100 flex items-center justify-center font-black text-xs">+</div> เริ่มรายการใหม่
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
                      <button type="button" onClick={onClick} className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-lg hover:bg-indigo-50 bg-white text-[13px] font-bold text-indigo-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm">
                        <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-black text-xs text-indigo-500">?</div> สอบถาม
                      </button>
                    )}
                  />
                </div>

                <div className="hidden lg:flex items-center gap-6 shrink-0">
                  <div className="flex items-center gap-3 px-4 py-1.5 bg-gray-50/50 rounded-2xl border border-gray-100 shadow-inner group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-accent-500 transition-colors">
                      <TbUserCircle size={16} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                      <span className="text-[12px] font-bold text-gray-700">{formData.created_by || '-'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 px-4 py-1.5 bg-gray-50/50 rounded-2xl border border-gray-100 shadow-inner group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-blue-500 transition-colors">
                      <TbCalendarSearch size={16} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                      <span className="text-[12px] font-bold text-gray-700">{formatMetaDate(formData.created_date)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex-1 flex items-center justify-end gap-2">
                  {activeTab === 'receive' ? (
                    <button 
                      type="button" 
                      onClick={() => validateForm() && setActiveTab('vehicles')} 
                      className="whitespace-nowrap px-5 py-2 bg-gradient-to-br from-accent-500 to-accent-600 text-white rounded-lg hover:from-accent-600 hover:to-accent-700 text-[13px] font-bold shadow-md shadow-accent-200 transition-all flex items-center gap-2 active:scale-95"
                    >
                      ถัดไป: เพิ่มรายการรถ <FaArrowRight className="w-3 h-3" />
                    </button>
                  ) : (
                    <button 
                      type="button" 
                      onClick={() => setActiveTab('receive')} 
                      className="whitespace-nowrap px-5 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-[13px] font-bold text-gray-700 flex items-center gap-2 transition-all active:scale-95"
                    >
                      <FaArrowLeft className="w-3 h-3" /> ย้อนกลับ
                    </button>
                  )}
                  <div className="w-px h-6 bg-gray-200 mx-1"></div>
                  <button type="button" onClick={handleSave} className="whitespace-nowrap px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 shadow-md shadow-emerald-200 transition-all active:scale-95">
                    บันทึกข้อมูล
                  </button>
                  <button type="button" onClick={() => setIsFormOpen(false)} className="whitespace-nowrap px-4 py-2 border border-rose-200 rounded-lg hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-bold text-rose-700 flex items-center gap-2 transition-all active:scale-95">
                    ออก
                  </button>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-gray-200 bg-white px-2 pt-2 shrink-0 z-20">
                <button 
                  type="button"
                  onClick={() => setActiveTab('receive')}
                  className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'receive' ? 'border-accent-500 bg-accent-50/80 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                >
                  <TbTruckDelivery className="w-5 h-5 opacity-80" /> ข้อมูลบิลรับสินค้า
                </button>
                <button 
                  type="button"
                  onClick={() => setActiveTab('vehicles')}
                  className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'vehicles' ? 'border-accent-500 bg-accent-50/80 text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                >
                  <TbFileDescription className="w-5 h-5 opacity-80" /> รายการเลขถังรหัสรถ
                  {vehicleList.length > 0 && (
                    <span className="bg-accent-500 font-black text-white text-[10px] rounded px-1.5 py-0.5 shadow-sm ml-1">{vehicleList.length}</span>
                  )}
                </button>
                <div className="flex-1" />
                <div className="pr-4 py-3 flex items-center gap-2">
                  <span className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-md text-[11px] font-black text-amber-600 uppercase shadow-sm">
                    {editingId ? `Edit / ${formData.receive_code}` : 'New Record'}
                  </span>
                  <div className="px-2 py-1 bg-accent-50 border border-accent-100 rounded-md text-[11px] font-black text-accent-600 uppercase">
                    RECEIVE FORM
                  </div>
                </div>
              </div>

              {/* Form Content Area */}
              <div className="flex-1 min-h-0 px-2 py-4 sm:p-6 lg:p-8">
                {activeTab === 'receive' && (
                  <div className="animate-in fade-in duration-300">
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
                  </div>
                )}

                {activeTab === 'vehicles' && (
                  <div className="animate-in fade-in duration-300">
                    <VehicleTabContent
                      receiveCondition={formData.condition}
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
                          setVehicleList(prev => prev.map(v => v.id === editingVehicleId ? { ...v, ...(vehicleForm as any) } : v));
                          setEditingVehicleId(null);
                        } else {
                          setVehicleList(prev => [...prev, { ...(vehicleForm as any), id: Date.now() }]);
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
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'retro':
        return (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col">
              <div className="bg-white px-6 py-5 border-b border-gray-200 flex items-center justify-between shrink-0 shadow-sm relative z-10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                    <TbReceiptTax size={20} />
                  </div>
                  <h3 className="text-lg font-black text-gray-800">บันทึกใบกำกับภาษีย้อนหลัง</h3>
                </div>
                <button 
                  onClick={() => setIsRetroModalOpen(false)}
                  className="px-4 py-2 border border-orange-200 rounded-lg hover:bg-orange-500 hover:text-white bg-orange-50 text-[13px] font-bold text-orange-700 transition-all active:scale-95"
                >
                  ออก
                </button>
              </div>
              <div className="flex-1 px-2 py-4 sm:p-6 lg:p-8 bg-gray-50/10">
                <RetroactiveTaxInvoiceContent />
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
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
                  {/* Action 1: Receive Form */}
                  <button
                    onClick={() => { resetForm(); setIsRetroModalOpen(false); setIsFormOpen(true); setActiveTab('receive'); }}
                    className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600">
                        <FaBoxOpen size={18} />
                      </div>
                      <p className="font-black text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">บันทึกรับรถเข้าสต็อก</p>
                    </div>
                    <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">สร้างบิลรับเข้าใหม่ และเพิ่มรายการรถลงในสต็อกปกติ</p>
                  </button>

                  {/* Action 2: Retroactive Tax Invoice */}
                  <button
                    onClick={() => { setIsFormOpen(false); setIsRetroModalOpen(true); }}
                    className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-5 py-5 hover:border-orange-300 hover:shadow-md transition-all active:scale-[0.98] group"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                        <TbReceiptTax size={18} />
                      </div>
                      <p className="font-black text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">ใบกำกับภาษีย้อนหลัง</p>
                    </div>
                    <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">บันทึกข้อมูลใบกำกับภาษี สำหรับรถที่รับเข้าสต็อกไปแล้ว</p>
                  </button>
                </div>
              </div>
            </section>

            {/* 📊 Summary Cards */}
            <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <button 
                onClick={() => setStatusFilter('all')}
                className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center relative overflow-hidden transition-all hover:shadow-md active:scale-95 ${statusFilter === 'all' ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-blue-100 hover:border-blue-300'}`}
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
                <p className="text-sm font-bold text-gray-500 relative z-10">รถทั้งหมดในระบบ</p>
                <p className="text-3xl font-black text-blue-600 mt-2 relative z-10">{totalVehicles} <span className="text-base font-bold text-blue-400">คัน</span></p>
              </button>
              
              <button 
                onClick={() => setStatusFilter('all')}
                className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center transition-all hover:shadow-md active:scale-95 ${statusFilter === 'all' && searchTerm === '' ? 'border-gray-500 ring-2 ring-gray-500/20' : 'border-gray-100 hover:border-gray-300'}`}
              >
                <p className="text-sm font-bold text-gray-500">ใบรับทั้งหมด</p>
                <p className="text-3xl font-black text-gray-800 mt-2">{items.length} <span className="text-base font-bold text-gray-400">บิล</span></p>
              </button>

              <button 
                onClick={() => setStatusFilter('received')}
                className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center transition-all hover:shadow-md active:scale-95 ${statusFilter === 'received' ? 'border-green-500 ring-2 ring-green-500/20' : 'border-green-100 hover:border-green-300'}`}
              >
                <p className="text-sm font-bold text-gray-500">รับแล้ว</p>
                <p className="text-3xl font-black text-green-600 mt-2">{items.filter((i) => i.status === 'received').length} <span className="text-base font-bold text-green-400">บิล</span></p>
              </button>

              <button 
                onClick={() => setStatusFilter('pending')}
                className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center transition-all hover:shadow-md active:scale-95 ${statusFilter === 'pending' ? 'border-accent-500 ring-2 ring-accent-500/20' : 'border-accent-100 hover:border-accent-300'}`}
              >
                <p className="text-sm font-bold text-gray-500">รอรับ (รอยืนยัน)</p>
                <p className="text-3xl font-black text-accent-600 mt-2">{items.filter((i) => i.status === 'pending').length} <span className="text-base font-bold text-accent-400">บิล</span></p>
              </button>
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
                paginatedItems={paginatedItems}
                selectedReceiveId={selectedReceiveId}
                setSelectedReceiveId={setSelectedReceiveId}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onCancelRequest={handleCancelRequest}
                statusBadge={statusBadge}
                branches={activeBranches}
                warehouses={activeWarehouses}
                currentPage={currentPage}
                totalItems={filteredItems.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
              />
            </section>
          </div>
        );
    }
  };

  return (
    <div className="min-h-0 relative">
      {renderContent()}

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
