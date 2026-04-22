import { useState } from 'react';
import {
  FaPlus, FaTrash, FaPencil, FaPrint,
  FaListUl, FaFloppyDisk, FaXmark,
} from 'react-icons/fa6';
import { TbTools, TbFileDescription } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { useStockRepair } from '../hooks/useStockRepair';
import type { StockRepairFormData, RepairLineFormData } from '../types';
import { InquiryButton, PageHeader, SearchBar, Pagination } from '../../components';
import { formatDate } from '../../utils/formatDate';
import { usePagination } from '../../hooks/usePagination';

const emptyForm: StockRepairFormData = {
  repair_code: '', chassis_no: '', engine_no: '', brand: '', model: '', color: '',
  employee_code: '', mechanic_code: '', repair_date: new Date().toISOString().split('T')[0] ?? '',
  status: 'pending', note: '',
};

const emptyLine: RepairLineFormData = { description: '', quantity: 1, unit_price: 0 };

const StockRepairPage = () => {
  const { items, addItem, updateItem, deleteItem } = useStockRepair();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'header' | 'lines'>('header');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedRepairId, setSelectedRepairId] = useState<number | null>(null);

  const [formData, setFormData] = useState<StockRepairFormData>({ ...emptyForm });
  const [repairLines, setRepairLines] = useState<RepairLineFormData[]>([]);
  const [lineForm, setLineForm] = useState<RepairLineFormData>({ ...emptyLine });
  const [editingLineIdx, setEditingLineIdx] = useState<number | null>(null);

  const filteredItems = items.filter(
    (item) =>
      item.repair_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.chassis_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const {
    currentPage, pageSize, paginatedItems, totalItems,
    setCurrentPage, setPageSize,
  } = usePagination(filteredItems);

  const totalCost = repairLines.reduce((s, l) => s + l.quantity * l.unit_price, 0);

  const handleNewRepair = () => {
    resetForm();
    setIsFormOpen(true);
    setActiveTab('header');
    setTimeout(() => document.getElementById('repair-form-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleSubmit = () => {
    if (!formData.repair_code || !formData.chassis_no) return;
    if (repairLines.length === 0) { setActiveTab('lines'); return; }

    if (editingId) {
      updateItem(editingId, formData, repairLines);
    } else {
      addItem(formData, repairLines);
    }
    resetForm();
    setIsFormOpen(false);
    Swal.fire({ title: 'บันทึกสำเร็จ', icon: 'success', confirmButtonColor: '#ff6200', timer: 1500, showConfirmButton: false });
  };

  const handleEdit = (item: typeof items[0]) => {
    setEditingId(item.id);
    setFormData({
      repair_code: item.repair_code, chassis_no: item.chassis_no, engine_no: item.engine_no,
      brand: item.brand, model: item.model, color: item.color,
      employee_code: item.employee_code, mechanic_code: item.mechanic_code,
      repair_date: item.repair_date, status: item.status, note: item.note ?? '',
    });
    setRepairLines(item.repair_items.map((l) => ({ description: l.description, quantity: l.quantity, unit_price: l.unit_price })));
    setIsFormOpen(true);
    setActiveTab('header');
    setTimeout(() => document.getElementById('repair-form-section')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: 'ยืนยันการลบ', text: 'คุณต้องการลบเอกสารซ่อม/แต่งนี้หรือไม่?',
      icon: 'warning', showCancelButton: true, confirmButtonColor: '#ff6200', cancelButtonColor: '#6b7280',
      confirmButtonText: 'ใช่, ลบเลย', cancelButtonText: 'ยกเลิก',
    });
    if (!result.isConfirmed) return;
    deleteItem(id);
  };

  const resetForm = () => {
    setFormData({ ...emptyForm });
    setRepairLines([]);
    setLineForm({ ...emptyLine });
    setEditingId(null);
    setEditingLineIdx(null);
  };

  // Repair line handlers
  const handleAddLine = () => {
    if (!lineForm.description) return;
    if (editingLineIdx !== null) {
      setRepairLines((prev) => prev.map((l, i) => i === editingLineIdx ? { ...lineForm } : l));
      setEditingLineIdx(null);
    } else {
      setRepairLines((prev) => [...prev, { ...lineForm }]);
    }
    setLineForm({ ...emptyLine });
  };

  const handleEditLine = (idx: number) => {
    const line: RepairLineFormData | undefined = repairLines[idx];
    if (line === undefined) return;
    setLineForm({ description: line.description, quantity: line.quantity, unit_price: line.unit_price });
    setEditingLineIdx(idx);
  };

  const handleDeleteLine = (idx: number) => {
    setRepairLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'completed': return <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold">เสร็จแล้ว</span>;
      case 'in_progress': return <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-xs font-bold">กำลังดำเนินการ</span>;
      case 'pending': return <span className="px-3 py-1 bg-accent-100 text-accent-600 rounded-full text-xs font-bold">รอดำเนินการ</span>;
      default: return null;
    }
  };

  const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2 });
  const inputClass = 'w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-accent-400 focus:ring-4 focus:ring-accent-500/10 outline-none transition-all';
  const labelClass = 'text-sm font-semibold text-gray-600';

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        icon={TbTools}
        title="บันทึกต้นทุนค่าซ่อมรถ"
        breadcrumbs={[
          { label: 'รับสินค้าเข้าสต็อก' },
          { label: 'บันทึกต้นทุนค่าซ่อมรถ' },
          { label: 'บันทึกต้นทุนค่าซ่อมรถ', active: true },
        ]}
      />

      {/* Search + Add */}
      <div className="flex items-center justify-between">
        <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหารหัสซ่อม, เลขตัวถัง, ยี่ห้อ..." />
        <div className="flex items-center gap-3">
          <InquiryButton
            title="สอบถามรายการต้นทุนค่าซ่อมรถ"
            columns={[
              { key: 'job_number', label: 'เลขที่Job' },
              { key: 'job_date', label: 'วันที่Job' },
              { key: 'branch_code', label: 'รหัสสาขา' },
              { key: 'chassis_no', label: 'หมายเลขตัวถัง' },
              { key: 'mechanic_code', label: 'รหัสช่าง' },
              { key: 'quantity', label: 'จำนวน' },
            ]}
            data={items}
            selectedRowId={selectedRepairId}
            selectOnRowClick
            onSelect={(row) => handleEdit(row)}
          />
          <button onClick={handleNewRepair}
            className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2">
            <FaPlus className="w-4 h-4" />เพิ่มรายการซ่อม
          </button>
        </div>
      </div>

      {/* ========== Form Section ========== */}
      {isFormOpen && (
        <section id="repair-form-section" className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Tab Header */}
          <div className="flex items-center border-b border-gray-100">
            <button onClick={() => setActiveTab('header')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'header' ? 'border-accent-400 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbTools className="w-4 h-4" />ข้อมูลการซ่อม
            </button>
            <button onClick={() => setActiveTab('lines')}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'lines' ? 'border-accent-400 text-accent-700 bg-accent-50/50' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <TbFileDescription className="w-4 h-4" />รายการซ่อม
              {repairLines.length > 0 && (
                <span className="bg-accent-400 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{repairLines.length}</span>
              )}
            </button>
            <div className="flex-1" />
            <div className="pr-4 text-xs text-gray-400">
              {editingId ? `แก้ไข: ${formData.repair_code}` : 'สร้างรายการซ่อมใหม่'}
            </div>
          </div>

          {/* Tab 1: Header */}
          {activeTab === 'header' && (
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className={labelClass}>รหัสซ่อม <span className="text-red-500">*</span></label>
                  <input type="text" value={formData.repair_code} onChange={(e) => setFormData((p) => ({ ...p, repair_code: e.target.value }))}
                    className={inputClass} placeholder="เช่น RPR-260400001" />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>วันที่ซ่อม</label>
                  <input type="date" value={formData.repair_date} onChange={(e) => setFormData((p) => ({ ...p, repair_date: e.target.value }))}
                    className={inputClass} />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>สถานะ</label>
                  <select value={formData.status} onChange={(e) => setFormData((p) => ({ ...p, status: e.target.value as StockRepairFormData['status'] }))}
                    className={`${inputClass} bg-white cursor-pointer`}>
                    <option value="pending">รอดำเนินการ</option>
                    <option value="in_progress">กำลังดำเนินการ</option>
                    <option value="completed">เสร็จแล้ว</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>เลขตัวถัง (รถเก่า) <span className="text-red-500">*</span></label>
                  <input type="text" value={formData.chassis_no} onChange={(e) => setFormData((p) => ({ ...p, chassis_no: e.target.value }))}
                    className={inputClass} placeholder="เลขตัวถัง" />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>เลขเครื่อง</label>
                  <input type="text" value={formData.engine_no} onChange={(e) => setFormData((p) => ({ ...p, engine_no: e.target.value }))}
                    className={inputClass} placeholder="เลขเครื่องยนต์" />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>ยี่ห้อ</label>
                  <input type="text" value={formData.brand} onChange={(e) => setFormData((p) => ({ ...p, brand: e.target.value }))}
                    className={inputClass} placeholder="ยี่ห้อรถ" />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>รุ่น</label>
                  <input type="text" value={formData.model} onChange={(e) => setFormData((p) => ({ ...p, model: e.target.value }))}
                    className={inputClass} placeholder="รุ่นรถ" />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>สี</label>
                  <input type="text" value={formData.color} onChange={(e) => setFormData((p) => ({ ...p, color: e.target.value }))}
                    className={inputClass} placeholder="สี" />
                </div>
                <div />
                <div className="space-y-2">
                  <label className={labelClass}>รหัสพนักงานที่ทำ</label>
                  <input type="text" value={formData.employee_code} onChange={(e) => setFormData((p) => ({ ...p, employee_code: e.target.value }))}
                    className={inputClass} placeholder="เช่น EMP001" />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>รหัสช่างซ่อม</label>
                  <input type="text" value={formData.mechanic_code} onChange={(e) => setFormData((p) => ({ ...p, mechanic_code: e.target.value }))}
                    className={inputClass} placeholder="เช่น MECH01" />
                </div>
                <div />
                <div className="space-y-2 lg:col-span-3">
                  <label className={labelClass}>หมายเหตุ</label>
                  <textarea rows={2} value={formData.note} onChange={(e) => setFormData((p) => ({ ...p, note: e.target.value }))}
                    className={`${inputClass} resize-none`} placeholder="ระบุรายละเอียดเพิ่มเติม..." />
                </div>
              </div>
              <div className="mt-8 flex items-center justify-end gap-3 border-t pt-6">
                <button onClick={() => { resetForm(); setIsFormOpen(false); }}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
                  <FaXmark className="w-3 h-3" />ยกเลิก
                </button>
                <button onClick={() => setActiveTab('lines')}
                  className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all">
                  ถัดไป → เพิ่มรายการซ่อม
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Repair Line Items */}
          {activeTab === 'lines' && (
            <div className="p-8 space-y-6">
              {/* Add line form */}
              <div className="bg-gray-50 rounded-xl p-4 space-y-4">
                <h4 className="text-sm font-bold text-gray-600">{editingLineIdx !== null ? 'แก้ไขรายการ' : 'เพิ่มรายการซ่อม'}</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-xs font-semibold text-gray-500">รายละเอียด <span className="text-red-500">*</span></label>
                    <input type="text" value={lineForm.description} onChange={(e) => setLineForm((p) => ({ ...p, description: e.target.value }))}
                      className={inputClass} placeholder="รายละเอียดการซ่อม" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">จำนวน</label>
                    <input type="number" value={lineForm.quantity || ''} onChange={(e) => setLineForm((p) => ({ ...p, quantity: Number(e.target.value) }))}
                      className={inputClass} placeholder="1" min={1} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500">ราคาต่อหน่วย</label>
                    <input type="number" value={lineForm.unit_price || ''} onChange={(e) => setLineForm((p) => ({ ...p, unit_price: Number(e.target.value) }))}
                      className={inputClass} placeholder="0.00" />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button onClick={handleAddLine}
                    className="bg-accent-400 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-accent-500 transition-all flex items-center gap-2">
                    <FaPlus className="w-3 h-3" />{editingLineIdx !== null ? 'อัพเดทรายการ' : 'เพิ่มรายการ'}
                  </button>
                </div>
              </div>

              {/* Line items table */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3 font-bold w-10">ลำดับ</th>
                      <th className="px-4 py-3 font-bold">รายละเอียด</th>
                      <th className="px-4 py-3 font-bold text-right">จำนวน</th>
                      <th className="px-4 py-3 font-bold text-right">ราคา/หน่วย</th>
                      <th className="px-4 py-3 font-bold text-right">รวม</th>
                      <th className="px-4 py-3 font-bold text-right w-20">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {repairLines.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-400">ยังไม่มีรายการ — กรุณาเพิ่มรายการซ่อม</td></tr>
                    ) : (
                      repairLines.map((l, idx) => (
                        <tr key={idx} className="hover:bg-accent-50/30">
                          <td className="px-4 py-3 text-gray-500">{idx + 1}</td>
                          <td className="px-4 py-3 text-gray-900">{l.description}</td>
                          <td className="px-4 py-3 text-right text-gray-600">{l.quantity}</td>
                          <td className="px-4 py-3 text-right text-gray-600">{fmt(l.unit_price)}</td>
                          <td className="px-4 py-3 text-right font-medium text-gray-900">{fmt(l.quantity * l.unit_price)}</td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex justify-end gap-1">
                              <button onClick={() => handleEditLine(idx)} className="w-7 h-7 rounded-lg bg-accent-50 text-accent-600 hover:bg-accent-100 flex items-center justify-center"><FaPencil className="w-2.5 h-2.5" /></button>
                              <button onClick={() => handleDeleteLine(idx)} className="w-7 h-7 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"><FaTrash className="w-2.5 h-2.5" /></button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Cost Summary */}
              {repairLines.length > 0 && (
                <div className="flex justify-end">
                  <div className="bg-accent-50 border border-accent-200 rounded-xl p-4 w-64">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                      <span>จำนวนรายการ</span><span className="font-bold">{repairLines.length}</span>
                    </div>
                    <div className="flex justify-between text-base font-bold text-gray-900 border-t border-accent-200 pt-2">
                      <span>ค่าซ่อมรวม</span><span className="text-accent-700">{fmt(totalCost)} ฿</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">* ราคานี้จะไปรวมกับราคาทุนตอนรับเข้า</p>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-between border-t pt-6">
                <button onClick={() => setActiveTab('header')}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">
                  ← กลับไปข้อมูลการซ่อม
                </button>
                <div className="flex gap-3">
                  <button onClick={() => { resetForm(); setIsFormOpen(false); }}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
                    <FaXmark className="w-3 h-3" />ยกเลิก
                  </button>
                  <button onClick={() => window.print()}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-all flex items-center gap-2">
                    <FaPrint className="w-3 h-3" />พิมพ์ Form
                  </button>
                  <button onClick={handleSubmit}
                    className="bg-gradient-to-r from-accent-400 to-accent-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2">
                    <FaFloppyDisk className="w-3 h-3" />{editingId ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ========== Data Table ========== */}
      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h3 className="font-bold flex items-center gap-2 text-gray-700">
            <FaListUl className="text-accent-500 w-4 h-4" />รายการบันทึกต้นทุนค่าซ่อมรถ
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">รหัสซ่อม</th>
                <th className="px-6 py-4 font-bold">เลขตัวถัง</th>
                <th className="px-6 py-4 font-bold">ยี่ห้อ/รุ่น</th>
                <th className="px-6 py-4 font-bold">พนักงาน</th>
                <th className="px-6 py-4 font-bold">ช่างซ่อม</th>
                <th className="px-6 py-4 font-bold text-center">รายการ</th>
                <th className="px-6 py-4 font-bold text-right">ค่าใช้จ่ายรวม</th>
                <th className="px-6 py-4 font-bold">วันที่</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-6 py-4 font-bold text-right">เครื่องมือ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredItems.length === 0 ? (
                <tr><td colSpan={10} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                paginatedItems.map((item) => (
                  <tr key={item.id} onClick={() => setSelectedRepairId(item.id)} className={`${selectedRepairId === item.id ? 'bg-accent-50/60' : 'hover:bg-accent-50/30'} transition-all group cursor-pointer`}>
                    <td className="px-6 py-4 font-medium text-gray-900">{item.repair_code}</td>
                    <td className="px-6 py-4 font-mono text-xs text-gray-600">{item.chassis_no}</td>
                    <td className="px-6 py-4 text-gray-600">{item.brand} {item.model}</td>
                    <td className="px-6 py-4 text-gray-600">{item.employee_code}</td>
                    <td className="px-6 py-4 text-gray-600">{item.mechanic_code}</td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full text-xs font-bold">{item.repair_items.length} รายการ</span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">{fmt(item.total_cost)}</td>
                    <td className="px-6 py-4 text-gray-600">{formatDate(item.repair_date)}</td>
                    <td className="px-6 py-4 text-center">{statusBadge(item.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button onClick={() => handleEdit(item)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-accent-50 text-accent-600 hover:bg-accent-100"><FaPencil className="w-3 h-3" /></button>
                        <button onClick={() => handleDelete(item.id)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"><FaTrash className="w-3 h-3" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </section>
    </div>
  );
};

export default StockRepairPage;
