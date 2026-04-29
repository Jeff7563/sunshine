import { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { FaArrowLeft, FaBoxOpen, FaFloppyDisk } from 'react-icons/fa6';
import { TbTruckDelivery, TbFileDescription, TbReceiptTax, TbUserCircle, TbCalendarSearch } from 'react-icons/tb';
import { InquiryButton, SearchBar, PageHeader } from '../../components';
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

    void Swal.fire({
      title: 'เริ่มรายการใหม่?',
      text: 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'ใช่, เริ่มใหม่',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#4f46e5'
    }).then((result) => {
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
      case 'received': return <span className="px-3.5 py-1.5 bg-green-100/50 text-green-600 rounded-full text-[12px] font-semibold border border-green-200">รับแล้ว</span>;
      case 'pending': return <span className="px-3.5 py-1.5 bg-accent-100/50 text-accent-600 rounded-full text-[12px] font-semibold border border-accent-200">รอรับ</span>;
      case 'cancelled': return <span className="px-3.5 py-1.5 bg-red-100/50 text-red-500 rounded-full text-[12px] font-semibold border border-red-200">ยกเลิก</span>;
      default: return null;
    }
  };

  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-2 focus:ring-accent-500/10 outline-none transition-all text-[15px] font-medium placeholder:text-gray-300';
  const labelClass = 'text-[13px] font-semibold text-gray-400 block mb-1 uppercase tracking-wide';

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
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col h-full bg-white">
              <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative">
                <div className="flex-1 flex items-center gap-3">
                  <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
                    <button
                      onClick={() => { resetForm(); setIsFormOpen(false); }}
                      className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"
                    >
                      <FaArrowLeft size={16} />
                    </button>
                    <PageHeader
                      icon={TbTruckDelivery}
                      title="บันทึกรับรถเข้าสต็อก"
                      breadcrumbs={[{ label: 'Receive' }, { label: 'Form', active: true }]}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleNew(false)}
                    className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-semibold text-blue-700 flex items-center gap-2 transition-all active:scale-95"
                  >
                    <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-semibold text-[10px] text-blue-700 shadow-sm">+</div> เริ่มรายการใหม่
                  </button>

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
                    customTrigger={(onClick) => (
                      <button type="button" onClick={onClick} className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl hover:bg-indigo-50 bg-white text-[13px] font-semibold text-indigo-700 flex items-center gap-2 transition-all active:scale-95">
                        <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-semibold text-[10px] text-indigo-500 shadow-sm">?</div> สอบถาม
                      </button>
                    )}
                  />
                </div>

                <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
                  <div className="flex items-center gap-3 group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-accent-500 transition-colors">
                      <TbUserCircle size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                      <span className="text-[12px] font-semibold text-gray-700">{formData.created_by || userName || '-'}</span>
                    </div>
                  </div>

                  <div className="w-px h-6 bg-gray-200/50"></div>

                  <div className="flex items-center gap-3 group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-blue-500 transition-colors">
                      <TbCalendarSearch size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                      <span className="text-[12px] font-semibold text-gray-700">{formatMetaDate(formData.created_date) || '-'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden lg:flex flex-col items-end mr-4">
                    <span className="text-[9px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">Receive ID</span>
                    <span className="text-[14px] font-semibold text-gray-800 tracking-tight">{formData.receive_id || '--'}</span>
                  </div>

                  <div className="w-px h-6 bg-gray-200 mx-2"></div>
                  <button type="button" onClick={handleSave} className="whitespace-nowrap px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-semibold flex items-center gap-2 transition-all active:scale-95 shadow-md shadow-emerald-200/50">
                    <FaFloppyDisk className="w-4 h-4" /> บันทึกข้อมูล
                  </button>
                  <button type="button" onClick={() => setIsFormOpen(false)} className="whitespace-nowrap px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-semibold text-rose-500 transition-all active:scale-95">
                    ออก
                  </button>
                </div>
              </div>

              <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('receive')}
                  className={`flex items-center gap-3 px-10 py-4 text-sm font-semibold transition-all border-b-4 rounded-t-2xl ${activeTab === 'receive' ? 'border-accent-500 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                >
                  <div className={`p-1.5 rounded-lg border transition-colors ${activeTab === 'receive' ? 'bg-white border-accent-100 text-accent-500' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                    <TbTruckDelivery size={16} />
                  </div>
                  ข้อมูลบิลรับสินค้า
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('vehicles')}
                  className={`flex items-center gap-3 px-10 py-4 text-sm font-semibold transition-all border-b-4 rounded-t-2xl ${activeTab === 'vehicles' ? 'border-indigo-500 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                >
                  <div className={`p-1.5 rounded-lg border transition-colors ${activeTab === 'vehicles' ? 'bg-white border-indigo-100 text-indigo-500' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                    <TbFileDescription size={16} />
                  </div>
                  รายการเลขถังมวลรถ
                  {vehicleList.length > 0 && (
                    <span className="bg-indigo-500 text-white text-[10px] font-semibold rounded-full w-5 h-5 flex items-center justify-center ml-2">
                      {vehicleList.length}
                    </span>
                  )}
                </button>
                <div className="flex-1" />
                <div className="flex items-center pr-10">
                  <span className="px-3 py-1 bg-amber-50 border border-amber-100 rounded-lg text-[10px] font-semibold text-amber-600 uppercase tracking-widest italic font-mono">
                    {editingId ? `Edit / ${formData.receive_id}` : 'New Transaction'}
                  </span>
                </div>
              </div>

              <div className="flex-1 min-h-0 bg-gray-50/30 p-8">
                {activeTab === 'receive' ? (
                  <div className="animate-in fade-in duration-300">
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
                  <div className="animate-in fade-in duration-300">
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
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white">
              <div className="px-8 py-5 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button onClick={() => setIsRetroModalOpen(false)} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all">
                    <FaArrowLeft size={16} />
                  </button>
                  <PageHeader icon={TbReceiptTax} title="ใบกำกับภาษีย้อนหลัง" breadcrumbs={[{ label: 'Receive' }, { label: 'Retroactive' }]} />
                </div>
                <button onClick={() => setIsRetroModalOpen(false)} className="px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-semibold text-rose-500">
                  ออก
                </button>
              </div>
              <div className="p-8">
                <RetroactiveTaxInvoiceContent />
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* 🧾 Dashboard Header Container - Refined to match Cost module */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />

              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
                    <TbTruckDelivery size={28} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold text-gray-800 tracking-tight">การจัดการสต็อกและบิลรับรถเข้าพอร์ต</h2>
                    <p className="mt-1 text-sm font-medium text-gray-500">ระบบบันทึกเอกสารรับรถใหม่, ตรวจสอบสต็อกค้างรับ และประวัติการรับเข้าย้อนหลัง</p>
                  </div>
                </div>

                <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4 px-1">รายการบันทึกด่วน (Quick Actions)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  {/* Card 1: บันทึกรับรถ */}
                  <button
                    onClick={() => handleNew(true)}
                    className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600">
                        <FaBoxOpen size={18} />
                      </div>
                      <p className="font-semibold text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">บันทึกรับรถเข้าสต็อก</p>
                    </div>
                    <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">ลงทะเบียนรับรถใหม่เข้าสู่ระบบ พร้อมจัดเก็บประวัติแยกตามดีลเลอร์</p>
                  </button>

                  {/* Card 2: ใบกำกับย้อนหลัง */}
                  <button
                    onClick={() => { setIsFormOpen(false); setIsRetroModalOpen(true); }}
                    className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-5 py-5 hover:border-orange-400 hover:shadow-md transition-all active:scale-[0.98] group shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                        <TbReceiptTax size={18} />
                      </div>
                      <p className="font-semibold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">ใบกำกับภาษีย้อนหลัง</p>
                    </div>
                    <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">บันทึกข้อมูลภาษีซื้อย้อนหลังสำหรับรถที่รับเข้าคลังไปแล้ว</p>
                  </button>
                </div>
              </div>
            </section>

            {/* Summary Row - Unified Brand Theme */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'รถทั้งหมดในสต็อก', value: totalVehicles, unit: 'คัน', color: 'accent', status: 'all', bg: 'bg-accent-50' },
                { label: 'ใบรับรถสะสม (ทั้งหมด)', value: items.length, unit: 'บิล', color: 'slate', status: 'all', bg: 'bg-slate-50' },
                { label: 'ยืนยันการรับแล้ว', value: items.filter(i => i.status === 'received').length, unit: 'บิล', color: 'emerald', status: 'received', bg: 'bg-emerald-50' },
                { label: 'รอโอนย้าย/ตรวจสอบ', value: items.filter(i => i.status === 'pending').length, unit: 'บิล', color: 'amber', status: 'pending', bg: 'bg-amber-50' },
              ].map((card, i) => (
                <button
                  key={i}
                  onClick={() => setStatusFilter(card.status as any)}
                  className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center relative overflow-hidden transition-all hover:shadow-md active:scale-95 ${statusFilter === card.status ? `border-${card.color}-300 ring-2 ring-${card.color}-500/10` : `border-gray-100 hover:border-${card.color}-200`}`}
                >
                  <div className={`absolute top-0 right-0 w-20 h-20 ${card.bg} rounded-full blur-[40px] opacity-40 -translate-y-1/2 translate-x-1/2 transition-all group-hover:scale-150`} />
                  <p className="text-[11px] font-medium text-gray-400 uppercase tracking-widest relative z-10">{card.label}</p>
                  <p className={`text-3xl font-medium mt-2 text-${card.color === 'accent' ? 'accent-600' : card.color === 'slate' ? 'gray-700' : `${card.color}-600`} tabular-nums relative z-10 tracking-tight`}>
                    {card.value}
                    <span className="text-base font-medium text-gray-300 italic ml-1">{card.unit}</span>
                  </p>
                </button>
              ))}
            </section>

            {/* Main Table Container */}
            <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden p-8 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 px-2">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-slate-50/50 border border-slate-100 rounded-2xl text-slate-400 shadow-inner">
                    <TbFileDescription size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800 tracking-tight">รายงานการรับสินค้า (Receive Logs)</h3>
                    <p className="text-[12px] font-semibold text-gray-400 mt-1 uppercase tracking-wider">ประวัติการรับรถและเอกสารอ้างอิงทั้งหมดในระบบ</p>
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
                  />
                  <div className="w-px h-8 bg-gray-100"></div>
                  <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขรับ, เลขเครื่อง..." />
                </div>
              </div>

              <ReceiveMainTable
                filteredItems={filteredItems} paginatedItems={paginatedItems} selectedReceiveId={selectedReceiveId}
                setSelectedReceiveId={setSelectedReceiveId} onEdit={handleEdit} onDelete={handleDelete}
                onCancelRequest={handleCancelRequest} statusBadge={statusBadge} branches={activeBranches}
                warehouses={activeWarehouses} currentPage={currentPage} totalItems={filteredItems.length}
                pageSize={pageSize} onPageChange={setCurrentPage}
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
    </div>
  );
};

export default StockReceivePage;
