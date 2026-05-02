import { useState, useMemo } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FaPlus, FaFloppyDisk, FaArrowLeft, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbTools, TbUserCircle, TbCalendarSearch } from 'react-icons/tb';
import { useStockRepair } from '../hooks/useStockRepair';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, InquiryButton, SearchBar, PageHeader, ScrollToTop } from '../../components';
import { usePagination } from '../../hooks/usePagination';
import type { StockRepairFormData, RepairLineFormData } from '../types';
import { Alert } from '@/utils/sweetalert';
import RepairInfoForm from '../components/RepairInfoForm';
import RepairPartsTable from '../components/RepairPartsTable';
import RepairMainTable from '../components/RepairMainTable';
import RepairInquiryView from '../components/RepairInquiryView';

const emptyForm: StockRepairFormData = {
  job_no: '', chassis_no: '', brand: '', model_desc: '', sub_model: '', color: '',
  license_plate: '', branch_id: 0, staff_id: '', mechanic_id: '',
  record_date: new Date().toISOString().split('T')[0] ?? '',
  vat_rate: 7, current_status: 'A',
  created_by: '', created_date: '',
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

const StockRepairPage = () => {
  const auth = useAuth();
  const account = auth?.account;
  const userName = (account as any)?.display_name || (account as any)?.username || 'User';

  const { items, addItem, updateItem, deleteItem, requestCancel } = useStockRepair();
  const { items: branches } = useStockBranch();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending'>('all');
  const [activeTab, setActiveTab] = useState<'info' | 'parts'>('info');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'dashboard' | 'repair_form' | 'inquiry'>('dashboard');
  
  const [modals, setModals] = useState({
    branch: false,
    chassis: false,
    staff: false,
    mechanic: false,
    jobs: false
  });
  
  const setModalOpen = (key: keyof typeof modals, open: boolean) => {
    setModals(prev => ({ ...prev, [key]: open }));
  };

  const [formData, setFormData] = useState<StockRepairFormData>({ ...emptyForm });
  const [repairLines, setRepairLines] = useState<RepairLineFormData[]>([]);

  const mockVehicles = [{
    chassis_no: 'MRHGB2120NY000001',
    brand: 'Honda',
    model_desc: 'PCX160',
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

  const handleNew = (isQuickAction = false) => {
    const reset = () => {
      resetForm();
      const today = new Date();
      const dateStr = today.toISOString().slice(2, 10).replace(/-/g, '');
      const prefix = `JOB-${dateStr}-`;
      const todayJobs = items
        .filter(i => i.job_no?.startsWith(prefix))
        .map(i => {
          const parts = i.job_no.split('-');
          return parseInt(parts[parts.length - 1]) || 0;
        });
      const nextNum = (Math.max(0, ...todayJobs) + 1).toString().padStart(3, '0');
      const newJobNo = `${prefix}${nextNum}`;
      setFormData({ ...emptyForm, job_no: newJobNo });
      setViewMode('repair_form');
      setActiveTab('info');
    };

    if (isQuickAction) {
      reset();
      return;
    }

    Alert.confirm('เริ่มรายการใหม่?', 'ข้อมูลที่พิมพ์ค้างไว้จะถูกล้างทั้งหมด').then((result) => {
      if (result.isConfirmed) reset();
    });
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setRepairLines(item.repair_items.map((l: any) => ({ ...l })));
    setViewMode('repair_form');
    setActiveTab('info');
  };

  const handleSubmit = () => {
    if (!formData.job_no || !formData.chassis_no) return;
    if (editingId) updateItem(editingId, formData, repairLines);
    else addItem(formData, repairLines);
    setViewMode('dashboard');
    Alert.toast('บันทึกข้อมูลเรียบร้อย', 'success');
  };

  const handleRequestCancel = async (id: number) => {
    const { value: reason, isConfirmed } = await Alert.fire({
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
      Alert.toast('ส่งคำขอยกเลิกเรียบร้อย', 'success');
    }
  };

  const renderContent = () => {
    switch (viewMode) {
      case 'repair_form':
        return (
          <div>
            <div className="flex flex-col h-full bg-white">
              <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm relative">
                <div className="flex-1 flex items-center gap-3">
                   <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
                      <button onClick={() => setViewMode('dashboard')} className="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition-all ">
                       <FaArrowLeft size={16} />
                      </button>
                      <PageHeader icon={TbTools} title="บันทึกต้นทุนซ่อม" breadcrumbs={[{ label: 'Stock' }, { label: 'Repair' }, { label: 'Form', active: true }]} />
                   </div>
                   <button
                    type="button"
                    onClick={() => handleNew(false)}
                    className="px-5 py-2 border-2 border-orange-200 rounded-xl bg-orange-50 hover:bg-orange-100 text-sm font-bold text-orange-600 flex items-center gap-2 transition-all  shadow-sm"
                  >
                    <div className="w-5 h-5 rounded-md bg-orange-200 flex items-center justify-center font-bold text-[10px] text-orange-700 shadow-sm">+</div> เริ่มรายการใหม่
                  </button>

                   <InquiryButton
                     title="สอบถามรายการซ่อม (Repair Inquiry)"
                     columns={[{ key: 'job_no', label: 'เลขที่ JOB', width: '180px' }, { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model_desc', label: 'รุ่นรถ' }, { key: 'record_date', label: 'วันที่บันทึก' }]}
                     data={items}
                     onSelect={handleEdit}
                     customTrigger={(onClick) => (
                       <button type="button" onClick={onClick} className="px-5 py-2 border-2 border-gray-200 rounded-xl bg-white hover:bg-gray-50 text-sm font-bold text-gray-700 flex items-center gap-2 transition-all  shadow-sm">
                         <div className="w-5 h-5 rounded-md bg-gray-100 flex items-center justify-center font-bold text-[10px] text-gray-500 shadow-sm">?</div> สอบถาม
                       </button>
                     )}
                   />
                </div>

                <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
                  <div className="flex items-center gap-3 group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-orange-500 transition-colors shadow-sm">
                      <TbUserCircle size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                      <span className="text-[12px] font-bold text-gray-700">{formData.created_by || userName || '-'}</span>
                    </div>
                  </div>
                  <div className="w-px h-6 bg-gray-200/50"></div>
                  <div className="flex items-center gap-3 group/meta">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-orange-500 transition-colors shadow-sm">
                      <TbCalendarSearch size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                      <span className="text-[12px] font-bold text-gray-700">{formatMetaDate(formData.created_date) || '-'}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden lg:flex flex-col items-end mr-4">
                    <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest leading-none mb-0.5">Job Number</span>
                    <span className="text-[14px] font-bold text-gray-900 tracking-tight leading-none mt-1">{formData.job_no || '--'}</span>
                  </div>
                  <div className="w-px h-6 bg-gray-200 mx-2"></div>
                   <button type="button" onClick={handleSubmit} className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all  shadow-lg shadow-orange-200/50">
                    <FaFloppyDisk className="w-4 h-4" /> บันทึกงานซ่อม
                  </button>
                  <button type="button" onClick={() => setViewMode('dashboard')} className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-100 text-sm font-bold text-gray-600 transition-all  bg-white">
                    ออก
                  </button>
                </div>
              </div>

              <div className="sticky top-[73px] z-40 flex border-b border-gray-100 bg-white px-8 pt-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveTab('info')}
                  className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'info' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}
                >
                  <div className="flex items-center gap-2">
                    <TbTools size={18} />
                    ข้อมูลการซ่อม (Info)
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('parts')}
                  className={`px-6 py-4 text-sm transition-all border-b-2 relative -mb-[px] ${activeTab === 'parts' ? 'text-orange-600 border-orange-500 font-bold' : 'text-gray-400 font-semibold hover:text-gray-600 border-transparent'}`}
                >
                  <div className="flex items-center gap-2">
                    <TbTools size={18} />
                    รายการอะไหล่ (Parts)
                    {repairLines.length > 0 && (
                      <span className="bg-gray-100 text-gray-500 rounded text-[10px] px-1.5 py-0.5 ml-1">
                        {repairLines.length}
                      </span>
                    )}
                  </div>
                </button>
                <div className="flex-1" />
                <div className="flex items-center pr-10">
                   <span className="px-3 py-1 bg-orange-50 border border-orange-100 rounded-lg text-[10px] font-bold text-orange-600 uppercase tracking-widest italic font-mono">
                    {editingId ? `Edit / ${formData.job_no}` : 'New Transaction'}
                   </span>
                </div>
              </div>

              <div className="flex-1 min-h-0 bg-transparent p-8">
                {activeTab === 'info' ? (
                  <div>
                    <RepairInfoForm
                      formData={formData} setFormData={setFormData}
                      branches={branches} setBranchModalOpen={() => setModalOpen('branch', true)}
                      setStaffModalOpen={() => setModalOpen('staff', true)} setMechanicModalOpen={() => setModalOpen('mechanic', true)}
                      setChassisModalOpen={() => setModalOpen('chassis', true)} 
                    />
                  </div>
                ) : (
                  <div>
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
        return <RepairInquiryView onBack={() => setViewMode('dashboard')} />;

      default:
        return (
          <div className="space-y-6 p-8">
            {/* 🧾 Dashboard Header Container - McLaren Style */}
            <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm">
                    <TbTools size={32} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">การจัดการต้นทุนและประวัติงานซ่อม</h1>
                    <p className="mt-0.5 text-sm font-medium text-gray-400">Repair Cost Management / Spare Parts Tracking</p>
                  </div>
                </div>
                  <h3 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-4 px-1">รายการบันทึกด่วน (Quick Actions)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                    {/* Card 1: บันทึกงานซ่อมใหม่ */}
                    <button onClick={() => handleNew(true)} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all  group shadow-sm">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                          <FaPlus size={18} />
                        </div>
                        <p className="font-bold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">บันทึกงานซ่อมใหม่</p>
                      </div>
                      <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">เปิด JOB ใหม่และระบุรายการอะไหล่ที่ใช้สำหรับรถแต่ละคัน</p>
                    </button>

                     {/* Card 2: สอบถามประวัติซ่อม */}
                     <button onClick={() => setViewMode('inquiry')} className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all  group shadow-sm">
                       <div className="flex items-center gap-3 mb-3">
                         <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                            <FaMagnifyingGlass size={18} />
                         </div>
                         <p className="font-bold text-gray-800 text-[15px] group-hover:text-orange-700 transition-colors">สอบถามประวัติซ่อม</p>
                       </div>
                       <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">ค้นหาประวัติการซ่อมและเบิกอะไหล่แยกตามหมายเลขตัวถัง</p>
                     </button>
                  </div>
                </div>
             </section>

             <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`bg-white rounded-3xl shadow-sm border p-8 flex flex-col justify-center items-center text-center relative overflow-hidden transition-all hover:shadow-xl hover:shadow-orange-200/40 group ${statusFilter === 'all' ? 'border-orange-300 ring-4 ring-orange-500/10' : 'border-gray-100'}`}
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-orange-50 rounded-full blur-2xl opacity-60 -translate-y-1/2 translate-x-1/2" />
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest relative z-10">Total JOB Records</p>
                  <p className="text-3xl font-bold text-orange-600 mt-2 relative z-10 tracking-tight">{items.length} <span className="text-base font-bold text-gray-200 italic ml-1">รายการ</span></p>
                </button>
                <button
                  onClick={() => setStatusFilter('recorded')}
                  className={`bg-white rounded-3xl shadow-sm border p-8 flex flex-col justify-center items-center text-center relative overflow-hidden transition-all hover:shadow-xl hover:shadow-emerald-200/40 group ${statusFilter === 'recorded' ? 'border-emerald-300 ring-4 ring-emerald-500/10' : 'border-gray-100'}`}
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-50 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2" />
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest relative z-10">COMPLETED / เสร็จสิ้น</p>
                  <p className="text-3xl font-bold text-emerald-600 mt-2 relative z-10 tracking-tight">{items.filter(i => i.current_status !== 'A').length} <span className="text-base font-bold text-gray-200 italic ml-1">รายการ</span></p>
                </button>
                <button
                  onClick={() => setStatusFilter('pending')}
                  className={`bg-white rounded-3xl shadow-sm border p-8 flex flex-col justify-center items-center text-center relative overflow-hidden transition-all hover:shadow-xl hover:shadow-amber-200/40 group ${statusFilter === 'pending' ? 'border-amber-300 ring-4 ring-amber-500/10' : 'border-gray-100'}`}
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-amber-50 rounded-full blur-2xl opacity-40 -translate-y-1/2 translate-x-1/2 transition-all " />
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest relative z-10">PROCESSING / กำลังทำ</p>
                  <p className="text-3xl font-bold text-amber-600 mt-2 relative z-10 tracking-tight">{items.filter(i => i.current_status === 'A').length} <span className="text-base font-bold text-gray-200 italic ml-1">รายการ</span></p>
                </button>
             </section>

             <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
                <div className="bg-gray-950 px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b-2 border-orange-500">
                  <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
                      <TbTools size={24} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white tracking-tight">รายการงานซ่อมและต้นทุนสะสม</h3>
                      <p className="text-[11px] font-medium text-gray-400 mt-0.5 uppercase tracking-widest">กิจกรรมการซ่อมและการเบิกอะไหล่สะสมของรถแต่ละคัน</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                     <div className="flex items-center gap-1.5 p-1 bg-gray-900 border border-gray-800 rounded-xl">
                        <button onClick={() => setStatusFilter('pending')} className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${statusFilter === 'pending' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}>รอดำเนินการ</button>
                        <button onClick={() => setStatusFilter('recorded')} className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${statusFilter === 'recorded' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}>เสร็จสิ้น</button>
                     </div>
                     <div className="w-[1px] h-8 bg-gray-800 mx-1"></div>
                     <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลข JOB, เลขตัวถัง..." />
                  </div>
                </div>
                <div className="p-8 bg-white">
                <RepairMainTable paginatedItems={paginatedItems} onEdit={handleEdit} onDelete={deleteItem} onCancelRequest={handleRequestCancel} currentPage={currentPage} totalItems={totalItems} pageSize={pageSize} onPageChange={setCurrentPage} onPageSizeChange={setPageSize} />
              </div>
            </section>
          </div>
        );
    }
  };

  return (
    <div className="relative min-h-0">
      {renderContent()}
      <LookupModal open={modals.branch} title="เลือกสาขาที่บันทึก" lazy data={branches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData({ ...formData, branch_id: b.id }); setModalOpen('branch', false); }} onClose={() => setModalOpen('branch', false)} />
      <LookupModal open={modals.chassis} title="ค้นหาข้อมูลรถ" lazy data={mockVehicles} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'license_plate', label: 'เลขทะเบียน' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model_desc', label: 'รุ่นรถ' }]} onSelect={v => { setFormData({ ...formData, ...v }); setModalOpen('chassis', false); }} onClose={() => setModalOpen('chassis', false)} />
      <LookupModal open={modals.staff} title="เลือกพนักงาน" lazy data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData({ ...formData, staff_id: s.emp_code }); setModalOpen('staff', false); }} onClose={() => setModalOpen('staff', false)} />
      <LookupModal open={modals.mechanic} title="เลือกช่างเทคนิค" lazy data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={m => { setFormData({ ...formData, mechanic_id: m.emp_code }); setModalOpen('mechanic', false); }} onClose={() => setModalOpen('mechanic', false)} />
      <ScrollToTop />
    </div>
  );
};

export default StockRepairPage;
