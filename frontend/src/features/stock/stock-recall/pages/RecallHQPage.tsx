import { useState } from 'react';
import { TbTruckReturn } from 'react-icons/tb';
import { FaPlus, FaXmark, FaFloppyDisk } from 'react-icons/fa6';
import Swal from 'sweetalert2';
import { PageHeader } from '../../components';
import type { StockStatus } from '../../types';
import type { RecallVehicle, RecallFormData } from '../types';

const mockVehicles: RecallVehicle[] = [
  { id: 1, chassis_no: 'MLHKF1107R5100001', engine_no: 'KF11E-1100001', license_plate: 'กข 1234', brand_name: 'HONDA', model_name: 'Wave 110i', color_name: 'แดง-ดำ', warehouse_id: 'W01', warehouse_name: 'คลังกลาง', transfer_no: '', aging_days: 45, stock_status: 'พร้อมขาย', status: 'มี', status_date: '2026-03-01' },
  { id: 2, chassis_no: 'MLHKF1107R5100002', engine_no: 'KF11E-1100002', license_plate: '', brand_name: 'HONDA', model_name: 'Click 150i', color_name: 'ขาว', warehouse_id: 'W02', warehouse_name: 'คลังโชว์รูม', transfer_no: '', aging_days: 120, stock_status: 'รับเทิร์น', status: 'มี', status_date: '2025-12-15' },
  { id: 3, chassis_no: 'MLHKF1107R5100003', engine_no: 'KF11E-1100003', license_plate: 'คง 5678', brand_name: 'HONDA', model_name: 'PCX 160', color_name: 'น้ำเงิน', warehouse_id: 'W01', warehouse_name: 'คลังกลาง', transfer_no: '', aging_days: 200, stock_status: 'ประมูล', status: 'มี', status_date: '2025-09-01' },
];

const today = new Date().toISOString().split('T')[0] ?? '';

