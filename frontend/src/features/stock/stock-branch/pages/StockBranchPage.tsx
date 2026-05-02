import { useState } from 'react';
import {
  FaPlus, FaTrash, FaPencil, FaListUl, FaCheck, FaXmark,
} from 'react-icons/fa6';
import { TbBuildingStore } from 'react-icons/tb';
import { Alert } from '@/utils/sweetalert';
import { useStockBranch } from '../hooks/useStockBranch';
import { PageHeader, SearchBar, Pagination } from '../../components';
import type { BranchFormData } from '../types';

const emptyForm: BranchFormData = {
  branch_code: '', branch_name: '', address: '', is_active: true,
};

const StockBranchPage = () => {
  const { items, loading, error, addItem, updateItem, deleteItem } = useStockBranch();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<BranchFormData>({ ...emptyForm });
  const [submitting, setSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const filteredItems = items.filter(
    (item) =>
      item.branch_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.branch_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!formData.branch_code || !formData.branch_name) return;
    setSubmitting(true);
    try {
      const success = editingId
        ? await updateItem(editingId, formData)
        : await addItem(formData);
      if (success) resetForm();
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    const result = await Alert.confirm('ยืนยันการลบ', 'คุณต้องการลบข้อมูลสาขานี้หรือไม่?', 'warning');
    if (!result.isConfirmed) return;
    await deleteItem(id);
  };

  const handleEdit = (item: typeof items[0]) => {
    setEditingId(item.id);
    setFormData({
      branch_code: item.branch_code, branch_name: item.branch_name,
      address: item.address, is_active: item.is_active,
    });
  };

  const resetForm = () => { setFormData({ ...emptyForm }); setEditingId(null); };

  return (
    <div className="space-y-6 p-8">
      {/* 🧾 Dashboard Header Container - McLaren Style */}
      <section className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-orange-50 rounded-xl border border-orange-100 text-orange-500 shadow-sm">
                <TbBuildingStore size={32} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">จัดการข้อมูลสาขา</h1>
                <p className="mt-0.5 text-sm font-medium text-gray-400">Inventory Management / Branch Master Data</p>
              </div>
            </div>
            <p className="text-gray-500 text-sm font-medium max-w-xl leading-relaxed">
              จัดการข้อมูลรายชื่อสาขา ที่อยู่ และสถานะการเปิดใช้งาน เพื่อรองรับระบบการโอนย้ายและการรับรถเข้าสต็อก
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="ค้นหาสาขา..." width="w-72" />
            <button onClick={() => { resetForm(); document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' }); }}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all  shadow-lg shadow-orange-200/50"
            >
              <FaPlus size={14} /> เพิ่มสาขาใหม่
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <section id="form-section" className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gray-950 px-8 py-5 flex items-center justify-between border-b-2 border-orange-500">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
              <FaPencil className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">{editingId ? 'แก้ไขข้อมูลสาขา' : 'เพิ่มสาขาใหม่'}</h3>
              <p className="text-[11px] font-medium text-gray-400 mt-0.5 uppercase tracking-widest">Branch Details & Information</p>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 mb-1.5 block">รหัสสาขา <span className="text-orange-500">*</span></label>
              <input type="text" value={formData.branch_code} onChange={(e) => setFormData((p) => ({ ...p, branch_code: e.target.value }))}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all font-medium" placeholder="เช่น BR-001" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 mb-1.5 block">ชื่อสาขา <span className="text-orange-500">*</span></label>
              <input type="text" value={formData.branch_name} onChange={(e) => setFormData((p) => ({ ...p, branch_name: e.target.value }))}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all font-medium" placeholder="ชื่อสาขา" />
            </div>
            <div className="space-y-2 flex items-end gap-3 pb-2">
              <label className="text-sm font-bold text-gray-700 flex items-center gap-2 cursor-pointer group">
                <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData((p) => ({ ...p, is_active: e.target.checked }))}
                  className="w-5 h-5 rounded-lg border-gray-300 text-orange-500 focus:ring-orange-500 cursor-pointer transition-all " />
                เปิดใช้งาน
              </label>
            </div>
            <div className="space-y-2 lg:col-span-3">
              <label className="text-sm font-bold text-gray-700 mb-1.5 block">ที่อยู่</label>
              <textarea rows={2} value={formData.address} onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-orange-500/10 focus:border-orange-500 transition-all font-medium resize-none" placeholder="ที่อยู่สาขา" />
            </div>
          </div>
          <div className="mt-8 flex items-center justify-end gap-3 border-t border-gray-100 pt-8">
            <button onClick={resetForm} className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">ยกเลิก</button>
            <button onClick={handleSubmit} disabled={submitting} className="px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 transition-all  shadow-lg shadow-orange-200/50 disabled:opacity-50">
              {submitting ? 'กำลังบันทึก...' : editingId ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gray-950 px-8 py-5 flex items-center justify-between border-b-2 border-orange-500">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-gray-900 border border-gray-800 rounded-xl text-orange-500 shadow-inner">
              <FaListUl className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">รายการสาขา (Branch List)</h3>
              <p className="text-[11px] font-medium text-gray-400 mt-0.5 uppercase tracking-widest">Active & Inactive branch master data</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-0">
            <thead>
              <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] border-b border-gray-100">
                <th className="px-6 py-4">รหัสสาขา</th>
                <th className="px-6 py-4">ชื่อสาขา</th>
                <th className="px-6 py-4">ที่อยู่</th>
                <th className="px-6 py-4 text-center">สถานะ</th>
                <th className="px-6 py-4 text-right">เครื่องมือ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">กำลังโหลดข้อมูล...</td></tr>
              ) : filteredItems.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                paginatedItems.map((item) => (
                  <tr key={item.id} className="hover:bg-orange-50/30 transition-all group border-b border-gray-50 last:border-0 cursor-pointer" onClick={() => handleEdit(item)}>
                    <td className="px-6 py-6 font-bold text-orange-600 font-mono tracking-tight text-[15px]">{item.branch_code}</td>
                    <td className="px-6 py-6 font-bold text-gray-800 text-[14px]">{item.branch_name}</td>
                    <td className="px-6 py-6 text-gray-500 font-bold text-xs max-w-xs truncate">{item.address}</td>
                    <td className="px-6 py-6 text-center">
                      {item.is_active
                        ? <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold border border-emerald-200 shadow-sm">✓ เปิดใช้งาน</span>
                        : <span className="px-3 py-1 bg-gray-50 text-gray-400 rounded-lg text-xs font-bold border border-gray-200 shadow-sm">✕ ปิดใช้งาน</span>
                      }
                    </td>
                    <td className="px-6 py-6 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button onClick={(e) => { e.stopPropagation(); handleEdit(item); }} className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-gray-100 text-blue-600 hover:border-blue-200 hover:bg-blue-50 shadow-sm transition-all"><FaPencil className="w-3.5 h-3.5" /></button>
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} className="w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-gray-100 text-red-500 hover:border-red-200 hover:bg-red-50 shadow-sm transition-all"><FaTrash className="w-3.5 h-3.5" /></button>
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
          totalItems={filteredItems.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
        />
      </section>
    </div>
  );
};

export default StockBranchPage;
