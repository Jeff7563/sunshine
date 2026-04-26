import { useState } from 'react';
import { FaFloppyDisk, FaArrowLeft, FaXmark } from 'react-icons/fa6';
import { TbTruckReturn, TbUserCircle, TbCalendarSearch, TbCircleCheckFilled, TbCircle, TbSearch, TbReportAnalytics } from 'react-icons/tb';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { PageHeader, LookupModal, VoidModal } from '../../components';
import type { StockStatus } from '../../types';
import type { RecallVehicle, RecallFormData } from '../../stock-transfer/types';

const today = new Date().toISOString().split('T')[0] ?? '';

const mockVehicles: RecallVehicle[] = [
  { id: 1, chassis_no: 'MLHKF1107R5100001', engine_no: 'KF11E-1100001', license_plate: 'กข 1234', brand_name: 'HONDA', model_name: 'Wave 110i', color_name: 'แดง-ดำ', warehouse_id: 'W01', warehouse_name: 'คลังกลาง', transfer_no: '', aging_days: 45, stock_status: 'พร้อมขาย', status: 'มี', status_date: '2026-03-01' },
  { id: 2, chassis_no: 'MLHKF1107R5100002', engine_no: 'KF11E-1100002', license_plate: '', brand_name: 'HONDA', model_name: 'Click 150i', color_name: 'ขาว', warehouse_id: 'W02', warehouse_name: 'คลังโชว์รูม', transfer_no: '', aging_days: 120, stock_status: 'รับเทิร์น', status: 'มี', status_date: '2025-12-15' },
  { id: 3, chassis_no: 'MLHKF1107R5100003', engine_no: 'KF11E-1100003', license_plate: 'คง 5678', brand_name: 'HONDA', model_name: 'PCX 160', color_name: 'น้ำเงิน', warehouse_id: 'W01', warehouse_name: 'คลังกลาง', transfer_no: '', aging_days: 200, stock_status: 'ประมูล', status: 'มี', status_date: '2025-09-01' },
];

