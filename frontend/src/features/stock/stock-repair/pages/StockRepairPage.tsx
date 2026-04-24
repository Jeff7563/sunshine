import { useState } from 'react';
import { FaPlus, FaFloppyDisk } from 'react-icons/fa6';
import { TbTools } from 'react-icons/tb';
import { useStockRepair } from '../hooks/useStockRepair';
import { useStockBranch } from '../../stock-branch/hooks/useStockBranch';
import { LookupModal, InquiryButton, PageHeader, SearchBar } from '../../components';
import { usePagination } from '../../hooks/usePagination';
import type { StockRepairFormData, RepairLineFormData } from '../types';
import Swal from 'sweetalert2';
import RepairInfoForm from '../components/RepairInfoForm';
import RepairPartsTable from '../components/RepairPartsTable';
import RepairMainTable from '../components/RepairMainTable';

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
  const [activeTab, setActiveTab] = useState<'info' | 'parts'>('info');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [chassisModalOpen, setChassisModalOpen] = useState(false);
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [mechanicModalOpen, setMechanicModalOpen] = useState(false);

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

  const filteredItems = items.filter(i =>
    (i.job_no || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (i.chassis_no || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const { currentPage, pageSize, paginatedItems, totalItems, setCurrentPage, setPageSize } = usePagination(filteredItems);

  const handleNewRepair = () => {
    setFormData({ ...emptyForm, job_no: `JOB-${new Date().getTime().toString().slice(-6)}` });
    setRepairLines([]);
    setEditingId(null);
    setIsFormOpen(true);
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
    setIsFormOpen(true);
    setActiveTab('info');
  };

  const handleSubmit = () => {
    if (!formData.job_no || !formData.chassis_no) return;
    if (editingId) updateItem(editingId, formData, repairLines);
    else addItem(formData, repairLines);
    setIsFormOpen(false);
    Swal.fire({ title: 'สำเร็จ', text: 'บันทึกข้อมูลเรียบร้อย', icon: 'success', timer: 1500, showConfirmButton: false });
  };

  const labelClass = "text-[11px] font-bold text-gray-400 uppercase tracking-wider";

  return (
    <div className="space-y-6">
      <PageHeader icon={TbTools} title="บันทึกต้นทุนค่าซ่อมรถ (Repair Costing)"
        breadcrumbs={[{ label: 'รับสินค้าเข้าสต็อก' }, { label: 'บันทึกต้นทุน' }, { label: 'Repair Costing', active: true }]} />

      <div className="flex justify-between items-center gap-3">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาเลข JOB, เลขตัวถัง..." />
        <div className="flex gap-3">
          <InquiryButton
            title="สอบถามรายการซ่อมแต่ละคัน"
            columns={[
              { key: 'job_no', label: 'เลขที่ JOB', width: '120px' },
              { key: 'record_date', label: 'วันที่ JOB' },
              { key: 'branch_id', label: 'รหัสสาขา' },
              { key: 'chassis_no', label: 'หมายเลขตัวถัง', width: '180px' },
              { key: 'brand', label: 'ยี่ห้อ' },
              { key: 'model', label: 'รุ่นรถ' },
              { key: 'mechanic_id', label: 'ช่างซ่อม' }
            ]}
            data={items}
            onSelect={handleEdit}
          />
          <button onClick={handleNewRepair} className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md flex items-center gap-2">
            <FaPlus />บันทึกงานซ่อมใหม่
          </button>
        </div>
      </div>

      {isFormOpen && (
        <section id="repair-form-section" className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center border-b border-gray-100">
            <button onClick={() => setActiveTab('info')} className={`px-6 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === 'info' ? 'border-accent-400 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-500'}`}>ข้อมูลการซ่อม</button>
            <button onClick={() => setActiveTab('parts')} className={`px-6 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === 'parts' ? 'border-accent-400 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-500'}`}>รายการอะไหล่ {repairLines.length > 0 && `(${repairLines.length})`}</button>
          </div>

          <div className="p-6 bg-gray-50/60 space-y-6">
            {activeTab === 'info' ? (
              <>
                <RepairInfoForm
                  formData={formData} setFormData={setFormData}
                  branches={branches} setBranchModalOpen={setBranchModalOpen}
                  setStaffModalOpen={setStaffModalOpen} setMechanicModalOpen={setMechanicModalOpen}
                  setChassisModalOpen={setChassisModalOpen} labelClass={labelClass}
                />
                <div className="flex justify-end gap-3 pt-4">
                  <button onClick={() => setIsFormOpen(false)} className="px-6 py-2 text-gray-500 font-bold">ยกเลิก</button>
                  <button onClick={() => setActiveTab('parts')} className="bg-accent-500 text-white px-10 py-2.5 rounded-xl font-bold shadow-md hover:shadow-lg transition-all">ระบุต้นทุนอะไหล่ →</button>
                </div>
              </>
            ) : (
              <>
                <RepairPartsTable
                  repairLines={repairLines} setRepairLines={setRepairLines}
                  vatRate={formData.vat_rate}
                />
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-t border-gray-200 pt-6 mt-4">
                  <button onClick={() => setActiveTab('info')} className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
                    ← ย้อนกลับไปข้อมูลการซ่อม
                  </button>
                  <div className="flex gap-3 w-full sm:w-auto mt-4 sm:mt-0">
                    <button onClick={() => setIsFormOpen(false)} className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
                      ยกเลิก
                    </button>
                    <button onClick={handleSubmit} className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2">
                      <FaFloppyDisk className="w-4 h-4" /> บันทึกข้อมูล
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      )}

      <RepairMainTable
        paginatedItems={paginatedItems} onEdit={handleEdit} onDelete={deleteItem} onCancelRequest={requestCancel}
        currentPage={currentPage} totalItems={totalItems} pageSize={pageSize}
        onPageChange={setCurrentPage} onPageSizeChange={setPageSize}
      />

      <LookupModal open={branchModalOpen} title="เลือกสาขาที่บันทึก" lazy data={branches} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setFormData({ ...formData, branch_id: b.id }); setBranchModalOpen(false); }} onClose={() => setBranchModalOpen(false)} />
      <LookupModal open={chassisModalOpen} title="ค้นหาข้อมูลรถ" lazy data={mockVehicles}
        columns={[
          { key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' },
          { key: 'license_plate', label: 'เลขทะเบียน' },
          { key: 'brand', label: 'ยี่ห้อ' },
          { key: 'model', label: 'รุ่นรถ' },
          { key: 'color', label: 'สีรถ' }
        ]}
        onSelect={v => { setFormData({ ...formData, ...v }); setChassisModalOpen(false); }} onClose={() => setChassisModalOpen(false)}
      />
      <LookupModal open={staffModalOpen} title="เลือกพนักงาน" lazy data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={s => { setFormData({ ...formData, staff_id: s.emp_code }); setStaffModalOpen(false); }} onClose={() => setStaffModalOpen(false)} />
      <LookupModal open={mechanicModalOpen} title="เลือกช่างเทคนิค" lazy data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={m => { setFormData({ ...formData, mechanic_id: m.emp_code }); setMechanicModalOpen(false); }} onClose={() => setMechanicModalOpen(false)} />
    </div>
  );
};

export default StockRepairPage;
