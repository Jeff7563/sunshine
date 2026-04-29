import { useState } from 'react';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FaFloppyDisk, FaArrowLeft, FaXmark, FaPlus } from 'react-icons/fa6';
import { TbTruckReturn, TbUserCircle, TbCalendarSearch, TbCircleCheckFilled, TbCircle } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { PageHeader, LookupModal, VoidModal } from '../../components';
import type { StockStatus } from '../../types';
import type { RecallVehicle, RecallFormData } from '../../stock-transfer/types';

const today = new Date().toISOString().split('T')[0] ?? '';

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

const mockVehicles: RecallVehicle[] = [
  { id: 1, chassis_no: 'MLHKF1107R5100001', engine_no: 'KF11E-1100001', license_plate: 'กข 1234', brand_name: 'HONDA', model_name: 'Wave 110i', color_name: 'แดง-ดำ', warehouse_id: 'W01', warehouse_name: 'คลังกลาง', transfer_no: '', aging_days: 45, stock_status: 'พร้อมขาย', status: 'มี', status_date: '2026-03-01' },
];

const RecallHQPage = () => {
  const auth = useAuth();
  const account = auth?.account;
  const userName = (account as any)?.display_name || (account as any)?.username || 'User';

  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [isNew, setIsNew] = useState(true);
  const [form, setForm] = useState<RecallFormData>({ recall_no: '', recall_date: today, from_branch_id: '', created_by: '', remark: '' });
  const [vehicles, setVehicles] = useState<RecallVehicle[]>([...mockVehicles]);
  const [whFilter, setWhFilter] = useState('all');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [modals, setModals] = useState({ branch: false, staff: false, void: false });

  const setModal = (key: keyof typeof modals, open: boolean) => setModals(prev => ({ ...prev, [key]: open }));

  const agingBadge = (days: number) => {
    if (days > 180) return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-600 border border-red-100">{days} วัน</span>;
    if (days > 90) return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-600 border border-amber-100">{days} วัน</span>;
    return <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100">{days} วัน</span>;
  };

  const statusBadge = (status: StockStatus) => {
    const colors: Record<string, string> = {
      'พร้อมขาย': 'bg-emerald-50 text-emerald-700 border-emerald-100',
      'รับเทิร์น': 'bg-orange-50 text-orange-700 border-orange-100',
      'ประมูล': 'bg-purple-50 text-purple-700 border-purple-100',
    };
    return <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${colors[status] ?? 'bg-gray-50 text-gray-700 border-gray-100'}`}>{status}</span>;
  };

  const handleNew = () => {
    setForm({ recall_no: `RCL-${today.replace(/-/g, '').slice(2)}-001`, recall_date: today, from_branch_id: '', created_by: '', remark: '' });
    setSelectedIds(new Set());
    setIsNew(true);
    setViewMode('form');
  };

  const handleSave = () => {
    if (!form.recall_no) { void Swal.fire({ icon: 'warning', title: 'กรุณากรอกเลขที่เรียกกลับ', confirmButtonColor: '#10b981' }); return; }
    void Swal.fire({ icon: 'success', title: 'บันทึกสำเร็จ', confirmButtonColor: '#10b981' });
    setViewMode('dashboard');
  };

  const handleVoid = (_remark: string) => {
    void Swal.fire({ icon: 'success', title: 'ยกเลิกสำเร็จ', confirmButtonColor: '#10b981' });
    setModal('void', false);
    setViewMode('dashboard');
  };

  /* ─── DASHBOARD ─── */
  if (viewMode === 'dashboard') {
    return (
      <div className="space-y-8 animate-in fade-in duration-500 max-w-[1600px] mx-auto">
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100 text-indigo-600 shadow-sm">
                <TbTruckReturn size={28} />
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-gray-800 tracking-tight">เรียกเก็บรถเข้าสำนักงานใหญ่</h2>
                <p className="mt-1 text-sm font-medium text-gray-500">Inventory Management / Branch Vehicle Recall</p>
              </div>
            </div>
            <h3 className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-4 px-1">รายการบันทึกด่วน (Quick Actions)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {/* Card 1: เริ่มรายการใหม่ */}
              <button onClick={handleNew} className="text-left rounded-xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white px-5 py-5 hover:border-emerald-300 hover:shadow-md transition-all active:scale-[0.98] group shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-lg group-hover:bg-emerald-500 group-hover:text-white transition-colors shadow-inner border border-emerald-200 group-hover:border-emerald-600">
                    <FaPlus size={18} />
                  </div>
                  <p className="font-semibold text-gray-800 text-[15px] group-hover:text-emerald-700 transition-colors">เริ่มรายการใหม่</p>
                </div>
                <p className="text-[12px] font-medium text-gray-400 leading-relaxed group-hover:text-gray-500">กรอกข้อมูลเรียกเก็บรถจากสาขาต่างๆ กลับเข้าสู่สต็อกสำนักงานใหญ่</p>
              </button>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm">
          <div className="px-10 py-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-6 bg-indigo-500 rounded-full" />
              <h3 className="text-lg font-semibold text-gray-800 tracking-tight">ประวัติการเรียกเก็บล่าสุด</h3>
            </div>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm font-medium w-64 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all pl-10 shadow-sm"
                placeholder="ค้นหาเลขที่เรียกเก็บ..."
              />
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-300">🔍</div>
            </div>
          </div>
          <div className="min-h-[400px] flex flex-col items-center justify-center text-gray-400 gap-4 opacity-40">
            <TbTruckReturn size={64} />
            <p className="font-semibold text-xl tracking-widest text-gray-300">ยังไม่พบข้อมูลประวัติล่าสุด</p>
          </div>
        </section>
      </div>
    );
  }

  /* ─── FORM VIEW ─── */
  const filteredVehicles = vehicles.filter(v => whFilter === 'all' || v.warehouse_id === whFilter);

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500 relative min-h-0">
      <div className="flex flex-col h-full bg-white">

        {/* ── Sticky Top Bar ── */}
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
          <div className="flex-1 flex items-center gap-3">
            <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
              <button onClick={() => setViewMode('dashboard')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90 shadow-sm">
                <FaArrowLeft size={16} />
              </button>
              <PageHeader icon={TbTruckReturn} title="เรียกเก็บรถ (Recall)" breadcrumbs={[{ label: 'Recall' }, { label: 'Form', active: true }]} />
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
            <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-accent-500 transition-colors">
                <TbUserCircle size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">ผู้บันทึก</span>
                <span className="text-[12px] font-semibold text-gray-700">{form.created_by || userName || '-'}</span>
              </div>
            </div>

            <div className="w-px h-6 bg-gray-200/50"></div>

            <div className="flex items-center gap-3 group/meta">
              <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 group-hover/meta:text-blue-500 transition-colors">
                <TbCalendarSearch size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-semibold text-gray-300 uppercase tracking-widest leading-none mb-0.5">วันที่บันทึก</span>
                <span className="text-[12px] font-semibold text-gray-700">{formatMetaDate(form.recall_date) || '-'}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex flex-col items-end mr-4">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest leading-none">Recall No.</span>
              <span className="text-[14px] font-medium text-gray-700 tracking-tight leading-none mt-1">{form.recall_no || '--'}</span>
            </div>
            <div className="w-px h-6 bg-gray-200 mx-2" />
            {!isNew && (
              <button onClick={() => setModal('void', true)} className="whitespace-nowrap px-5 py-2.5 border border-red-200 rounded-xl bg-red-50 text-[13px] font-semibold text-red-500 hover:bg-red-500 hover:text-white transition-all active:scale-95 shadow-sm">
                ปิดใบเรียกเก็บ
              </button>
            )}
            <button onClick={handleSave} className="whitespace-nowrap px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-semibold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500">
              <FaFloppyDisk className="w-4 h-4" /> บันทึก
            </button>
            <button onClick={() => setViewMode('dashboard')} className="whitespace-nowrap px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-semibold text-rose-500 transition-all active:scale-95">
              ออก
            </button>
          </div>
        </div>

        {/* ── Form Content ── */}
        <div className="flex-1 p-8 space-y-6 overflow-y-auto">

          {/* Header Form */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="border-l-4 border-indigo-400 px-6 py-4 bg-indigo-50/40 flex items-center gap-2">
              <TbTruckReturn className="text-indigo-500 w-4 h-4" />
              <span className="text-[13px] font-semibold text-indigo-700 uppercase tracking-wider">ข้อมูลใบเรียกเก็บรถ</span>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {/* Recall No */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">เลขที่เรียกกลับ <span className="text-rose-500">*</span></label>
                <input
                  value={form.recall_no}
                  onChange={e => setForm(p => ({ ...p, recall_no: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all"
                />
              </div>
              {/* Recall Date */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">วันที่เรียกเก็บ</label>
                <input
                  type="date"
                  value={form.recall_date}
                  onChange={e => setForm(p => ({ ...p, recall_date: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all"
                />
              </div>
              {/* From Branch */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">สาขาที่รถอยู่</label>
                <div className="flex gap-1.5">
                  <input
                    readOnly
                    value={form.from_branch_id}
                    placeholder="เลือกสาขาที่บันทึกรถ..."
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 outline-none bg-white cursor-pointer caret-transparent"
                    onClick={() => setModal('branch', true)}
                  />
                  <button onClick={() => setModal('branch', true)} className="px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-accent-50 hover:border-accent-200 flex items-center justify-center transition-all active:scale-95">
                    <FaPlus size={13} className="text-gray-400" />
                  </button>
                </div>
              </div>
              {/* Staff */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">ผู้ทำรายการ</label>
                <div className="flex gap-1.5">
                  <input
                    readOnly
                    value={form.created_by}
                    placeholder="ระบุพนักงานผู้ทำรายการ..."
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 outline-none bg-white cursor-pointer caret-transparent"
                    onClick={() => setModal('staff', true)}
                  />
                  <button onClick={() => setModal('staff', true)} className="px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-accent-50 hover:border-accent-200 flex items-center justify-center transition-all active:scale-95">
                    <FaPlus size={13} className="text-gray-400" />
                  </button>
                </div>
              </div>
              {/* Remark */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">หมายเหตุ</label>
                <textarea
                  value={form.remark}
                  onChange={e => setForm(p => ({ ...p, remark: e.target.value }))}
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all resize-none"
                  placeholder="ระบุรายละเอียดเพิ่มเติม..."
                />
              </div>
            </div>
          </div>

          {/* Vehicle Stock Table */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="bg-[#004e4a] px-8 py-5 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <h3 className="text-white font-semibold text-[13px] tracking-[0.15em] uppercase">รายการรถในสต็อก</h3>
                <select
                  value={whFilter}
                  onChange={(e) => setWhFilter(e.target.value)}
                  className="bg-white/10 text-white border border-white/20 rounded-lg px-4 py-1.5 text-[11px] font-semibold outline-none focus:bg-white/20 transition-all cursor-pointer backdrop-blur-md"
                >
                  <option value="all" className="text-gray-900">ทั้งหมดทุกคลัง (All Warehouses)</option>
                  {Array.from(new Set(vehicles.map(v => v.warehouse_id))).map(id => (
                    <option key={id} value={id} className="text-gray-900">{id} - {vehicles.find(v => v.warehouse_id === id)?.warehouse_name}</option>
                  ))}
                </select>
              </div>
              {selectedIds.size > 0 && (
                <button
                  onClick={() => setSelectedIds(new Set())}
                  className="px-4 py-1.5 bg-white/20 text-white rounded-lg text-[11px] font-semibold hover:bg-rose-500 transition-all flex items-center gap-2 shadow-sm"
                >
                  <FaXmark size={10} /> ล้างการเลือก ({selectedIds.size} คัน)
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/80 text-[10px] font-semibold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                    <th className="px-6 py-4 w-14 text-center">เลือก</th>
                    <th className="px-4 py-4">เลขตัวถัง</th>
                    <th className="px-4 py-4">เลขเครื่อง</th>
                    <th className="px-4 py-4">ทะเบียน</th>
                    <th className="px-4 py-4">ยี่ห้อ / รุ่น / สี</th>
                    <th className="px-4 py-4">รหัสคลัง</th>
                    <th className="px-4 py-4 text-center">อายุสต็อก</th>
                    <th className="px-4 py-4 text-center">สถานะ</th>
                    <th className="px-4 py-4 text-center">วันที่</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredVehicles.map((v) => {
                    const isSelected = selectedIds.has(v.id);
                    return (
                      <tr
                        key={v.id}
                        className={`transition-all cursor-pointer ${isSelected ? 'bg-emerald-50/40' : 'hover:bg-slate-50/50'}`}
                        onClick={() => {
                          const n = new Set(selectedIds);
                          n.has(v.id) ? n.delete(v.id) : n.add(v.id);
                          setSelectedIds(n);
                        }}
                      >
                        <td className="px-6 py-4 text-center">
                          <button type="button" className={`transition-all ${isSelected ? 'text-emerald-500' : 'text-gray-200 hover:text-gray-400'}`}>
                            {isSelected ? <TbCircleCheckFilled size={22} /> : <TbCircle size={22} />}
                          </button>
                        </td>
                        <td className="px-4 py-4 font-mono text-xs font-semibold text-gray-700 leading-tight">{v.chassis_no}</td>
                        <td className="px-4 py-4 font-mono text-[10px] font-medium text-gray-400">{v.engine_no}</td>
                        <td className="px-4 py-4 text-xs font-semibold text-gray-700">{v.license_plate || '-'}</td>
                        <td className="px-4 py-4">
                          <div className="flex flex-col">
                            <span className="text-xs font-semibold text-gray-800">{v.brand_name} {v.model_name}</span>
                            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">{v.color_name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-[11px] font-semibold text-gray-400">{v.warehouse_id}</td>
                        <td className="px-4 py-4 text-center">{agingBadge(v.aging_days)}</td>
                        <td className="px-4 py-4 text-center">{statusBadge(v.stock_status)}</td>
                        <td className="px-4 py-4 text-center text-[10px] font-medium text-gray-400 tabular-nums">{v.status_date || '-'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="bg-gray-50/80 px-10 py-5 border-t border-gray-100 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">รวมทั้งหมด {filteredVehicles.length} คัน</span>
              {whFilter !== 'all' && (
                <button onClick={() => setWhFilter('all')} className="text-[11px] font-semibold text-indigo-500 hover:text-indigo-700 uppercase tracking-widest underline underline-offset-8 transition-colors">
                  ล้างตัวกรองคลัง
                </button>
              )}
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