const RecallHQPage = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [vehicles, setVehicles] = useState<RecallVehicle[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [form, setForm] = useState<RecallFormData>({ recall_no: '', recall_date: today, from_branch_id: '', created_by: '', remark: '' });
  const [modals, setModals] = useState({ branch: false, staff: false, void: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const handleNew = () => {
    setForm({ recall_no: `RCL-${today.replace(/-/g, '').slice(2)}-001`, recall_date: today, from_branch_id: '', created_by: '', remark: '' });
    setVehicles([...mockVehicles]);
    setSelectedIds(new Set());
    setViewMode('form');
  };

  const handleRemoveSelected = () => { setVehicles(prev => prev.filter(v => !selectedIds.has(v.id))); setSelectedIds(new Set()); };
  const toggleSelect = (id: number) => setSelectedIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const handleSave = () => {
    if (!form.recall_no) { void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเลขที่เรียกกลับ', confirmButtonColor: '#10b981' }); return; }
    void Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', confirmButtonColor: '#10b981' });
    setViewMode('dashboard');
  };

  const handleVoid = (remark: string) => {
    console.log('Void recall:', form.recall_no, 'Reason:', remark);
    void Swal.fire({ icon: 'success', title: 'ยกเลิกสำเร็จ', confirmButtonColor: '#10b981' });
    setModal('void', false);
    setViewMode('dashboard');
  };

  const sideLabel = "w-36 text-right text-[13px] font-bold text-gray-600 tracking-tight shrink-0";
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-black text-gray-900 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all shadow-sm";
  const lookupBtn = "px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-all active:scale-95 shadow-sm";

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-100 text-red-600">{days} วัน</span>;
    if (days > 90) return <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-600">{days} วัน</span>;
    return <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-green-100 text-green-600">{days} วัน</span>;
  };

  const statusBadge = (status: StockStatus) => {
    const colors: Record<string, string> = { 'พร้อมขาย': 'bg-green-100 text-green-700', 'รับเทิร์น': 'bg-orange-100 text-orange-700', 'ประมูล': 'bg-purple-100 text-purple-700' };
    return <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${colors[status] ?? 'bg-gray-100 text-gray-700'}`}>{status}</span>;
  };

  if (viewMode === 'form') {
    return (
      <div className="animate-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col h-full bg-white">
          <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
            <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
              <button onClick={() => setViewMode('dashboard')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
              <PageHeader icon={TbTruckReturn} title="เรียกเก็บรถเข้า สนญ." breadcrumbs={[{ label: 'Recall' }, { label: 'HQ', active: true }]} />
            </div>
            <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
              <div className="flex items-center gap-3"><div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm"><TbUserCircle size={18} /></div><div className="flex flex-col"><span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">ผู้ทำรายการ</span><span className="text-[12px] font-black text-gray-700">{form.created_by || '-'}</span></div></div>
              <div className="w-px h-6 bg-gray-200" />
              <div className="flex items-center gap-3"><div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm"><TbCalendarSearch size={18} /></div><div className="flex flex-col"><span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">วันที่เรียกเก็บ</span><span className="text-[12px] font-black text-gray-700">{form.recall_date}</span></div></div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setModal('void', true)} className="px-5 py-2.5 border border-red-200 rounded-xl bg-red-50 text-[13px] font-black text-red-500 hover:bg-red-500 hover:text-white transition-all active:scale-95">ปิดใบเรียกเก็บ</button>
              <button onClick={handleSave} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"><FaFloppyDisk className="w-4 h-4" /> บันทึก</button>
              <button onClick={() => setViewMode('dashboard')} className="px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-black text-rose-500 transition-all active:scale-95">ออก</button>
            </div>
          </div>
          <div className="flex-1 min-h-0 bg-transparent p-8 space-y-8">
            <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-xl shadow-gray-200/30">
              <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-6"><div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100"><TbTruckReturn size={28} /></div><div><h4 className="text-xl font-bold text-gray-800">ใบเรียกเก็บรถเข้าสำนักงานใหญ่</h4><p className="text-xs text-gray-400 mt-1">กรอกข้อมูลแล้วเลือกรถจากตารางด้านล่าง</p></div></div>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-6">
                <div className="space-y-6">
                  <div className="flex items-center gap-4"><label className={sideLabel}>เลขที่เรียกกลับ <span className="text-red-500">*</span></label><input value={form.recall_no} onChange={e => setForm(p => ({ ...p, recall_no: e.target.value }))} className={classicInput} /></div>
                  <div className="flex items-center gap-4"><label className={sideLabel}>วันที่เรียกเก็บ</label><input type="date" value={form.recall_date} onChange={e => setForm(p => ({ ...p, recall_date: e.target.value }))} className={classicInput} /></div>
                </div>
                <div className="space-y-6">
                  <div className="flex items-center gap-4"><label className={sideLabel}>สาขาที่รถอยู่</label><div className="flex-1 flex gap-1.5"><input readOnly value={form.from_branch_id} placeholder="เลือกสาขา..." className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('branch', true)} /><button onClick={() => setModal('branch', true)} className={lookupBtn}>🔍</button></div></div>
                  <div className="flex items-center gap-4"><label className={sideLabel}>ผู้ทำรายการ</label><div className="flex-1 flex gap-1.5"><input readOnly value={form.created_by} placeholder="เลือกพนักงาน..." className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('staff', true)} /><button onClick={() => setModal('staff', true)} className={lookupBtn}>🔍</button></div></div>
                </div>
                <div className="xl:col-span-2"><div className="flex items-start gap-4"><label className={`${sideLabel} pt-2.5`}>หมายเหตุ</label><textarea value={form.remark} onChange={e => setForm(p => ({ ...p, remark: e.target.value }))} rows={2} className={`${classicInput} resize-none`} placeholder="หมายเหตุ" /></div></div>
              </div>
            </div>
            <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
              <div className="bg-[#0D7A74] px-8 py-4 flex items-center justify-between">
                <h3 className="text-white font-black text-[13px] tracking-[0.1em] uppercase">รายการรถในสต็อก</h3>
                {selectedIds.size > 0 && <button onClick={handleRemoveSelected} className="px-4 py-1.5 bg-white/20 text-white rounded-lg text-[11px] font-black hover:bg-white/30 transition-all flex items-center gap-2"><FaXmark size={10} /> ลบที่เลือก ({selectedIds.size})</button>}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead><tr className="bg-gray-50/80 text-[11px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-100"><th className="px-6 py-5 w-14 text-center">เลือก</th><th className="px-4 py-5">เลขตัวถัง</th><th className="px-4 py-5">เลขเครื่อง</th><th className="px-4 py-5">ทะเบียน</th><th className="px-4 py-5">ยี่ห้อ</th><th className="px-4 py-5">รุ่น</th><th className="px-4 py-5">สี</th><th className="px-4 py-5">คลัง</th><th className="px-4 py-5 text-center">อายุ</th><th className="px-4 py-5 text-center">สถานะ</th></tr></thead>
                  <tbody className="divide-y divide-gray-50">
                    {vehicles.map((v) => {
                      const isSelected = selectedIds.has(v.id);
                      return (
                        <tr key={v.id} className={`transition-all cursor-pointer ${isSelected ? 'bg-emerald-50/40' : 'hover:bg-slate-50/50'}`} onClick={() => toggleSelect(v.id)}>
                          <td className="px-6 py-4 text-center"><button type="button" className={`transition-all ${isSelected ? 'text-emerald-500' : 'text-gray-200 hover:text-gray-400'}`}>{isSelected ? <TbCircleCheckFilled size={22} /> : <TbCircle size={22} />}</button></td>
                          <td className="px-4 py-4 font-mono text-xs font-black text-gray-900">{v.chassis_no}</td>
                          <td className="px-4 py-4 font-mono text-xs text-gray-600">{v.engine_no}</td>
                          <td className="px-4 py-4 text-sm font-bold text-gray-700">{v.license_plate || '-'}</td>
                          <td className="px-4 py-4 text-sm font-bold text-gray-700">{v.brand_name}</td>
                          <td className="px-4 py-4 text-sm font-bold text-gray-700">{v.model_name}</td>
                          <td className="px-4 py-4 text-sm font-bold text-gray-700">{v.color_name}</td>
                          <td className="px-4 py-4 text-sm font-bold text-gray-700">{v.warehouse_name}</td>
                          <td className="px-4 py-4 text-center">{agingBadge(v.aging_days)}</td>
                          <td className="px-4 py-4 text-center">{statusBadge(v.stock_status)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="bg-gray-50/80 px-8 py-5 border-t border-gray-100"><span className="text-xs font-black text-gray-300 uppercase tracking-widest">รวม {vehicles.length} คัน</span></div>
            </div>
          </div>
        </div>
        <LookupModal open={modals.branch} title="เลือกสาขา" data={[]} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setForm(p => ({ ...p, from_branch_id: String(b.id) })); setModal('branch', false); }} onClose={() => setModal('branch', false)} />
        <LookupModal open={modals.staff} title="เลือกพนักงาน" data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={s => { setForm(p => ({ ...p, created_by: s.emp_code })); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
        <VoidModal open={modals.void} onClose={() => setModal('void', false)} onConfirm={handleVoid} docNo={form.recall_no} docType="ใบเรียกเก็บรถ" title="ปิดใบเรียกเก็บ" />
      </div>
    );
  }

  // ========== Dashboard ==========
  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100 text-indigo-600 shadow-sm"><TbTruckReturn size={28} /></div>
              <div>
                <h2 className="text-2xl font-black text-gray-800 tracking-tight">เรียกเก็บรถเข้า สนญ.</h2>
                <p className="mt-1 text-sm font-medium text-gray-500">สร้างใบเรียกเก็บรถจากสาขาเข้าสำนักงานใหญ่</p>
              </div>
            </div>
            <button onClick={handleNew} className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-[13px] font-bold hover:bg-emerald-700 transition-all active:scale-95 border border-emerald-500 flex items-center gap-2">+ สร้างใบเรียกเก็บ</button>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mr-2">เมนูด่วน</span>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-100 transition-all active:scale-95"><TbSearch size={14} /> สอบถาม</button>
            <button onClick={() => navigate('/stock/report')} className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-100 transition-all active:scale-95"><TbReportAnalytics size={14} /> รายงาน</button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default RecallHQPage;
