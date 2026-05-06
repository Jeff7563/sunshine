import { useState, useMemo } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FaPlus, FaFloppyDisk, FaArrowLeft, FaMagnifyingGlass } from 'react-icons/fa6';
import { TbTools, TbUserCircle, TbCalendarSearch, TbBuildingWarehouse, TbFileDescription, TbReceiptTax, TbFolder } from 'react-icons/tb';
import { useStockRepair } from '../hooks/useStockRepair';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, InquiryButton, SearchBar, PageHeader, ScrollToTop, StickyFormHeader, SummaryCard, DashboardMainTable, ActionSpeedDial } from '@/components';
import { usePagination } from '../../hooks/usePagination';
import type { StockRepairItem, StockRepairFormData, RepairLineFormData, AuthAccount } from '../types';
import { Alert } from '@/utils/sweetalert';
import { FaPencil, FaTrash } from 'react-icons/fa6';
import { TbBan, TbPlus } from 'react-icons/tb';
import RepairInfoForm from '../components/RepairInfoForm';
import RepairPartsTable from '../components/RepairPartsTable';
import RepairInquiryView from '../components/RepairInquiryView';

const emptyForm: StockRepairFormData = {
  job_no: '', chassis_no: '', brand: '', model_name: '', model_desc: '', sub_model: '', color: '',
  type_code: '', engine_size: '', condition: 'รถใหม่',
  license_plate: '', branch_id: 0, staff_id: '', mechanic_id: '',
  record_date: new Date().toISOString().split('T')[0] ?? '',
  vat_rate: 7, current_status: 'pending',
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
  const account = auth?.account as AuthAccount | null;
  const userName = account ? (account.acc_fname ? `${account.acc_fname} ${account.acc_lname}` : (account.display_name || account.acc_user || 'User')) : 'แอดมินระบบ';

  const { items, addItem, updateItem, deleteItem, requestCancel } = useStockRepair();
  const { items: branches } = useStockBranch();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'recorded' | 'pending' | 'cancelled'>('all');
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
        (statusFilter === 'recorded' && i.current_status === 'completed') ||
        (statusFilter === 'pending' && i.current_status === 'pending') ||
        (statusFilter === 'cancelled' && i.current_status === 'cancelled');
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
      const dd = String(today.getDate()).padStart(2, '0');
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const yyyy = String(today.getFullYear());
      const prefix = `JOB-${dd}${mm}${yyyy}-`;
      const todayJobs = items
        .filter(i => i.job_no?.startsWith(prefix))
        .map(i => {
          const parts = i.job_no ? i.job_no.split('-') : [];
          const lastPart = parts[parts.length - 1];
          return parseInt(lastPart || '0') || 0;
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

  const handleEdit = (item: StockRepairItem) => {
    setEditingId(item.id);
    setFormData({ ...item });
    setRepairLines((item.repair_items || []).map((l: RepairLineFormData) => ({ ...l })));
    setViewMode('repair_form');
    setActiveTab('info');
  };

  const handleSubmit = async () => {
    if (!formData.job_no || !formData.chassis_no) {
      Alert.error('ข้อมูลไม่ครบถ้วน', 'กรุณาระบุเลขที่ JOB และหมายเลขตัวถัง');
      return;
    }

    try {
      if (editingId) {
        await updateItem(editingId, formData, repairLines);
      } else {
        await addItem(formData, repairLines);
      }

      setViewMode('dashboard');
      Alert.success('บันทึกข้อมูลเรียบร้อย');
    } catch (error) {
      console.error('Submit Error:', error);
      const err = error as { message?: string };
      Alert.error('เกิดข้อผิดพลาด', err.message || 'ไม่สามารถบันทึกข้อมูลได้');
    }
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
      Alert.success('ส่งคำขอยกเลิกเรียบร้อย');
    }
  };

  const renderContent = () => {
    switch (viewMode) {
      case 'repair_form':
        return (
          <div>
            <div className="flex flex-col h-full bg-white">
              <StickyFormHeader
                title="บันทึกต้นทุนซ่อม"
                icon={TbTools}
                breadcrumbs={[{ label: 'Stock' }, { label: 'Repair' }, { label: 'Form', active: true }]}
                onBack={() => setViewMode('dashboard')}
                onSave={handleSubmit}
                onExit={() => setViewMode('dashboard')}
                onNew={() => handleNew(false)}
                recorderName={formData.created_by || userName || '-'}
                recordDate={formatMetaDate(formData.created_date) || '-'}
                docNo={formData.job_no || '--'}
                docLabel="เลขที่ JOB"
                saveLabel="บันทึกงานซ่อม"
                leftActions={
                  <InquiryButton
                    title="สอบถามรายการซ่อม"
                    columns={[{ key: 'job_no', label: 'เลขที่ JOB', width: '180px' }, { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model_desc', label: 'รุ่นรถ' }, { key: 'record_date', label: 'วันที่บันทึก' }]}
                    data={items}
                    onSelect={handleEdit}
                  />
                }
              />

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
                  <span className="px-3 py-1 bg-orange-50 border border-orange-100 rounded-lg text-[10px] font-bold text-orange-600 uppercase tracking-widest italic">
                    {editingId ? `แก้ไข / ${formData.job_no}` : 'รายการใหม่'}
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
                      userName={userName}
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
            <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                  <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm">
                    <TbTools size={32} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">การจัดการต้นทุนและประวัติงานซ่อม</h1>
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-800 tracking-tight mb-4 px-1">รายการบันทึกด่วน</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                  <button
                    onClick={() => handleNew(true)}
                    className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                        <FaPlus size={18} />
                      </div>
                      <p className="font-semibold text-gray-800 text-base group-hover:text-orange-700 transition-colors">บันทึกงานซ่อมใหม่</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">เปิด JOB ใหม่และระบุรายการอะไหล่ที่ใช้สำหรับรถแต่ละคัน</p>
                  </button>

                  <button
                    onClick={() => setViewMode('inquiry')}
                    className="text-left rounded-xl border border-orange-100 bg-gradient-to-br from-orange-50 to-white px-6 py-6 hover:border-orange-300 hover:shadow-md transition-all group shadow-sm"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2.5 bg-orange-100 text-orange-700 rounded-lg group-hover:bg-orange-500 group-hover:text-white transition-colors shadow-inner border border-orange-200 group-hover:border-orange-600">
                        <FaMagnifyingGlass size={18} />
                      </div>
                      <p className="font-semibold text-gray-800 text-base group-hover:text-orange-700 transition-colors">สอบถามรายการซ่อมแต่ละคัน</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-400 leading-relaxed group-hover:text-gray-500 transition-colors">ค้นหาประวัติการซ่อมและเบิกอะไหล่แยกตามหมายเลขตัวถัง</p>
                  </button>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              <SummaryCard
                icon={TbTools}
                label="จำนวนงานซ่อมทั้งหมด"
                value={items.length}
                unit="รายการ"
                color="orange"
                isActive={statusFilter === 'all'}
                onClick={() => setStatusFilter('all')}
              />
              <SummaryCard
                icon={TbTools}
                label="งานซ่อมที่เสร็จสิ้น"
                value={items.filter(i => i.current_status === 'completed').length}
                unit="รายการ"
                color="emerald"
                isActive={statusFilter === 'recorded'}
                onClick={() => setStatusFilter('recorded')}
              />
              <SummaryCard
                icon={TbTools}
                label="งานซ่อมรอดำเนินการ"
                value={items.filter(i => i.current_status === 'pending').length}
                unit="รายการ"
                color="amber"
                isActive={statusFilter === 'pending'}
                onClick={() => setStatusFilter('pending')}
              />
              <SummaryCard
                icon={TbTools}
                label="รายการที่ยกเลิก"
                value={items.filter(i => i.current_status === 'cancelled').length}
                unit="รายการ"
                color="rose"
                isActive={statusFilter === 'cancelled'}
                onClick={() => setStatusFilter('cancelled')}
              />
            </section>

            <DashboardMainTable
              title="รายการงานซ่อมและต้นทุนสะสม"
              icon={TbTools}
              headerActions={
                <>
                  <div className="flex items-center gap-1.5 p-1 bg-gray-900 border border-gray-800 rounded-xl shadow-inner">
                    <button onClick={() => setStatusFilter('pending')} className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${statusFilter === 'pending' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}>รอดำเนินการ</button>
                    <button onClick={() => setStatusFilter('recorded')} className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${statusFilter === 'recorded' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}>เสร็จสิ้น</button>
                    <button onClick={() => setStatusFilter('all')} className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${statusFilter === 'all' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-400 hover:text-white'}`}>ทั้งหมด</button>
                  </div>
                  <div className="w-[1px] h-8 bg-gray-800 mx-1"></div>
                  <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลข JOB, เลขตัวถัง..." />
                </>
              }
              data={paginatedItems}
              onRowClick={handleEdit}
              columns={[
                {
                  header: <span className="whitespace-nowrap text-[11px]">เลขที่ JOB</span>,
                  key: 'job_no',
                  width: '10%',
                  render: (item) => <span className="text-[13px] font-bold text-orange-600 tracking-tight uppercase whitespace-nowrap">{item.job_no}</span>
                },
                {
                  header: <span className="whitespace-nowrap text-[11px]">วันที่</span>,
                  key: 'record_date',
                  width: '8%',
                  render: (item) => <span className="text-[13px] font-semibold text-gray-500 tabular-nums whitespace-nowrap">{item.record_date}</span>
                },
                {
                  header: <span className="whitespace-nowrap text-[11px]">เลขตัวถัง</span>,
                  key: 'chassis_no',
                  width: '15%',
                  render: (item) => <span className="text-[13px] font-bold text-gray-800 tracking-tight whitespace-nowrap">{item.chassis_no}</span>
                },
                {
                  header: <span className="whitespace-nowrap text-[11px]">รถ / ทะเบียน</span>,
                  width: '12%',
                  render: (item) => <span className="text-[13px] font-semibold text-gray-700 truncate max-w-[150px]" title={`${item.brand} ${item.model_desc}`}>{item.brand} {item.model_desc}</span>
                },
                {
                  header: <span className="whitespace-nowrap text-[11px]">ผู้รับผิดชอบ</span>,
                  width: '10%',
                  render: (item) => <span className="text-[13px] font-semibold text-gray-600 truncate">{item.mechanic_id || '-'}</span>
                },
                {
                  header: <span className="whitespace-nowrap text-[11px]">ยอดสุทธิ</span>,
                  align: 'right',
                  width: '10%',
                  render: (item) => <span className="text-[13px] font-bold text-gray-900 tabular-nums whitespace-nowrap">{(item.repair_items || []).reduce((ls: number, li: RepairLineFormData) => ls + ((li.quantity || 1) * li.unit_cost), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                },
                {
                  header: <span className="whitespace-nowrap text-[11px]">VAT</span>,
                  align: 'right',
                  width: '6%',
                  render: (item) => <span className="text-[13px] font-semibold text-gray-400 tabular-nums whitespace-nowrap">{(item.repair_items || []).reduce((ls: number, li: RepairLineFormData) => ls + ((li.quantity || 1) * li.unit_cost * (item.vat_rate / 100)), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                },
                {
                  header: <span className="whitespace-nowrap text-[11px]">ยอดรวม</span>,
                  align: 'right',
                  width: '10%',
                  render: (item) => <span className="text-[13px] font-bold text-orange-600 tabular-nums whitespace-nowrap">{(item.repair_items || []).reduce((s: number, i: RepairLineFormData) => s + ((i.quantity || 1) * i.unit_cost * (1 + (item.vat_rate / 100))), 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</span>
                },
                {
                  header: <span className="whitespace-nowrap text-[11px]">สถานะ</span>,
                  align: 'center',
                  width: '10%',
                  render: (item) => {
                    const base = "px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest border whitespace-nowrap";
                    switch (item.current_status) {
                      case 'pending': return <span className={`${base} bg-amber-50 text-amber-600 border-amber-200`}>เปิดงาน</span>;
                      case 'completed': return <span className={`${base} bg-emerald-50 text-emerald-600 border-emerald-200`}>เสร็จสิ้น</span>;
                      case 'cancelled': return <span className={`${base} bg-red-50 text-red-500 border-red-200`}>ยกเลิก</span>;
                      default: return null;
                    }
                  }
                },
                {
                  header: <span className="whitespace-nowrap text-[11px]">เครื่องมือ</span>,
                  align: 'right',
                  width: '9%',
                  render: (item) => (
                    <div className="flex justify-end gap-1.5">
                      <button onClick={(e) => { e.stopPropagation(); handleEdit(item); }} className="w-8 h-8 rounded-lg flex items-center justify-center bg-white border border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 transition-all shadow-sm"><FaPencil size={12} /></button>
                      {item.current_status !== 'cancelled' && (
                        <button onClick={(e) => { e.stopPropagation(); handleRequestCancel(item.id); }} className="w-8 h-8 rounded-lg flex items-center justify-center bg-white border border-gray-100 text-red-500 hover:border-red-500 hover:bg-red-50 transition-all shadow-sm"><FaTrash size={12} /></button>
                      )}
                    </div>
                  )
                }
              ]}
              pagination={{
                currentPage,
                totalItems,
                pageSize,
                onPageChange: setCurrentPage,
                onPageSizeChange: setPageSize
              }}
            />
          </div>
        );
    }
  };

  return (
    <div className="relative min-h-0">
      {renderContent()}
      <LookupModal open={modals.branch} title="เลือกสาขาที่บันทึก" lazy data={branches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={(b: StockBranch) => { setFormData({ ...formData, branch_id: b.branch_id }); setModalOpen('branch', false); }} onClose={() => setModalOpen('branch', false)} />
      <LookupModal open={modals.chassis} title="ค้นหาข้อมูลรถ" lazy data={mockVehicles} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'license_plate', label: 'เลขทะเบียน' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model_desc', label: 'รุ่นรถ' }]} onSelect={(v: any) => { setFormData({ ...formData, ...v }); setModalOpen('chassis', false); }} onClose={() => setModalOpen('chassis', false)} />
      <LookupModal open={modals.staff} title="เลือกพนักงาน" lazy data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={(s: any) => { setFormData({ ...formData, staff_id: s.employee_code }); setModalOpen('staff', false); }} onClose={() => setModalOpen('staff', false)} />
      <LookupModal open={modals.mechanic} title="เลือกช่างเทคนิค" lazy data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={(m: any) => { setFormData({ ...formData, mechanic_id: m.employee_code }); setModalOpen('mechanic', false); }} onClose={() => setModalOpen('mechanic', false)} />
      <ScrollToTop />
      <ActionSpeedDial
        actions={['export_excel', 'print_form']}
        onAction={(action: string) => {
          if (action === 'print_form') Alert.info('กำลังพิมพ์เอกสาร...', 'ระบบกำลังเตรียมไฟล์เพื่อดาวน์โหลด');
          if (action === 'export_excel') Alert.info('กำลังส่งออกข้อมูล...', 'ระบบกำลังเตรียมไฟล์ Excel');
        }}
      />
    </div>
  );
};

export default StockRepairPage;
