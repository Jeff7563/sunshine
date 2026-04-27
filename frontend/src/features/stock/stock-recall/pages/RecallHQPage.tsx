import { useState } from 'react';
import { FaFloppyDisk, FaArrowLeft, FaXmark, FaPlus, FaBoxOpen } from 'react-icons/fa6';
import { TbTruckReturn, TbUserCircle, TbCalendarSearch, TbCircleCheckFilled, TbCircle } from 'react-icons/tb';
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
  const [searchTerm, setSearchTerm] = useState('');
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState<RecallFormData>({ recall_no: '', recall_date: today, from_branch_id: '', created_by: '', remark: '' });
  const [vehicles, setVehicles] = useState<RecallVehicle[]>([]);
  const [whFilter, setWhFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [modals, setModals] = useState({ branch: false, staff: false, void: false });

  const setModal = (key: keyof typeof modals, open: boolean) => setModals(prev => ({ ...prev, [key]: open }));

  const handleNew = () => {
    setForm({ recall_no: `RCL-${today.replace(/-/g, '').slice(2)}-001`, recall_date: today, from_branch_id: '', created_by: '', remark: '' });
    setVehicles([...mockVehicles]);
    setSelectedIds(new Set());
    setIsNew(true);
    setViewMode('form');
  };

  const handleEdit = (docNo: string) => {
    // Mock edit logic
    setForm({ ...form, recall_no: docNo });
    setVehicles([...mockVehicles]);
    setIsNew(false);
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

  const sideLabel = "w-36 text-right text-sm font-bold text-gray-900 tracking-tight shrink-0";
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all outline-none";
  const lookupBtn = "px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-200 flex items-center justify-center transition-all active:scale-95";

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-red-100 text-red-600">{days} วัน</span>;
    if (days > 90) return <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-600">{days} วัน</span>;
    return <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-green-100 text-green-600">{days} วัน</span>;
  };

  const statusBadge = (status: StockStatus) => {
    const colors: Record<string, string> = { 'พร้อมขาย': 'bg-green-100 text-green-700', 'รับเทิร์น': 'bg-orange-100 text-orange-700', 'ประมูล': 'bg-purple-100 text-purple-700' };
    return <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${colors[status] ?? 'bg-gray-100 text-gray-700'}`}>{status}</span>;
  };

  if (viewMode === 'dashboard') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500 max-w-[1600px] mx-auto">
        <section className="bg-white rounded-3xl border border-gray-100 p-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-50 rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-10">
              <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 text-indigo-600 shadow-sm"><TbTruckReturn size={32} /></div>
              <div>
                <h2 className="text-2xl font-black text-gray-800 tracking-tight">เรียกเก็บรถเข้าสำนักงานใหญ่ (Recall HQ)</h2>
                <p className="mt-1.5 text-sm font-bold text-gray-400 uppercase tracking-widest">Inventory Management / Branch Vehicle Recall</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <button onClick={handleNew} className="text-left rounded-2xl border border-indigo-100 bg-white p-8 hover:border-indigo-400 transition-all active:scale-[0.97] group">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-white text-emerald-600 rounded-xl group-hover:bg-emerald-600 group-hover:text-white transition-all border border-emerald-100"><FaPlus size={20} /></div>
                  <p className="font-black text-gray-800 text-xl group-hover:text-emerald-700">เริ่มรายการใหม่</p>
                </div>
                <p className="text-xs font-bold text-gray-400 leading-relaxed">กรอกข้อมูลเรียกเก็บรถจากสาขาต่างๆ กลับเข้าสู่สต็อกสำนักงานใหญ่</p>
              </button>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden">
          <div className="px-10 py-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-3">
              <div className="w-2 h-6 bg-indigo-500 rounded-full"></div>
              <h3 className="text-lg font-black text-gray-800 uppercase tracking-tight">ประวัติการเรียกเก็บล่าสุด</h3>
            </div>
            <div className="relative group">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-bold w-64 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all pl-10"
              />
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-500 transition-colors">🔍</div>
            </div>
          </div>
          <div className="min-h-[400px] flex flex-col items-center justify-center text-gray-400 gap-4 opacity-30">
            <TbTruckReturn size={64} />
            <p className="font-bold text-xl tracking-widest text-gray-900">ยังไม่พบข้อมูลประวัติล่าสุด</p>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 relative min-h-0">
      <div className="flex flex-col h-full bg-white">
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 relative">
          <div className="flex-1 flex items-center gap-3">
            <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
              <button onClick={() => setViewMode('dashboard')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
              <PageHeader icon={TbTruckReturn} title="เรียกเก็บรถเข้า สนญ." breadcrumbs={[{ label: 'Recall' }, { label: 'HQ', active: true }]} />
            </div>
            <button
              type="button"
              onClick={() => setViewMode('dashboard')}
              className="whitespace-nowrap px-4 py-2 border border-blue-200 rounded-xl bg-blue-50/50 hover:bg-blue-100 text-[13px] font-bold text-blue-700 flex items-center gap-2 transition-all active:scale-95"
            >
              <div className="w-5 h-5 rounded-md bg-blue-200 flex items-center justify-center font-bold text-[10px] text-blue-700 shadow-sm">+</div> เริ่มรายการใหม่
            </button>
          </div>
          <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50">
            <div className="flex items-center gap-3"><div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400"><TbUserCircle size={18} /></div><div className="flex flex-col"><span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">ผู้ทำรายการ</span><span className="text-[12px] font-black text-gray-700">{form.created_by || '-'}</span></div></div>
            <div className="w-px h-6 bg-gray-200" />
            <div className="flex items-center gap-3"><div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400"><TbCalendarSearch size={18} /></div><div className="flex flex-col"><span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">วันที่เรียกเก็บ</span><span className="text-[12px] font-black text-gray-700">{form.recall_date}</span></div></div>
          </div>
          <div className="flex items-center gap-2">
            {!isNew && <button onClick={() => setModal('void', true)} className="px-5 py-2.5 border border-red-200 rounded-xl bg-red-50 text-[13px] font-black text-red-500 hover:bg-red-500 hover:text-white transition-all active:scale-95">ปิดใบเรียกเก็บ</button>}
            <button onClick={handleSave} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"><FaFloppyDisk className="w-4 h-4" /> บันทึก</button>
            <button onClick={() => setViewMode('dashboard')} className="px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-black text-rose-500 transition-all active:scale-95">ออก</button>
          </div>
        </div>
        <div className="flex-1 min-h-0 bg-transparent p-8 space-y-8">
          <div className="bg-white rounded-3xl p-10 border border-gray-100">
            <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-6"><div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100"><TbTruckReturn size={28} /></div><div><h4 className="text-xl font-bold text-gray-800">ใบเรียกเก็บรถเข้าสำนักงานใหญ่</h4><p className="text-xs text-gray-400 mt-1">กรอกข้อมูลแล้วเลือกรถจากตารางด้านล่าง</p></div></div>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-6">
              <div className="space-y-6">
                <div className="flex items-center gap-4"><label className={sideLabel}>เลขที่เรียกกลับ <span className="text-red-500">*</span></label><input value={form.recall_no} onChange={e => setForm(p => ({ ...p, recall_no: e.target.value }))} className={classicInput} /></div>
                <div className="flex items-center gap-4"><label className={sideLabel}>วันที่เรียกเก็บ</label><input type="date" value={form.recall_date} onChange={e => setForm(p => ({ ...p, recall_date: e.target.value }))} className={classicInput} /></div>
              </div>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <label className={sideLabel}>สาขาที่รถอยู่</label>
                  <div className="flex-1 flex gap-1.5"><input readOnly value={form.from_branch_id} placeholder="เลือกสาขา..." className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('branch', true)} /><button onClick={() => setModal('branch', true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button></div>
                </div>
                <div className="flex items-center gap-4">
                  <label className={sideLabel}>ผู้ทำรายการ</label>
                  <div className="flex-1 flex gap-1.5"><input readOnly value={form.created_by} className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setModal('staff', true)} /><button onClick={() => setModal('staff', true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button></div>
                </div>
              </div>
              <div className="xl:col-span-2"><div className="flex items-start gap-4"><label className={`${sideLabel} pt-2.5`}>หมายเหตุ</label><textarea value={form.remark} onChange={e => setForm(p => ({ ...p, remark: e.target.value }))} rows={2} className={`${classicInput} resize-none`} /></div></div>
            </div>
          </div>
          <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden">
            <div className="bg-[#0D7A74] px-8 py-4 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <h3 className="text-white font-black text-[13px] tracking-[0.1em] uppercase">รายการรถในสต็อก</h3>
                <div className="flex items-center gap-2">
                   <span className="text-[10px] text-white/60 font-bold uppercase tracking-widest">คลัง:</span>
                   <select 
                    value={whFilter}
                    onChange={(e) => setWhFilter(e.target.value)}
                    className="bg-white/10 text-white border border-white/20 rounded-lg px-3 py-1 text-[11px] font-bold outline-none focus:bg-white/20 transition-all cursor-pointer"
                   >
                     <option value="all" className="text-gray-900">ทั้งหมด</option>
                     {Array.from(new Set(vehicles.map(v => v.warehouse_id))).map(id => (
                       <option key={id} value={id} className="text-gray-900">{id} - {vehicles.find(v => v.warehouse_id === id)?.warehouse_name}</option>
                     ))}
                   </select>
                </div>
              </div>
              {selectedIds.size > 0 && <button onClick={handleRemoveSelected} className="px-4 py-1.5 bg-white/20 text-white rounded-lg text-[11px] font-bold hover:bg-white/30 transition-all flex items-center gap-2"><FaXmark size={10} /> ลบที่เลือก ({selectedIds.size})</button>}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-gray-50/80 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                    <th className="px-6 py-5 w-14 text-center">เลือก</th>
                    <th className="px-4 py-5">เลขตัวถัง</th>
                    <th className="px-4 py-5">เลขเครื่อง</th>
                    <th className="px-4 py-5">ทะเบียน</th>
                    <th className="px-4 py-5">ยี่ห้อ / รุ่น / สี</th>
                    <th className="px-4 py-5">รหัสคลัง</th>
                    <th className="px-4 py-5">ชื่อคลัง</th>
                    <th className="px-4 py-5">เลขโอน</th>
                    <th className="px-4 py-5 text-center">อายุ</th>
                    <th className="px-4 py-5 text-center">สถานะรถ</th>
                    <th className="px-4 py-5 text-center">สถานะรับ</th>
                    <th className="px-4 py-5 text-center">วันที่ปิด</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {vehicles
                    .filter(v => whFilter === 'all' || v.warehouse_id === whFilter)
                    .map((v) => {
                    const isSelected = selectedIds.has(v.id);
                    return (
                      <tr key={v.id} className={`transition-all cursor-pointer ${isSelected ? 'bg-emerald-50/40' : 'hover:bg-slate-50/50'}`} onClick={() => toggleSelect(v.id)}>
                        <td className="px-6 py-4 text-center"><button type="button" className={`transition-all ${isSelected ? 'text-emerald-500' : 'text-gray-200 hover:text-gray-400'}`}>{isSelected ? <TbCircleCheckFilled size={22} /> : <TbCircle size={22} />}</button></td>
                        <td className="px-4 py-4 font-mono text-xs font-bold text-gray-900 leading-tight">{v.chassis_no}</td>
                        <td className="px-4 py-4 font-mono text-[10px] text-gray-500">{v.engine_no}</td>
                        <td className="px-4 py-4 text-xs font-bold text-gray-700">{v.license_plate || '-'}</td>
                        <td className="px-4 py-4">
                           <div className="flex flex-col">
                              <span className="text-xs font-bold text-gray-900">{v.brand_name} {v.model_name}</span>
                              <span className="text-[10px] text-gray-400 font-bold uppercase">{v.color_name}</span>
                           </div>
                        </td>
                        <td className="px-4 py-4 text-[11px] font-bold text-gray-500">{v.warehouse_id}</td>
                        <td className="px-4 py-4 text-xs font-bold text-gray-700">{v.warehouse_name}</td>
                        <td className="px-4 py-4 text-xs font-mono text-indigo-600 font-bold">{v.transfer_no || '-'}</td>
                        <td className="px-4 py-4 text-center">{agingBadge(v.aging_days)}</td>
                        <td className="px-4 py-4 text-center">{statusBadge(v.stock_status)}</td>
                        <td className="px-4 py-4 text-center">
                           <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${v.status === 'มี' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                              {v.status || '-'}
                           </span>
                        </td>
                        <td className="px-4 py-4 text-center text-[10px] font-bold text-gray-400 tabular-nums">
                           {v.status_date || '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="bg-gray-50/80 px-8 py-5 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">รวม {vehicles.filter(v => whFilter === 'all' || v.warehouse_id === whFilter).length} คัน</span>
              {whFilter !== 'all' && <button onClick={() => setWhFilter('all')} className="text-[10px] font-bold text-indigo-500 hover:text-indigo-700 uppercase tracking-widest underline underline-offset-4">ล้างตัวกรองคลัง</button>}
            </div>
          </div>
        </div>
      </div>
      <LookupModal open={modals.branch} title="เลือกสาขา" data={[]} columns={[{ key: 'branch_name', label: 'ชื่อสาขา' }]} onSelect={b => { setForm(p => ({ ...p, from_branch_id: String(b.id) })); setModal('branch', false); }} onClose={() => setModal('branch', false)} />
      <LookupModal open={modals.staff} title="เลือกพนักงาน" data={[]} columns={[{ key: 'name', label: 'ชื่อ' }]} onSelect={s => { setForm(p => ({ ...p, created_by: s.emp_code })); setModal('staff', false); }} onClose={() => setModal('staff', false)} />
      <VoidModal open={modals.void} onClose={() => setModal('void', false)} onConfirm={handleVoid} docNo={form.recall_no} docType="ใบเรียกเก็บรถ" title="ปิดใบเรียกเก็บ" />
    </div>
  );
};

export default RecallHQPage;
