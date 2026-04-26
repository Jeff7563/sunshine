import { useState, useMemo, useEffect } from 'react';
import { FaPlus } from 'react-icons/fa6';
import { TbCurrencyBaht, TbReceiptTax, TbFileDescription, TbUserCircle, TbCalendarSearch } from 'react-icons/tb';
import { 
  SearchBar, 
  InquiryButton, 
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
  
  // Reset form when clicking the same nav link
  useEffect(() => {
    const handleNavClick = () => {
      setIsFormOpen(false);
      setReportView(false);
      setReportFilters(null);
    };
    window.addEventListener('pathname-click', handleNavClick);
    return () => window.removeEventListener('pathname-click', handleNavClick);
  }, [setIsFormOpen]);

  // Pagination Logic
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const totalItems = filteredItems.length;
  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Metadata Format Helper (DD/MM/YYYY HH:mm)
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

  // Determine current view mode for exclusive rendering
  const viewMode = reportFilters && reportView 
    ? 'report_view' 
    : (reportFilters && !reportView ? 'report_setup' : (isFormOpen ? 'cost' : 'dashboard'));

  // Strict mutually exclusive rendering logic
  const renderContent = () => {
    switch (viewMode) {
      case 'cost':
        return (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col">
              {/* Header Bar (Static Flow) */}
              <div className="bg-white px-6 py-5 border-b border-gray-200 flex items-center justify-between gap-4 shrink-0 shadow-sm relative z-10">
                <div className="flex-1 flex items-center gap-2">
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

                {/* Metadata Info (True Center) */}
                <div className="hidden lg:flex items-center gap-6 shrink-0">
                  <div className="flex items-center gap-3 px-4 py-1.5 bg-gray-50/50 rounded-2xl border border-gray-100 shadow-inner group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-accent-500 transition-colors">
                      <TbUserCircle size={16} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                      <span className="text-[12px] font-bold text-gray-700">{formData.created_by || '-'}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 px-4 py-1.5 bg-gray-50/50 rounded-2xl border border-gray-100 shadow-inner group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-blue-500 transition-colors">
                      <TbCalendarSearch size={16} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                      <span className="text-[12px] font-bold text-gray-700">{formatMetaDate(formData.created_date)}</span>
                    </div>
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex-1 flex items-center justify-end gap-2">
                  <button type="button" onClick={handleSave} className="whitespace-nowrap px-6 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 shadow-lg shadow-emerald-100 transition-all active:scale-95">
                    บันทึกข้อมูล
                  </button>
                  <button type="button" onClick={() => setIsFormOpen(false)} className="whitespace-nowrap px-4 py-2 border border-rose-200 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-black text-rose-700 transition-all active:scale-95">
                    ออก
                  </button>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex border-b border-gray-100 bg-white px-2 pt-2 shrink-0 z-20">
                <button 
                  type="button"
                  onClick={() => setActiveTab('cost')}
                  className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'cost' ? 'border-accent-500 text-accent-700 bg-accent-50/30' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                >
                  <TbCurrencyBaht className="w-5 h-5" /> ข้อมูลต้นทุน
                </button>
                <button 
                  type="button"
                  onClick={() => setActiveTab('vehicles')}
                  className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'vehicles' ? 'border-accent-500 text-accent-700 bg-accent-50/30' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                >
                  <TbFileDescription className="w-5 h-5" /> รายการรถ + ราคาต้นทุน
                  {vehicleList.length > 0 && (
                    <span className="bg-accent-500 text-white text-[10px] font-bold rounded-md px-1.5 py-0.5 ml-2 shadow-sm">{vehicleList.length}</span>
                  )}
                </button>
                <div className="flex-1" />
                <div className="pr-4 py-3 flex items-center">
                  <span className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-lg text-[10px] font-bold text-amber-600 uppercase tracking-widest shadow-sm">
                    {editingId ? `Edit / ${formData.cost_code}` : 'New Transaction'}
                  </span>
                </div>
              </div>

              <div className="flex-1 min-h-0 bg-transparent">
                {activeTab === 'cost' && (
                  <div className="animate-in fade-in duration-300">
                    <CostInformationForm
                      formData={formData}
                      setFormData={setFormData}
                      branches={branches}
                      mockEmployees={mockEmployees}
                      handleLookupReceive={handleLookupReceive}
                      setBranchModalOpen={() => setModalOpen('branch', true)}
                      setEmployeeModalOpen={() => setModalOpen('employee', true)}
                      setCreditorModalOpen={() => setModalOpen('creditor', true)}
                      dueDate={dueDate as string}
                      editingId={editingId}
                    />
                  </div>
                )}

                {activeTab === 'vehicles' && (
                  <div className="animate-in fade-in duration-300">
                    <CostVehicleForm
                      vehicleList={vehicleList}
                      vatRate={formData.vat_rate}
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
          <PurchaseTaxReportSetup
            branches={branches}
            creditors={creditorOptions}
            onBack={() => { setReportFilters(null); setReportView(false); }}
            onViewReport={(filters) => {
              setReportFilters(filters);
              setReportView(true);
            }}
          />
        );
      default:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* 🧾 Dashboard Header & Quick Actions */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
              {/* Decorative shapes */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
              
              <div className="relative z-10 text-pretty">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
                    <TbCurrencyBaht size={28} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 tracking-tight">ระบบบันทึกต้นทุนสินค้า (Stock Cost)</h2>
                    <p className="mt-1 text-sm font-medium text-gray-500">จัดการข้อมูลราคาต้นทุนรถจากซัพพลายเออร์, ภาษีซื้อ และรายงานต้นทุนรวม</p>
                  </div>
                </div>

                <h3 className="text-sm font-bold text-gray-800 mb-4 px-1 uppercase tracking-wider">รายการบันทึกด่วน</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                  <button
                    onClick={() => { resetForm(); setIsFormOpen(true); setActiveTab('cost'); }}
                    className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600">
                        <FaPlus size={16} />
                      </div>
                      <p className="font-black text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">บันทึกต้นทุนใหม่</p>
                    </div>
                    <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">ลงข้อมูลราคาต้นทุนแยกตามเลขตัวถัง และใบรับสินค้า</p>
                  </button>

                  <button
                    onClick={() => {
                      setReportFilters({
                        branch_id: 0,
                        creditor_code: '',
                        date_from: (new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]) || "",
                        date_to: (new Date().toISOString().split('T')[0]) || "",
                        sort_by: 'tax_invoice_date',
                        tax_type: 'all',
                        report_type: 'all',
                      });
                      setReportView(false);
                      setIsFormOpen(false);
                    }}
                    className="text-left rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white px-5 py-5 hover:border-indigo-300 hover:shadow-md transition-all active:scale-[0.98] group"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-lg group-hover:bg-indigo-500 group-hover:text-white transition-colors shadow-inner border border-indigo-200 group-hover:border-indigo-600">
                        <TbReceiptTax size={18} />
                      </div>
                      <p className="font-bold text-gray-800 text-[15px] group-hover:text-indigo-700 transition-colors">รายงานภาษีซื้อ</p>
                    </div>
                    <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">ตรวจสอบความถูกต้องของภาษีซื้อและยอดรวมแยกตามเจ้าหนี้</p>
                  </button>
                </div>
              </div>
            </section>

            {/* 📊 Summary Metrics */}
            <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <button 
                onClick={() => setStatusFilter('all')}
                className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center relative overflow-hidden transition-all hover:shadow-md active:scale-95 ${statusFilter === 'all' ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-blue-100 hover:border-blue-300'}`}
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
                <p className="text-sm font-bold text-gray-500 relative z-10">ราคาทุนรถ In Stock</p>
                <p className="text-2xl font-bold text-blue-600 mt-2 relative z-10">{(items.reduce((s,i) => s + (i.status === 'recorded' ? (Number(i.total_amount_inc_tax) || 0) : 0), 0) / 1000000).toFixed(2)} <span className="text-base font-bold text-blue-400">ล้านบาท</span></p>
              </button>
              
              <button 
                onClick={() => { setStatusFilter('all'); setSearchTerm(''); }}
                className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center transition-all hover:shadow-md active:scale-95 ${statusFilter === 'all' && searchTerm === '' ? 'border-gray-500 ring-2 ring-gray-500/20' : 'border-gray-100 hover:border-gray-300'}`}
              >
                <p className="text-sm font-black text-gray-500">เอกสารทั้งหมด</p>
                <p className="text-3xl font-black text-gray-800 mt-2">{items.length} <span className="text-base font-bold text-gray-400">ฉบับ</span></p>
              </button>

              <button 
                onClick={() => setStatusFilter('recorded')}
                className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center transition-all hover:shadow-md active:scale-95 ${statusFilter === 'recorded' ? 'border-green-500 ring-2 ring-green-500/20' : 'border-green-100 hover:border-green-300'}`}
              >
                <p className="text-sm font-black text-gray-500">บันทึกแล้ว</p>
                <p className="text-3xl font-black text-emerald-600 mt-2">{items.filter(i => i.status === 'recorded').length} <span className="text-base font-bold text-emerald-400">ฉบับ</span></p>
              </button>

              <button 
                onClick={() => setStatusFilter('pending')}
                className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center transition-all hover:shadow-md active:scale-95 ${statusFilter === 'pending' ? 'border-accent-500 ring-2 ring-accent-500/20' : 'border-accent-100 hover:border-accent-300'}`}
              >
                <p className="text-sm font-black text-gray-500">รอการบันทึก</p>
                <p className="text-3xl font-black text-accent-600 mt-2">{items.filter(i => i.status === 'pending').length} <span className="text-base font-bold text-accent-400">ฉบับ</span></p>
              </button>
            </section>

            {/* 📋 Data Table Section */}
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-black text-gray-800">รายการต้นทุนสินค้ารับ (Stock Cost Records)</h3>
                  <p className="text-xs font-medium text-gray-500 mt-0.5">ค้นหาและจัดการเอกสารต้นทุนแยกตามเจ้าหนี้และเลขที่ใบกำกับภาษี</p>
                </div>
                <div className="flex items-center gap-3">
                   <InquiryButton
                      title="สอบถามเอกสารต้นทุนสินค้ารับ"
                      columns={[
                        { key: 'cost_code', label: 'เลขที่เอกสาร' },
                        { key: 'receive_ref_no', label: 'เลขที่ใบรับ' },
                        { key: 'creditor_name', label: 'ผู้จำหน่าย' },
                        { key: 'tax_invoice_no', label: 'เลขที่ใบกำกับ' },
                      ]}
                      data={items}
                      onSelect={handleEdit}
                    />
                  <div className="w-[1px] h-8 bg-gray-200 mx-1"></div>
                  <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลขที่, เจ้าหนี้, ใบกำกับ..." />
                </div>
              </div>

              <CostMainTable
                items={filteredItems}
                paginatedItems={paginatedItems}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onCancelRequest={requestCancel}
                statusBadge={statusBadge}
                currentPage={currentPage}
                totalItems={totalItems}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={setPageSize}
              />
            </section>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6 relative">
      {renderContent()}

      <CostLookupModals
        branchModalOpen={modals.branch}
        onCloseBranch={() => setModalOpen('branch', false)}
        activeBranches={branches.filter(b => b.is_active)}
        onSelectBranch={(b: any) => { setFormData(p => ({ ...p, branch_id: Number(b.id) })); setModalOpen('branch', false); }}
        employeeModalOpen={modals.employee}
        onCloseEmployee={() => setModalOpen('employee', false)}
        mockEmployees={mockEmployees}
        onSelectEmployee={(row: any) => { setFormData(p => ({ ...p, receiver_id: row.emp_code })); setModalOpen('employee', false); }}
        creditorModalOpen={modals.creditor}
        onCloseCreditor={() => setModalOpen('creditor', false)}
        creditorOptions={creditorOptions}
        onSelectCreditor={(row: any) => { setFormData(p => ({ ...p, creditor_name: String(row.creditor_name ?? ''), supplier_id: String(row.creditor_code ?? '') })); setModalOpen('creditor', false); }}
      />
    </div>
  );
};

export default StockCostPage;
