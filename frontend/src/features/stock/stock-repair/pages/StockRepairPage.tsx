import { useState, useMemo } from 'react';
import { FaPlus, FaFloppyDisk, FaArrowRight, FaArrowLeft, FaBoxOpen } from 'react-icons/fa6';
import { TbTools, TbSearch, TbFileSpreadsheet, TbUserCircle, TbCalendarSearch } from 'react-icons/tb';
import { useStockRepair } from '../hooks/useStockRepair';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, SearchBar, PageHeader } from '../../components';
import { usePagination } from '../../hooks/usePagination';
import type { StockRepairFormData, RepairLineFormData } from '../types';
import Swal from 'sweetalert2';
import RepairInfoForm from '../components/RepairInfoForm';
import RepairPartsTable from '../components/RepairPartsTable';
import RepairMainTable from '../components/RepairMainTable';
import RepairInquiryView from '../components/RepairInquiryView';

const emptyForm: StockRepairFormData = {
  job_no: '', chassis_no: '', brand: '', model: '', sub_model: '', color: '',
  license_plate: '', branch_id: 0, staff_id: '', mechanic_id: '',
  record_date: new Date().toISOString().split('T')[0] ?? '',
  vat_rate: 7, current_status: 'A',
};

const StockRepairPage = () => {
  const { items, addItem, updateItem, deleteItem, requestCancel } = useStockRepair();
  const { items: branches } = useStockBranch();

  const [searchTerm, setSearchTerm] = useState('');
  const [inquirySearchTerm, setInquirySearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending'>('all');
  const [activeTab, setActiveTab] = useState<'info' | 'parts'>('info');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'dashboard' | 'repair_form' | 'inquiry'>('dashboard');
  
  const [modals, setModals] = useState({
    branch: false,
    chassis: false,
    staff: false,
    mechanic: false
  });
  
  const setModalOpen = (key: keyof typeof modals, open: boolean) => {
    setModals(prev => ({ ...prev, [key]: open }));
  };

  const [formData, setFormData] = useState<StockRepairFormData>({ ...emptyForm });
  const [repairLines, setRepairLines] = useState<RepairLineFormData[]>([]);

  const mockVehicles = [{
    chassis_no: 'MRHGB2120NY000001',
    brand: 'Honda',
    model: 'PCX160',
    sub_model: 'Standard',
    color: 'ขาว Pearl',
    license_plate: '1กข-1234'
  }];

  const filteredItems = useMemo(() => {
    return items.filter(i => {
      const matchesSearch = (i.job_no || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                            (i.chassis_no || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || 
                            (statusFilter === 'recorded' && i.current_status !== 'C') ||
                            (statusFilter === 'pending' && i.current_status === 'A');
      return matchesSearch && matchesStatus;
    });
  }, [items, searchTerm, statusFilter]);

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } = usePagination(filteredItems);

  const resetForm = () => {
    setFormData({ ...emptyForm });
    setRepairLines([]);
    setEditingId(null);
  };

  const handleNewRepair = () => {
    resetForm();
    
    // 🔢 Sequential Job Number Logic (JOB-0001, JOB-0002, ...)
    let nextNum = 1;
    if (items.length > 0) {
      const jobNumbers = items
        .map(item => item.job_no)
        .filter(no => no && no.startsWith('JOB-'))
        .map(no => parseInt(no.split('-')[1], 10))
        .filter(num => !isNaN(num));
      
      if (jobNumbers.length > 0) {
        nextNum = Math.max(...jobNumbers) + 1;
      }
    }
    
    const sequentialJobNo = `JOB-${nextNum.toString().padStart(4, '0')}`;
    
    setFormData({ ...emptyForm, job_no: sequentialJobNo });
    setViewMode('repair_form');
    setActiveTab('info');
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({
      job_no: item.job_no,
      chassis_no: item.chassis_no,
      brand: item.brand,
      model: item.model,
      sub_model: item.sub_model,
      color: item.color,
      license_plate: item.license_plate,
      branch_id: item.branch_id,
      staff_id: item.staff_id,
      mechanic_id: item.mechanic_id,
      record_date: item.record_date,
      vat_rate: item.vat_rate,
      current_status: item.current_status
    });
    setRepairLines(item.repair_items.map((l: any) => ({ item_name: l.item_name, quantity: l.quantity, unit_cost: l.unit_cost })));
    setViewMode('repair_form');
    setActiveTab('info');
  };

  const handleSubmit = () => {
    if (!formData.job_no || !formData.chassis_no) return;
    if (editingId) updateItem(editingId, formData, repairLines);
    else addItem(formData, repairLines);
    setViewMode('dashboard');
    void Swal.fire({ title: 'สำเร็จ', text: 'บันทึกข้อมูลเรียบร้อย', icon: 'success', timer: 1500, showConfirmButton: false });
  };

  const handleRequestCancel = async (id: number) => {
    const { value: reason, isConfirmed } = await Swal.fire({
      title: 'ระบุเหตุผลการยกเลิก',
      input: 'text',
      inputLabel: 'เหตุผลการยกเลิกรายการ',
      inputPlaceholder: 'ระบุเหตุผลที่นี่...',
      showCancelButton: true,
      confirmButtonText: 'ยืนยันยกเลิก',
      cancelButtonText: 'ปิด',
      inputValidator: (value) => {
        if (!value) return 'กรุณาระบุเหตุผลการยกเลิก';
        return null;
      }
    });

    if (isConfirmed && reason) {
      requestCancel(id, reason);
      void Swal.fire({ title: 'สำเร็จ', text: 'ส่งคำขอยกเลิกเรียบร้อย', icon: 'success', timer: 1500, showConfirmButton: false });
    }
  };

  const renderContent = () => {
    switch (viewMode) {
      case 'repair_form':
        return (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col h-full bg-white">
              <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm relative">
                <div className="flex-1 flex items-center gap-3">
                   <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
                      <button 
                        onClick={() => setViewMode('dashboard')}
                        className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"
                      >
                       <FaArrowLeft size={16} />
                      </button>
                      <PageHeader 
                        icon={TbTools} 
                        title="บันทึกต้นทุนซ่อม" 
                        breadcrumbs={[{ label: 'Repair' }, { label: 'Form', active: true }]} 
                      />
                   </div>
                   
                   {/* Restore Quick Buttons in Header */}
                   <button 
                    type="button" 
                    onClick={handleNewRepair} 
                    className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-bold text-blue-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm"
                  >
                    <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-black text-[10px] text-blue-700 shadow-sm">+</div> เริ่มรายการใหม่
                  </button>

                  <button 
                    type="button" 
                    onClick={() => setViewMode('inquiry')} 
                    className="whitespace-nowrap px-4 py-2 border border-indigo-200 rounded-xl hover:bg-indigo-50 bg-white text-[13px] font-bold text-indigo-700 flex items-center gap-2 transition-all active:scale-95 shadow-sm"
                  >
                    <div className="w-5 h-5 rounded-md bg-indigo-50 flex items-center justify-center font-bold text-[10px] text-indigo-500 shadow-sm">?</div> สอบถาม
                  </button>
                </div>

                {/* Metadata Info Bar (Synchronized with Stock Receive) */}
                <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
                  <div className="flex items-center gap-3 group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-accent-500 transition-colors shadow-sm">
                      <TbUserCircle size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                      <span className="text-[12px] font-black text-gray-700">{formData.staff_id || '-'}</span>
                    </div>
                  </div>
                  
                  <div className="w-px h-6 bg-gray-200"></div>

                  <div className="flex items-center gap-3 group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-blue-500 transition-colors shadow-sm">
                      <TbCalendarSearch size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                      <span className="text-[12px] font-black text-gray-700">{formData.record_date || '-'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden lg:flex flex-col items-end mr-4">
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Job Number</span>
                    <span className="text-sm font-black text-gray-700 tracking-tight">{formData.job_no || '--'}</span>
                  </div>
                  
                  <div className="w-px h-6 bg-gray-200 mx-2"></div>
                   <button type="button" onClick={handleSubmit} className="whitespace-nowrap px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 shadow-xl shadow-emerald-100 transition-all active:scale-95">
                    <FaFloppyDisk className="w-4 h-4" /> บันทึกงานซ่อม
                  </button>
                  <button type="button" onClick={() => setViewMode('dashboard')} className="whitespace-nowrap px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-black text-rose-500 transition-all active:scale-95 shadow-sm">
                    ออก
                  </button>
                </div>
              </div>

              <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
                <button 
                  type="button"
                  onClick={() => setActiveTab('info')}
                  className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${activeTab === 'info' ? 'border-accent-500 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                >
                  <div className={`p-1.5 rounded-lg border transition-colors ${activeTab === 'info' ? 'bg-white border-accent-100 text-accent-500' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                    <TbTools size={16} />
                  </div>
                  ข้อมูลการซ่อม (Info)
                </button>
                <button 
                  type="button"
                  onClick={() => setActiveTab('parts')}
                  className={`flex items-center gap-3 px-10 py-4 text-sm font-bold transition-all border-b-4 rounded-t-2xl ${activeTab === 'parts' ? 'border-emerald-500 text-emerald-700 bg-emerald-50/50' : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
                >
                  <div className={`p-1.5 rounded-lg border transition-colors ${activeTab === 'parts' ? 'bg-white border-emerald-100 text-emerald-500' : 'bg-gray-50 border-gray-100 text-gray-400'}`}>
                    <TbTools size={16} />
                  </div>
                  รายการอะไหล่ (Parts)
                  {repairLines.length > 0 && (
                    <span className="bg-emerald-500 text-white text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center ml-2 shadow-sm animate-pulse">
                      {repairLines.length}
                    </span>
                  )}
                </button>
                <div className="flex-1" />
                <div className="flex items-center pr-10">
                   <span className="px-3 py-1 bg-amber-50 border border-amber-200 rounded-lg text-[10px] font-bold text-amber-600 uppercase tracking-widest shadow-sm">
                    {editingId ? `Edit / ${formData.job_no}` : 'New Transaction'}
                   </span>
                </div>
              </div>

              <div className="flex-1 min-h-0 bg-transparent p-8">
                {activeTab === 'info' ? (
                  <div className="animate-in fade-in duration-300">
                    <RepairInfoForm
                      formData={formData} setFormData={setFormData}
                      branches={branches} setBranchModalOpen={() => setModalOpen('branch', true)}
                      setStaffModalOpen={() => setModalOpen('staff', true)} setMechanicModalOpen={() => setModalOpen('mechanic', true)}
                      setChassisModalOpen={() => setModalOpen('chassis', true)} 
                    />
                  </div>
                ) : (
                  <div className="animate-in fade-in duration-300">
                    <RepairPartsTable
                      repairLines={repairLines} setRepairLines={setRepairLines}
                      vatRate={formData.vat_rate}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case 'inquiry':
        return (
          <RepairInquiryView 
            data={items} 
            searchTerm={inquirySearchTerm}
            setSearchTerm={setInquirySearchTerm}
            onLookup={() => setModalOpen('chassis', true)}
            onBack={() => { setViewMode('dashboard'); setInquirySearchTerm(''); }} 
            onSelect={(item) => { handleEdit(item); }}
          />
        );
      default:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
             {/* 🚀 Dashboard Header & Quick Actions */}
             <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden relative">
                {/* Decorative shapes exactly like StockReceivePage */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
                
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-accent-50 rounded-xl border border-accent-100 text-accent-600 shadow-sm">
                      <TbTools size={28} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-gray-800 tracking-tight">การจัดการต้นทุนและประวัติงานซ่อม</h2>
                      <p className="mt-1 text-sm font-medium text-gray-500">ศูนย์กลางการบันทึกรายการซ่อม, เบิกอะไหล่รายคัน และตรวจสอบประวัติงานย้อนหลัง</p>
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-gray-700 mb-4 px-1">รายการบันทึกด่วน (Quick Actions)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    {/* Action 1: New Repair Form */}
                    <button
                      onClick={handleNewRepair}
                      className="text-left rounded-xl border border-accent-100 bg-gradient-to-br from-accent-50 to-white px-5 py-5 hover:border-accent-300 hover:shadow-md transition-all active:scale-[0.98] group"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-accent-100 text-accent-700 rounded-lg group-hover:bg-accent-500 group-hover:text-white transition-colors shadow-inner border border-accent-200 group-hover:border-accent-600">
                          <FaPlus size={18} />
                        </div>
                        <p className="font-black text-gray-800 text-[15px] group-hover:text-accent-700 transition-colors">บันทึกงานซ่อมใหม่</p>
                      </div>
                      <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">เปิด JOB ใหม่และระบุรายการอะไหล่ที่ใช้สำหรับรถแต่ละคัน</p>
                    </button>

                    {/* Action 2: Inquiry View */}
                    <button
                      onClick={() => setViewMode('inquiry')}
                      className="text-left rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white px-5 py-5 hover:border-indigo-300 hover:shadow-md transition-all active:scale-[0.98] group"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-lg group-hover:bg-indigo-500 group-hover:text-white transition-colors shadow-inner border border-indigo-200 group-hover:border-indigo-600">
                          <TbSearch size={18} />
                        </div>
                        <p className="font-black text-gray-800 text-[15px] group-hover:text-indigo-700 transition-colors">สอบถามประวัติซ่อม</p>
                      </div>
                      <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">ค้นหาประวัติการซ่อมและเบิกอะไหล่แยกตามหมายเลขตัวถัง</p>
                    </button>

                    {/* Action 3: Report (Placeholder) */}
                    <button
                      className="text-left rounded-xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white px-5 py-5 hover:border-emerald-300 hover:shadow-md transition-all active:scale-[0.98] group"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-lg group-hover:bg-emerald-500 group-hover:text-white transition-colors shadow-inner border border-emerald-200 group-hover:border-emerald-600">
                          <TbFileSpreadsheet size={18} />
                        </div>
                        <p className="font-black text-gray-800 text-[15px] group-hover:text-emerald-700 transition-colors">รายงานต้นทุนงานซ่อม</p>
                      </div>
                      <p className="text-xs font-medium text-gray-500 leading-relaxed group-hover:text-gray-600">ออกรายงานสรุปมูลค่าต้นทุนอะไหล่และค่าแรงภาพรวม</p>
                    </button>
                  </div>
                </div>
             </section>

             {/* Standardized Summary Row */}
             <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <button 
                  onClick={() => setStatusFilter('all')}
                  className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center relative overflow-hidden transition-all hover:shadow-md active:scale-95 ${statusFilter === 'all' ? 'border-blue-500 ring-2 ring-blue-500/20' : 'border-blue-100 hover:border-blue-300'}`}
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
                  <p className="text-sm font-bold text-gray-500 relative z-10">Total JOB Records</p>
                  <p className="text-3xl font-black text-blue-600 mt-2 relative z-10">{items.length} <span className="text-base font-bold text-blue-400">รายการ</span></p>
                </button>
                
                <button 
                  onClick={() => setStatusFilter('recorded')}
                  className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center transition-all hover:shadow-md active:scale-95 ${statusFilter === 'recorded' ? 'border-green-500 ring-2 ring-green-500/20' : 'border-green-100 hover:border-green-300'}`}
                >
                  <p className="text-sm font-bold text-gray-500">COMPLETED / เสร็จสิ้น</p>
                  <p className="text-3xl font-black text-green-600 mt-2">{items.filter(i => i.current_status !== 'A').length} <span className="text-base font-bold text-green-400">รายการ</span></p>
                </button>

                <button 
                  onClick={() => setStatusFilter('pending')}
                  className={`bg-white rounded-2xl shadow-sm border p-5 flex flex-col justify-center items-center text-center transition-all hover:shadow-md active:scale-95 ${statusFilter === 'pending' ? 'border-accent-500 ring-2 ring-accent-500/20' : 'border-accent-100 hover:border-accent-300'}`}
                >
                  <p className="text-sm font-bold text-gray-500">PROCESSING / กำลังทำ</p>
                  <p className="text-3xl font-black text-accent-600 mt-2">{items.filter(i => i.current_status === 'A').length} <span className="text-base font-bold text-accent-400">รายการ</span></p>
                </button>
             </section>

             <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-lg font-black text-gray-800">รายการงานซ่อมและต้นทุนสะสม</h3>
                    <p className="text-xs font-medium text-gray-500 mt-0.5">กิจกรรมการซ่อมและการเบิกอะไหล่สะสมของรถแต่ละคัน</p>
                  </div>
                  <div className="flex items-center gap-4">
                     <div className="flex items-center gap-1.5 p-1 bg-gray-50 border border-gray-200 rounded-xl">
                        <button onClick={() => setStatusFilter('all')} className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${statusFilter === 'all' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>ทั้งหมด</button>
                        <button onClick={() => setStatusFilter('pending')} className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${statusFilter === 'pending' ? 'bg-white text-amber-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>รอดำเนินการ</button>
                        <button onClick={() => setStatusFilter('recorded')} className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${statusFilter === 'recorded' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>เสร็จสิ้น</button>
                     </div>
                     <div className="w-[1px] h-8 bg-gray-200 mx-1"></div>
                     <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลข JOB, เลขตัวถัง..." />
                  </div>
                </div>

                <RepairMainTable
                  paginatedItems={paginatedItems} onEdit={handleEdit} onDelete={deleteItem} onCancelRequest={handleRequestCancel}
                  currentPage={currentPage} totalItems={totalItems} pageSize={pageSize}
                  onPageChange={setCurrentPage} onPageSizeChange={setPageSize}
                />
            </section>
          </div>
        );
    }
  };

  return (
    <div className="relative min-h-0">
      {renderContent()}

      <LookupModal open={modals.branch} title="เลือกสาขาที่บันทึก" lazy data={branches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData({ ...formData, branch_id: b.id }); setModalOpen('branch', false); }} onClose={() => setModalOpen('branch', false)} />
      <LookupModal open={modals.chassis} title="ค้นหาข้อมูลรถ" lazy data={mockVehicles}
        columns={[
          { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' },
          { key: 'license_plate', label: 'เลขทะเบียน' },
          { key: 'brand', label: 'ยี่ห้อ' },
          { key: 'model', label: 'รุ่นรถ' },
        ]}
        onSelect={v => { 
          if (viewMode === 'inquiry') {
            setInquirySearchTerm(v.chassis_no);
          } else {
            setFormData({ ...formData, ...v }); 
          }
          setModalOpen('chassis', false); 
        }} 
        onClose={() => setModalOpen('chassis', false)}
      />
      <LookupModal open={modals.staff} title="เลือกพนักงาน" lazy data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData({ ...formData, staff_id: s.emp_code }); setModalOpen('staff', false); }} onClose={() => setModalOpen('staff', false)} />
      <LookupModal open={modals.mechanic} title="เลือกช่างเทคนิค" lazy data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={m => { setFormData({ ...formData, mechanic_id: m.emp_code }); setModalOpen('mechanic', false); }} onClose={() => setModalOpen('mechanic', false)} />
    </div>
  );
};

export default StockRepairPage;
