import { useState, useMemo, useEffect } from 'react';
import { FaPlus, FaFloppyDisk, FaArrowLeft } from 'react-icons/fa6';
import { TbCurrencyBaht, TbReceiptTax, TbFileDescription, TbUserCircle, TbCalendarSearch } from 'react-icons/tb';
import { 
  SearchBar, 
  InquiryButton, 
  PageHeader
} from '../../components';
import CostMainTable from '../components/CostMainTable';
import CostInformationForm from '../components/CostInformationForm';
import CostVehicleForm from '../components/CostVehicleForm';
import CostLookupModals from '../components/CostLookupModals';
import PurchaseTaxReportSetup from '../components/PurchaseTaxReportSetup';
import PurchaseTaxReportView from '../components/PurchaseTaxReportView';
import { useStockCostForm } from '../hooks/useStockCostForm';
import type { PurchaseTaxReportFilter } from '../types';

const StockCostPage = () => {
  const {
    items,
    formData,
    setFormData,
    vehicleList,
    setVehicleList,
    branches,
    mockEmployees,
    isFormOpen,
    setIsFormOpen,
    activeTab,
    setActiveTab,
    modals,
    setModalOpen,
    editingId,
    handleEdit,
    handleDelete,
    requestCancel,
    handleSave,
    resetForm,
    handleLookupReceive,
    creditorOptions,
    dueDate,
    amountBeforeTaxValue,
    vatAmountValue,
    totalAmountIncTaxValue,
  } = useStockCostForm();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending'>('all');
  const [reportView, setReportView] = useState(false);
  const [reportFilters, setReportFilters] = useState<PurchaseTaxReportFilter | null>(null);

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = 
        item.cost_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.receive_ref_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.creditor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tax_invoice_no?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [items, searchTerm, statusFilter]);
  
  useEffect(() => {
    const handleNavClick = () => {
      setIsFormOpen(false);
      setReportView(false);
      setReportFilters(null);
    };
    window.addEventListener('pathname-click', handleNavClick);
    return () => window.removeEventListener('pathname-click', handleNavClick);
  }, [setIsFormOpen]);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const totalItems = filteredItems.length;
  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const formatMetaDate = (dateStr?: string) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const datePart = d.toLocaleDateString('th-TH', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timePart = d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', hour12: false });
    return `${datePart} ${timePart}`;
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'recorded':
        return <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-lg text-[11px] font-bold uppercase tracking-wider shadow-sm">บันทึกต้นทุนแล้ว</span>;
      case 'pending':
        return <span className="px-2.5 py-1 bg-amber-50 text-amber-600 border border-amber-100 rounded-lg text-[11px] font-bold uppercase tracking-wider shadow-sm">รอดำเนินการ</span>;
      case 'cancelled':
        return <span className="px-2.5 py-1 bg-rose-50 text-rose-600 border border-rose-100 rounded-lg text-[11px] font-bold uppercase tracking-wider shadow-sm">ยกเลิกรายการ</span>;
      default:
        return null;
    }
  };

  const viewMode = (reportFilters && reportView) 
    ? 'report_view' 
    : (reportFilters && !reportView ? 'report_setup' : (isFormOpen ? 'cost' : 'dashboard'));

  const renderContent = () => {
    switch (viewMode) {
      case 'cost':
        return (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col h-full bg-white">
              {/* Header Bar (Standardized Idea) */}
              <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm relative">
                <div className="flex-1 flex items-center gap-3">
                   <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
                      <button 
                        onClick={() => { resetForm(); setIsFormOpen(false); }}
                        className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"
                      >
                       <FaArrowLeft size={16} />
                      </button>
                      <PageHeader 
                        icon={TbCurrencyBaht} 
                        title="บันทึกต้นทุนมอเตอร์ไซค์" 
                        breadcrumbs={[{ label: 'Cost' }, { label: 'Form', active: true }]} 
                      />
                   </div>
                   
                   <button 
                    type="button" 
                    onClick={() => { resetForm(); setActiveTab('cost'); }} 
                    className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-bold text-blue-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm"
                  >
                    <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-black text-[10px] text-blue-700 shadow-sm">+</div> เริ่มรายการใหม่
                  </button>

                  <InquiryButton
                    title="สอบถามเอกสารต้นทุน"
                    columns={[
                      { key: 'cost_code', label: 'เลขที่ต้นทุน' },
                      { key: 'receive_ref_no', label: 'เลขใบรับ' },
                      { key: 'creditor_name', label: 'ผู้จำหน่าย' },
                    ]}
                    data={items}
                    onSelect={handleEdit}
                    customTrigger={(onClick) => (
                      <button type="button" onClick={onClick} className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl hover:bg-indigo-50 bg-white text-[13px] font-bold text-indigo-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm">
                        <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-bold text-[10px] text-indigo-500 shadow-sm">?</div> สอบถาม
                      </button>
                    )}
                  />
                </div>

                <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
                  <div className="flex items-center gap-3 group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-accent-500 transition-colors shadow-sm">
                      <TbUserCircle size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                      <span className="text-[12px] font-black text-gray-700">{formData.created_by || '-'}</span>
                    </div>
                  </div>
                  
                  <div className="w-px h-6 bg-gray-200"></div>

                  <div className="flex items-center gap-3 group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-blue-500 transition-colors shadow-sm">
                      <TbCalendarSearch size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                      <span className="text-[12px] font-black text-gray-700">{formatMetaDate(formData.created_date) || '-'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden lg:flex flex-col items-end mr-4">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Cost Number</span>
                    <span className="text-sm font-black text-gray-700 tracking-tight">{formData.cost_code || '--'}</span>
                  </div>
                  
                  <div className="w-px h-6 bg-gray-200 mx-2"></div>
                  <button type="button" onClick={handleSave} className="whitespace-nowrap px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500">
                    <FaFloppyDisk className="w-4 h-4" /> บันทึกข้อมูล
                  </button>
                  <button type="button" onClick={() => setIsFormOpen(false)} className="whitespace-nowrap px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-black text-rose-500 transition-all active:scale-95 shadow-sm">
                    ออก
                  </button>
                </div>
              </div>

              {/* Navigation Tabs (Vertical Underline Pattern) */}
              <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
                <button 
                  type="button"
                  onClick={() => setActiveTab('cost')}
                  className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${activeTab === 'cost' ? 'border-accent-500 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                >
                  <div className={`p-1.5 rounded-lg border transition-colors ${activeTab === 'cost' ? 'bg-white border-accent-100 text-accent-500' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                    <TbCurrencyBaht size={16} />
                  </div>
                  ข้อมูลต้นทุนหลัก
                </button>
                <button 
                  type="button"
                  onClick={() => setActiveTab('vehicles')}
                  className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${activeTab === 'vehicles' ? 'border-indigo-500 text-indigo-700 bg-indigo-50/50' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                >
                  <div className={`p-1.5 rounded-lg border transition-colors ${activeTab === 'vehicles' ? 'bg-white border-indigo-100 text-indigo-500' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                    <TbFileDescription size={16} />
                  </div>
                  รายการเลขถังรถ
                  {vehicleList.length > 0 && (
                    <span className="bg-indigo-500 text-white text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center ml-2 shadow-sm animate-pulse">
                      {vehicleList.length}
                    </span>
                  )}
                </button>
                <div className="flex-1" />
                <div className="flex items-center pr-10">
                   <span className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-lg text-[10px] font-bold text-amber-600 uppercase tracking-widest shadow-sm">
                    {editingId ? `Edit / ${formData.cost_code}` : 'New Transaction'}
                   </span>
                </div>
              </div>

              <div className="flex-1 min-h-0 bg-transparent p-8">
                {activeTab === 'cost' ? (
                  <div className="animate-in fade-in duration-300">
                    <CostInformationForm
                      formData={formData} setFormData={setFormData}
                      branches={branches} mockEmployees={mockEmployees}
                      handleLookupReceive={handleLookupReceive}
                      setBranchModalOpen={() => setModalOpen('branch', true)}
                      setEmployeeModalOpen={() => setModalOpen('employee', true)}
                      setCreditorModalOpen={() => setModalOpen('creditor', true)}
                      dueDate={dueDate as string}
                      editingId={editingId}
                    />
                  </div>
                ) : (
                  <div className="animate-in fade-in duration-300">
                    <CostVehicleForm
                      vehicleList={vehicleList} vatRate={formData.vat_rate}
                      handleVehicleCostChange={(id, val) => setVehicleList(prev => prev.map(v => v.id === id ? { ...v, cost_price: val } : v))}
                      amountBeforeTaxValue={amountBeforeTaxValue}
                      vatAmountValue={vatAmountValue}
                      totalAmountIncTaxValue={totalAmountIncTaxValue}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case 'report_view':
        return (
          <PurchaseTaxReportView
            filters={reportFilters!}
            onBack={() => { setReportView(false); setReportFilters(null); }}
            branchName={branches.find(b => b.id === reportFilters?.branch_id)?.branch_name || 'ทุกสาขา'}
            data={items.filter(item => {
              if (!reportFilters) return false;
              const itemDate = item.tax_invoice_date || item.record_date;
              const inDateRange = (!reportFilters.date_from || itemDate >= reportFilters.date_from) &&
                                  (!reportFilters.date_to || itemDate <= reportFilters.date_to);
              const matchesBranch = reportFilters.branch_id === 0 || item.branch_id === reportFilters.branch_id;
              const matchesCreditor = !reportFilters.creditor_code || item.supplier_id === reportFilters.creditor_code;
              const isRecorded = item.status === 'recorded';
              return inDateRange && matchesBranch && matchesCreditor && isRecorded;
            })}
          />
        );
      case 'report_setup':
        return (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
             <div className="bg-white px-8 py-5 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button onClick={() => { setReportFilters(null); setReportView(false); }} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all">
                    <FaArrowLeft size={16} />
                  </button>
                  <PageHeader icon={TbReceiptTax} title="ตั้งค่ารายงานภาษีซื้อ" breadcrumbs={[{label:'Cost'}, {label:'Report Set up'}]} />
                </div>
             </div>
             <div className="p-8">
                <PurchaseTaxReportSetup
                  branches={branches} creditors={creditorOptions}
                  onBack={() => { setReportFilters(null); setReportView(false); }}
                  onViewReport={(filters) => { setReportFilters(filters); setReportView(true); }}
                />
             </div>
          </div>
        );
      default:
        return (
          <div className="space-y-6 animate-in fade-in duration-500 px-2">
            {/* 🧾 Dashboard Header Container */}
            <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-10 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-96 h-96 bg-accent-50 rounded-full blur-[100px] opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm"><TbCurrencyBaht size={28} /></div>
                    <div>
                      <h2 className="text-2xl font-black text-gray-800 tracking-tight">ระบบบันทึกต้นทุนและจัดการพอร์ตภาษีซื้อ</h2>
                      <p className="mt-1 text-sm font-medium text-gray-500">ควบคุมเม็ดเงินต้นทุนราคากลาง, ข้อมูลใบกำกับภาษี และออกรายงานภาษีซื้อส่งสรรพากร</p>
                    </div>
                  </div>
                </div>
                <h3 className="text-sm font-bold text-gray-700 mb-4 px-1">รายการบันทึกด่วน (Quick Actions)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  <button onClick={() => { resetForm(); setIsFormOpen(true); setActiveTab('cost'); }} className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600"><FaPlus size={18} /></div>
                      <p className="font-black text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">บันทึกต้นทุนใหม่</p>
                    </div>
                    <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">ลงรายละเอียดราคาทุนรายคัน อ้างอิงจากใบรับสินค้า</p>
                  </button>
                  <button onClick={() => { setReportFilters({ branch_id: 0, creditor_code: '', sort_by: 'tax_invoice_date', tax_type: 'all', report_type: 'all', date_from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0] ?? '', date_to: new Date().toISOString().split('T')[0] ?? '' }); setReportView(true); setIsFormOpen(false); }} className="text-left rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white px-5 py-5 hover:border-indigo-300 hover:shadow-md transition-all active:scale-[0.98] group">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-lg group-hover:bg-indigo-500 group-hover:text-white transition-colors shadow-inner border border-indigo-200 group-hover:border-indigo-600"><TbReceiptTax size={18} /></div>
                      <p className="font-black text-gray-800 text-[15px] group-hover:text-indigo-700 transition-colors">รายงานภาษีซื้อ</p>
                    </div>
                    <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">ตรวจสอบรายการภาษีซื้อและยอดรวมแยกตามเจ้าหนี้</p>
                  </button>
                </div>
              </div>
            </section>

            {/* Summary Row - Unified Brand Theme */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
               {[
                 { label: 'ยอดเงินทุนสะสม (ล้าน)', value: (items.reduce((s,i) => s + (i.status === 'recorded' ? (Number(i.total_amount_inc_tax) || 0) : 0), 0) / 1000000).toFixed(2), unit: 'M', color: 'accent', status: 'all', bg: 'bg-accent-50' },
                 { label: 'เอกสารค้างบันทึก', value: items.filter(i => i.status === 'pending').length, unit: 'บิล', color: 'amber', status: 'pending', bg: 'bg-amber-50' },
                 { label: 'บันทึกสำเร็จวันนี้', value: items.filter(i => i.status === 'recorded').length, unit: 'บิล', color: 'emerald', status: 'recorded', bg: 'bg-emerald-50' },
                 { label: 'ยกเลิกรายการ', value: items.filter(i => i.status === 'cancelled').length, unit: 'บิล', color: 'slate', status: 'cancelled', bg: 'bg-slate-50' },
               ].map((card, i) => (
                <button 
                  key={i} 
                  onClick={() => setStatusFilter(card.status as any)}
                  className={`bg-white rounded-2xl p-6 border transition-all text-center active:scale-95 relative overflow-hidden group shadow-sm flex flex-col items-center justify-center ${statusFilter === card.status ? `border-${card.color}-500 ring-2 ring-${card.color}-500/20` : `border-gray-100 hover:border-${card.color}-300 hover:shadow-md`}`}
                >
                  <div className={`absolute top-0 right-0 w-20 h-20 ${card.bg} rounded-full blur-[40px] opacity-40 -translate-y-1/2 translate-x-1/2 transition-all group-hover:scale-150`} />
                  <p className="text-sm font-bold text-gray-500 relative z-10 mb-1">{card.label}</p>
                  <p className={`text-3xl font-black text-${card.color === 'accent' ? 'accent-600' : card.color === 'slate' ? 'gray-700' : `${card.color}-600`} tabular-nums relative z-10`}>
                    {card.value} 
                    <span className="text-base font-bold text-gray-300 ml-1">{card.unit}</span>
                  </p>
                </button>
               ))}
            </section>

            {/* Main Table Section */}
            <section className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                <div className="flex items-center gap-3">
                   <div className="p-2 bg-slate-50 border border-slate-100 rounded-lg text-slate-400">
                      <TbFileDescription size={20} />
                   </div>
                   <div>
                    <h3 className="text-xl font-black text-gray-800 tracking-tight">บันทึกข้อมูลต้นทุนสินค้ารับ (Cost Logs)</h3>
                    <p className="text-xs font-bold text-gray-400 mt-0.5">ประวัติรายการต้นทุนรายคันและเลขที่อ้างอิงใบกำกับภาษี</p>
                   </div>
                </div>
                <div className="flex items-center gap-4">
                   <InquiryButton
                      title="สอบถามเอกสารต้นทุน"
                      columns={[{ key: 'cost_code', label: 'เลขที่เอกสาร' }, { key: 'receive_ref_no', label: 'เลขที่ใบรับ' }, { key: 'creditor_name', label: 'ผู้จำหน่าย' }]}
                      data={items} onSelect={handleEdit}
                    />
                  <div className="w-px h-8 bg-gray-200"></div>
                  <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาบันทึกต้นทุน..." />
                </div>
              </div>

              <CostMainTable
                items={filteredItems} paginatedItems={paginatedItems} onEdit={handleEdit} onDelete={handleDelete}
                onCancelRequest={requestCancel} statusBadge={statusBadge}
                currentPage={currentPage} totalItems={totalItems} pageSize={pageSize}
                onPageChange={setCurrentPage} onPageSizeChange={setPageSize}
              />
            </section>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6 relative min-h-0 bg-white">
      {renderContent()}

      <CostLookupModals
        branchModalOpen={modals.branch} onCloseBranch={() => setModalOpen('branch', false)}
        activeBranches={branches.filter(b => b.is_active)} onSelectBranch={(b: any) => { setFormData(p => ({ ...p, branch_id: Number(b.id) })); setModalOpen('branch', false); }}
        employeeModalOpen={modals.employee} onCloseEmployee={() => setModalOpen('employee', false)}
        mockEmployees={mockEmployees} onSelectEmployee={(row: any) => { setFormData(p => ({ ...p, receiver_id: row.emp_code })); setModalOpen('employee', false); }}
        creditorModalOpen={modals.creditor} onCloseCreditor={() => setModalOpen('creditor', false)}
        creditorOptions={creditorOptions} onSelectCreditor={(row: any) => { setFormData(p => ({ ...p, creditor_name: String(row.creditor_name ?? ''), supplier_id: String(row.creditor_code ?? '') })); setModalOpen('creditor', false); }}
      />
    </div>
  );
};

export default StockCostPage;
