import { useState, useMemo } from 'react';
import { FaPlus, FaArrowLeft, FaArrowRight } from 'react-icons/fa6';
import { TbCurrencyBaht, TbReceiptTax, TbFileDescription, TbFileX, TbUserCircle, TbCalendarSearch } from 'react-icons/tb';
import { 
  Modal, 
  SearchBar, 
  InquiryButton, 
} from '../../components';
import CostMainTable from '../components/CostMainTable';
import CostInformationForm from '../components/CostInformationForm';
import CostVehicleForm from '../components/CostVehicleForm';
import CostLookupModals from '../components/CostLookupModals';
import PurchaseTaxReportModal from '../components/PurchaseTaxReportModal';
import { useStockCostForm } from '../hooks/useStockCostForm';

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
    goodsValue,
    vatAmount,
    netTotal,
  } = useStockCostForm();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending'>('all');

  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const matchesSearch = 
        item.cost_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.receive_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.creditor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tax_invoice_no?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });
  }, [items, searchTerm, statusFilter]);

  // Pagination Logic
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const totalItems = filteredItems.length;
  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const statusBadge = (status: string) => {
    switch (status) {
      case 'recorded':
        return <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full text-[11px] font-bold">บันทึกต้นทุนแล้ว</span>;
      case 'pending':
        return <span className="px-2.5 py-0.5 bg-accent-50 text-accent-600 border border-accent-100 rounded-full text-[11px] font-bold">รอดำเนินการ</span>;
      case 'cancelled':
        return <span className="px-2.5 py-0.5 bg-red-50 text-red-600 border border-red-100 rounded-full text-[11px] font-bold">ยกเลิกรายการ</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* 🧾 Dashboard Header & Quick Actions */}
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 text-pretty">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
              <TbCurrencyBaht size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-800 tracking-tight">ระบบบันทึกต้นทุนสินค้า (Stock Cost)</h2>
              <p className="mt-1 text-[13px] font-medium text-gray-500">จัดการข้อมูลราคาต้นทุนรถยนต์จากซัพพลายเออร์, ภาษีซื้อ และรายงานต้นทุนรวม</p>
            </div>
          </div>

          <h3 className="text-sm font-bold text-gray-700 mb-4 px-1">รายการบันทึกด่วน</h3>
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
              onClick={() => setModalOpen('taxReport', true)}
              className="text-left rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white px-5 py-5 hover:border-indigo-300 hover:shadow-md transition-all active:scale-[0.98] group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-lg group-hover:bg-indigo-500 group-hover:text-white transition-colors shadow-inner border border-indigo-200 group-hover:border-indigo-600">
                  <TbReceiptTax size={18} />
                </div>
                <p className="font-black text-gray-800 text-[15px] group-hover:text-indigo-700 transition-colors">รายงานภาษีซื้อ</p>
              </div>
              <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">ตรวจสอบความถูกต้องของภาษีซื้อและยอดรวมแยกตามเจ้าหนี้</p>
            </button>
          </div>
        </div>
      </section>

      {/* 📊 Summary Metrics (Interactive Filtering) */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <button 
          onClick={() => setStatusFilter('all')}
          className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center relative overflow-hidden transition-all hover:shadow-md active:scale-95 ${statusFilter === 'all' ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-blue-100 hover:border-blue-300'}`}
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
          <p className="text-sm font-bold text-gray-500 relative z-10">ราคาทุนรถ In Stock</p>
          <p className="text-2xl font-black text-blue-600 mt-2 relative z-10">{(items.reduce((s,i) => s + (i.status === 'recorded' ? i.net_total : 0), 0) / 1000000).toFixed(2)} <span className="text-base font-bold text-blue-400">ล้านบาท</span></p>
        </button>
        
        <button 
          onClick={() => { setStatusFilter('all'); setSearchTerm(''); }}
          className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center transition-all hover:shadow-md active:scale-95 ${statusFilter === 'all' && searchTerm === '' ? 'border-gray-500 ring-2 ring-gray-500/20' : 'border-gray-100 hover:border-gray-300'}`}
        >
          <p className="text-sm font-bold text-gray-500">เอกสารทั้งหมด</p>
          <p className="text-3xl font-black text-gray-800 mt-2">{items.length} <span className="text-base font-bold text-gray-400">ฉบับ</span></p>
        </button>

        <button 
          onClick={() => setStatusFilter('recorded')}
          className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center transition-all hover:shadow-md active:scale-95 ${statusFilter === 'recorded' ? 'border-green-500 ring-2 ring-green-500/20' : 'border-green-100 hover:border-green-300'}`}
        >
          <p className="text-sm font-bold text-gray-500">บันทึกแล้ว</p>
          <p className="text-3xl font-black text-emerald-600 mt-2">{items.filter(i => i.status === 'recorded').length} <span className="text-base font-bold text-emerald-400">ฉบับ</span></p>
        </button>

        <button 
          onClick={() => setStatusFilter('pending')}
          className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center transition-all hover:shadow-md active:scale-95 ${statusFilter === 'pending' ? 'border-accent-500 ring-2 ring-accent-500/20' : 'border-accent-100 hover:border-accent-300'}`}
        >
          <p className="text-sm font-bold text-gray-500">รอการบันทึก</p>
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
                  { key: 'receive_code', label: 'เลขที่ใบรับ' },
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

      {/* 🪄 Popup Modal Form */}
      <Modal 
        title="บันทึกต้นทุนสินค้ารับ" 
        open={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        fullScreen={true}
      >
        <div className="flex flex-col h-full bg-gray-50/30 overflow-hidden">
          
          {/* Sticky Action Bar (Moved to Top for User Convenience) */}
          <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-md px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-4 shrink-0 shadow-sm">
            {/* Left Tools */}
            {/* Left Tools */}
            <div className="flex-1 flex items-center gap-2">
              <button 
                type="button" 
                onClick={() => { resetForm(); setActiveTab('cost'); }} 
                className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-lg bg-blue-50/50 hover:bg-blue-100 text-[13px] font-bold text-blue-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm"
              >
                <div className="w-5 h-5 rounded-md bg-blue-100 flex items-center justify-center font-black text-xs">+</div> เริ่มรายการใหม่
              </button>
              <InquiryButton
                title="สอบถามเอกสารต้นทุน"
                columns={[
                  { key: 'cost_code', label: 'เลขที่ต้นทุน' },
                  { key: 'receive_code', label: 'เลขใบรับ' },
                  { key: 'creditor_name', label: 'ผู้จำหน่าย' },
                ]}
                data={items}
                onSelect={handleEdit}
                customTrigger={(onClick) => (
                  <button type="button" onClick={onClick} className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-lg hover:bg-indigo-50 bg-white text-[13px] font-bold text-indigo-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm">
                    <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-black text-xs text-indigo-500">?</div> สอบถาม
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
                  <span className="text-[12px] font-bold text-gray-700">{formData.created_date ? new Date(formData.created_date).toLocaleString('th-TH') : '-'}</span>
                </div>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex-1 flex items-center justify-end gap-2">
              {activeTab === 'cost' ? (
                <button 
                  type="button" 
                  onClick={() => setActiveTab('vehicles')} 
                  className="whitespace-nowrap px-5 py-2 bg-gradient-to-br from-accent-500 to-accent-600 text-white rounded-lg hover:from-accent-600 hover:to-accent-700 text-[13px] font-bold shadow-md shadow-accent-200 transition-all flex items-center gap-2 active:scale-95"
                >
                  ถัดไป: ใส่ราคาต้นทุน <FaArrowRight className="w-3 h-3" />
                </button>
              ) : (
                <button 
                  type="button" 
                  onClick={() => setActiveTab('cost')} 
                  className="whitespace-nowrap px-5 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 bg-white text-[13px] font-bold text-gray-700 flex items-center gap-2 transition-all active:scale-95"
                >
                  <FaArrowLeft className="w-3 h-3" /> ย้อนกลับ
                </button>
              )}

              <div className="w-px h-6 bg-gray-200 mx-1"></div>

              <button type="button" onClick={handleSave} className="whitespace-nowrap px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 shadow-md shadow-emerald-200 transition-all active:scale-95">
                บันทึกข้อมูล
              </button>
              <button type="button" onClick={() => setIsFormOpen(false)} className="whitespace-nowrap px-4 py-2 border border-gray-200 rounded-lg hover:bg-rose-50 hover:text-rose-700 hover:border-rose-100 bg-white text-[13px] font-bold text-gray-700 flex items-center gap-2 transition-all">
                ออก
              </button>
            </div>
          </div>

          {/* Modal Navigation Tabs */}
          <div className="flex border-b border-gray-200 bg-white/50 px-2 pt-2 shrink-0 z-20">
            <button 
              type="button"
              onClick={() => setActiveTab('cost')}
              className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'cost' ? 'border-accent-500 bg-white text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              <TbCurrencyBaht className="w-5 h-5 opacity-80" /> ข้อมูลต้นทุน
            </button>
            <button 
              type="button"
              onClick={() => setActiveTab('vehicles')}
              className={`flex items-center gap-2 px-8 py-3 text-sm font-bold transition-all border-b-2 rounded-t-lg ${activeTab === 'vehicles' ? 'border-accent-500 bg-white text-accent-700' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
            >
              <TbFileDescription className="w-5 h-5 opacity-80" /> รายการรถ + ราคาต้นทุน
              {vehicleList.length > 0 && (
                <span className="bg-accent-500 font-black text-white text-[10px] rounded px-1.5 py-0.5 shadow-sm ml-1">{vehicleList.length}</span>
              )}
            </button>
            <div className="flex-1" />
            <div className="pr-4 py-3 flex items-center">
              <span className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-md text-[11px] font-black text-amber-600 uppercase shadow-sm">
                {editingId ? `Edit / ${formData.cost_code}` : 'New Record'}
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar">
            {activeTab === 'cost' && (
              <CostInformationForm
                formData={formData}
                setFormData={setFormData}
                branches={branches}
                mockEmployees={mockEmployees}
                handleLookupReceive={handleLookupReceive}
                setBranchModalOpen={() => setModalOpen('branch', true)}
                setEmployeeModalOpen={() => setModalOpen('employee', true)}
                setCreditorModalOpen={() => setModalOpen('creditor', true)}
                dueDate={dueDate}
                editingId={editingId}
                items={items}
              />
            )}

            {activeTab === 'vehicles' && (
              <div className="p-0">
                <CostVehicleForm
                  vehicleList={vehicleList}
                  vatRate={formData.vat_rate}
                  handleVehicleCostChange={(id, val) => setVehicleList(prev => prev.map(v => v.id === id ? { ...v, cost_price: val } : v))}
                  goodsValue={goodsValue}
                  vatAmount={vatAmount}
                  netTotal={netTotal}
                />
              </div>
            )}
          </div>
        </div>
      </Modal>

      <CostLookupModals
        branchModalOpen={modals.branch}
        onCloseBranch={() => setModalOpen('branch', false)}
        activeBranches={branches.filter(b => b.is_active)}
        onSelectBranch={(b: any) => { setFormData(p => ({ ...p, branch_id: Number(b.id) })); setModalOpen('branch', false); }}
        employeeModalOpen={modals.employee}
        onCloseEmployee={() => setModalOpen('employee', false)}
        mockEmployees={mockEmployees}
        onSelectEmployee={(row: any) => { setFormData(p => ({ ...p, receiver_code: row.emp_code })); setModalOpen('employee', false); }}
        creditorModalOpen={modals.creditor}
        onCloseCreditor={() => setModalOpen('creditor', false)}
        creditorOptions={creditorOptions}
        onSelectCreditor={(row: any) => { setFormData(p => ({ ...p, creditor_name: String(row.creditor_name ?? ''), creditor_code: String(row.creditor_code ?? '') })); setModalOpen('creditor', false); }}
      />

      <PurchaseTaxReportModal
        isOpen={modals.taxReport}
        onClose={() => setModalOpen('taxReport', false)}
        branches={branches}
        creditors={creditorOptions}
      />
    </div>
  );
};

export default StockCostPage;
