import { useState } from 'react';
import {
  FaPlus, FaTrash, FaPencil, FaMagnifyingGlass, FaListUl, FaCheck, FaXmark,
} from 'react-icons/fa6';
import { TbBuildingWarehouse } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { useStockWarehouse } from '../hooks/useStockWarehouse';
import { useStockBranch } from '../../branch/hooks/useStockBranch';
import type { WarehouseFormData } from '../types';

const emptyForm: WarehouseFormData = {
  warehouse_code: '', warehouse_name: '', branch_id: 0, location: '', is_active: true,
};

const StockWarehousePage = () => {
  const { items, loading, error, addItem, updateItem, deleteItem } = useStockWarehouse();
  const { items: branches, loading: branchesLoading } = useStockBranch();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<WarehouseFormData>({ ...emptyForm });
  const [submitting, setSubmitting] = useState(false);

  const filteredItems = items.filter(
    (item) =>
      item.warehouse_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.warehouse_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!formData.warehouse_code || !formData.warehouse_name) return;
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
    const result = await Swal.fire({
      title: 'ยืนยันการลบ',
      text: 'คุณต้องการลบข้อมูลคลังสินค้านี้หรือไม่?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ff6200',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'ใช่, ลบเลย',
      cancelButtonText: 'ยกเลิก',
    });
    if (!result.isConfirmed) return;
    await deleteItem(id);
  };

  const handleEdit = (item: typeof items[0]) => {
    setEditingId(item.id);
    setFormData({
      warehouse_code: item.warehouse_code, warehouse_name: item.warehouse_name,
      branch_id: item.branch_id, location: item.location, is_active: item.is_active,
    });
  };

  const resetForm = () => { setFormData({ ...emptyForm }); setEditingId(null); };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <TbBuildingWarehouse className="w-6 h-6 text-primary-500" />
        <div>
          <h2 className="text-xl font-bold text-gray-800">จัดการคลังสินค้า</h2>
          <nav className="flex text-xs text-gray-400 gap-2 mt-1">
            <span>จัดการสต๊อก</span><span>/</span>
            <span className="text-primary-500 font-semibold">จัดการคลังสินค้า</span>
          </nav>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="relative">
          <input type="text" placeholder="ค้นหาคลัง..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 bg-gray-100 border-transparent focus:bg-white focus:ring-2 focus:ring-primary-200 focus:border-primary-400 rounded-full text-sm w-72 transition-all outline-none border" />
          <FaMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
        </div>
        <button onClick={() => { resetForm(); document.getElementById('form-section')?.scrollIntoView({ behavior: 'smooth' }); }}
          className="bg-gradient-to-r from-primary-400 to-primary-500 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2">
          <FaPlus className="w-4 h-4" />เพิ่มคลังสินค้า
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <section id="form-section" className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 bg-gray-50/50">
          <h3 className="font-bold flex items-center gap-2">
            <FaPencil className="text-primary-500 w-4 h-4" />{editingId ? 'แก้ไขข้อมูลคลัง' : 'เพิ่มคลังใหม่'}
          </h3>
        </div>
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600">รหัสคลัง <span className="text-red-500">*</span></label>
              <input type="text" value={formData.warehouse_code} onChange={(e) => setFormData((p) => ({ ...p, warehouse_code: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all" placeholder="เช่น WH-001" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600">ชื่อคลัง <span className="text-red-500">*</span></label>
              <input type="text" value={formData.warehouse_name} onChange={(e) => setFormData((p) => ({ ...p, warehouse_name: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all" placeholder="ชื่อคลังสินค้า" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600">สาขา <span className="text-red-500">*</span></label>
              <select value={formData.branch_id} onChange={(e) => setFormData((p) => ({ ...p, branch_id: Number(e.target.value) }))}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all bg-white cursor-pointer">
                <option value={0}>-- เลือกสาขา --</option>
                {branchesLoading ? (
                  <option disabled>กำลังโหลด...</option>
                ) : (
                  branches.filter(b => b.is_active).map((b) => (
                    <option key={b.id} value={b.id}>{b.branch_name}</option>
                  ))
                )}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-600">ตำแหน่ง/ที่ตั้ง</label>
              <input type="text" value={formData.location} onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all" placeholder="ที่ตั้งคลัง" />
            </div>
            <div className="space-y-2 flex items-end gap-3 pb-1">
              <label className="text-sm font-semibold text-gray-600 flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={formData.is_active} onChange={(e) => setFormData((p) => ({ ...p, is_active: e.target.checked }))}
                  className="w-5 h-5 rounded border-gray-300 text-primary-500 focus:ring-primary-500 cursor-pointer" />
                เปิดใช้งาน
              </label>
            </div>
          </div>
          <div className="mt-8 flex items-center justify-end gap-3 border-t pt-6">
            <button onClick={resetForm} className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all">ยกเลิก</button>
            <button onClick={handleSubmit} disabled={submitting} className="bg-gradient-to-r from-primary-400 to-primary-500 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              {submitting ? 'กำลังบันทึก...' : editingId ? 'อัพเดทข้อมูล' : 'บันทึกข้อมูล'}
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50">
          <h3 className="font-bold flex items-center gap-2 text-gray-700"><FaListUl className="text-primary-500 w-4 h-4" />รายการคลังสินค้า</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4 font-bold">รหัส</th>
                <th className="px-6 py-4 font-bold">ชื่อคลัง</th>
                <th className="px-6 py-4 font-bold">สาขา</th>
                <th className="px-6 py-4 font-bold">ที่ตั้ง</th>
                <th className="px-6 py-4 font-bold text-center">สถานะ</th>
                <th className="px-6 py-4 font-bold text-right">เครื่องมือ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {loading ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400">กำลังโหลดข้อมูล...</td></tr>
              ) : filteredItems.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400">ไม่พบข้อมูล</td></tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-primary-50/30 transition-all group">
                    <td className="px-6 py-4 font-medium text-gray-900">{item.warehouse_code}</td>
                    <td className="px-6 py-4 text-gray-600 font-medium">{item.warehouse_name}</td>
                    <td className="px-6 py-4 text-gray-600">{item.branch_name || '-'}</td>
                    <td className="px-6 py-4 text-gray-500 text-xs">{item.location}</td>
                    <td className="px-6 py-4 text-center">
                      {item.is_active
                        ? <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs font-bold"><FaCheck className="w-3 h-3" />เปิดใช้งาน</span>
                        : <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-xs font-bold"><FaXmark className="w-3 h-3" />ปิดใช้งาน</span>
                      }
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                        <button onClick={() => handleEdit(item)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100"><FaPencil className="w-3 h-3" /></button>
                        <button onClick={() => handleDelete(item.id)} className="w-8 h-8 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"><FaTrash className="w-3 h-3" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default StockWarehousePage;