const RecallHQPage = () => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [vehicles, setVehicles] = useState<RecallVehicle[]>([]);
  const [form, setForm] = useState<RecallFormData>({
    recall_no: '',
    recall_date: today,
    from_branch_id: '',
    created_by: '',
    remark: '',
  });

  const handleNew = () => {
    setIsFormOpen(true);
    setVehicles([...mockVehicles]);
    setForm({ recall_no: '', recall_date: today, from_branch_id: '', created_by: '', remark: '' });
  };

  const handleRemoveVehicle = (id: number) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
  };

  const handleSave = () => {
    if (!form.recall_no) {
      void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเลขที่เรียกกลับ', confirmButtonColor: '#6366f1' });
      return;
    }
    void Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', text: `บันทึกใบเรียกเก็บ ${form.recall_no} เรียบร้อย`, confirmButtonColor: '#6366f1' });
    setIsFormOpen(false);
  };

  const handleForceClose = async () => {
    const result = await Swal.fire({
      title: 'ปิดใบเรียกเก็บ',
      text: 'กรุณาระบุเหตุผลที่ต้องการปิดใบเรียกเก็บนี้',
      input: 'textarea',
      inputPlaceholder: 'เหตุผลที่ปิดใบเรียกเก็บ...',
      inputAttributes: { 'aria-label': 'เหตุผลที่ปิด' },
      showCancelButton: true,
      confirmButtonText: 'ยืนยันปิดใบเรียกเก็บ',
      cancelButtonText: 'ยกเลิก',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      inputValidator: (value) => {
        if (!value || !value.trim()) return 'กรุณาระบุเหตุผล';
        return null;
      },
    });
    if (result.isConfirmed) {
      console.log('Force close recall:', form.recall_no, 'Reason:', result.value);
      void Swal.fire({ icon: 'success', title: 'ปิดใบเรียกเก็บสำเร็จ', confirmButtonColor: '#6366f1' });
      setIsFormOpen(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-gray-200 px-4 py-2.5 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all outline-none';

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-600">{days} วัน</span>;
    if (days > 90) return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-600">{days} วัน</span>;
    return <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-600">{days} วัน</span>;
  };

  const statusBadge = (status: StockStatus) => {
    const colors: Record<string, string> = {
      'พร้อมขาย': 'bg-green-100 text-green-700',
      'รับเทิร์น': 'bg-orange-100 text-orange-700',
      'ประมูล': 'bg-purple-100 text-purple-700',
      'รับซื้อ': 'bg-blue-100 text-blue-700',
      'รถคืน': 'bg-red-100 text-red-700',
    };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${colors[status] ?? 'bg-gray-100 text-gray-700'}`}>{status}</span>;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={TbTruckReturn}
        title="เรียกเก็บรถเข้า สนญ."
        breadcrumbs={[{ label: 'รับสินค้าเข้าสต็อก' }, { label: 'เรียกรถ / คืนรถ' }, { label: 'เรียกเก็บรถเข้า สนญ.', active: true }]}
      />

      <div className="flex justify-end">
        <button onClick={handleNew} className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center gap-2">
          <FaPlus className="w-4 h-4" />สร้างใบเรียกเก็บ
        </button>
      </div>

      {isFormOpen && (
        <section className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600"><TbTruckReturn size={20} /></div>
              <h3 className="text-lg font-black text-gray-800">ใบเรียกเก็บรถ</h3>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={handleForceClose} className="px-4 py-2 rounded-xl text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-all">
                ปิดใบเรียกเก็บ
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 ml-1">เลขที่เรียกกลับ <span className="text-red-500">*</span></label>
                <input value={form.recall_no} onChange={(e) => setForm((p) => ({ ...p, recall_no: e.target.value }))} className={inputClass} placeholder="เช่น RCL-260400001" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 ml-1">วันที่เรียกเก็บ</label>
                <input type="date" value={form.recall_date} onChange={(e) => setForm((p) => ({ ...p, recall_date: e.target.value }))} className={inputClass} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 ml-1">สาขาที่รถอยู่</label>
                <input value={form.from_branch_id} onChange={(e) => setForm((p) => ({ ...p, from_branch_id: e.target.value }))} className={inputClass} placeholder="เลือกสาขา..." />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 ml-1">ผู้ทำรายการ</label>
                <input value={form.created_by} onChange={(e) => setForm((p) => ({ ...p, created_by: e.target.value }))} className={inputClass} placeholder="ชื่อผู้ทำรายการ" />
              </div>
              <div className="space-y-1 lg:col-span-2">
                <label className="text-xs font-semibold text-gray-500 ml-1">หมายเหตุ</label>
                <input value={form.remark} onChange={(e) => setForm((p) => ({ ...p, remark: e.target.value }))} className={inputClass} placeholder="หมายเหตุ / รายละเอียดการเรียกเก็บ" />
              </div>
            </div>

            {/* Vehicle Table */}
            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-bold">#</th>
                    <th className="px-4 py-3 font-bold">เลขตัวถัง</th>
                    <th className="px-4 py-3 font-bold">เลขเครื่อง</th>
                    <th className="px-4 py-3 font-bold">ทะเบียน</th>
                    <th className="px-4 py-3 font-bold">ยี่ห้อ</th>
                    <th className="px-4 py-3 font-bold">รุ่น</th>
                    <th className="px-4 py-3 font-bold">สี</th>
                    <th className="px-4 py-3 font-bold">คลัง</th>
                    <th className="px-4 py-3 font-bold text-center">อายุรถ</th>
                    <th className="px-4 py-3 font-bold text-center">สถานะ</th>
                    <th className="px-4 py-3 font-bold text-right">ลบ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {vehicles.length === 0 ? (
                    <tr><td colSpan={11} className="px-4 py-8 text-center text-gray-400">ยังไม่มีรายการรถ</td></tr>
                  ) : (
                    vehicles.map((v, idx) => (
                      <tr key={v.id} className="hover:bg-gray-50 transition-colors group">
                        <td className="px-4 py-3 text-gray-400 text-xs">{idx + 1}</td>
                        <td className="px-4 py-3 font-mono text-xs font-medium text-gray-900">{v.chassis_no}</td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-600">{v.engine_no}</td>
                        <td className="px-4 py-3 text-gray-600">{v.license_plate || '-'}</td>
                        <td className="px-4 py-3 text-gray-600">{v.brand_name}</td>
                        <td className="px-4 py-3 text-gray-600">{v.model_name}</td>
                        <td className="px-4 py-3 text-gray-600">{v.color_name}</td>
                        <td className="px-4 py-3 text-gray-600">{v.warehouse_name}</td>
                        <td className="px-4 py-3 text-center">{agingBadge(v.aging_days)}</td>
                        <td className="px-4 py-3 text-center">{statusBadge(v.stock_status)}</td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => handleRemoveVehicle(v.id)} className="w-7 h-7 rounded-lg flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100 opacity-0 group-hover:opacity-100 transition-all">
                            <FaXmark className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => setIsFormOpen(false)} className="px-6 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition-all flex items-center gap-2">
                <FaXmark className="w-3 h-3" />ยกเลิก
              </button>
              <button onClick={handleSave} className="bg-gradient-to-r from-indigo-500 to-indigo-600 text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-all flex items-center gap-2">
                <FaFloppyDisk className="w-3 h-3" />บันทึกใบเรียกเก็บ
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default RecallHQPage;
