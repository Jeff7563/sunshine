import { useState } from 'react';
import { FaFloppyDisk, FaArrowLeft } from 'react-icons/fa6';
import { TbEdit, TbUserCircle, TbCalendarSearch, TbSearch } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { PageHeader, LookupModal } from '../../components';
import type { VehicleEditDetailFormData } from '../types';

const emptyForm: VehicleEditDetailFormData = {
  chassis_no: '', engine_no: '', brand: '', model: '', type_code: '',
  color: '', engine_size: '', contract_no: '', product_group: '',
  status: '', sale_type: '', new_engine_no: '',
  key_no: '', vin_no: '', vehicle_registration: '', sale_date: '',
  grade: '', grade_in: '', grade_out: '',
};

const VehicleEditDetailPage = () => {
  const [viewMode, setViewMode] = useState<'dashboard' | 'form'>('dashboard');
  const [formData, setFormData] = useState<VehicleEditDetailFormData>({ ...emptyForm });
  const [modals, setModals] = useState({ chassis: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const handleNew = () => { setFormData({ ...emptyForm }); setViewMode('form'); };

  const handleSubmit = () => {
    if (!formData.chassis_no) { void Swal.fire({ icon: 'warning', title: 'กรุณาเลือกเลขตัวถัง', confirmButtonColor: '#10b981' }); return; }
    void Swal.fire({ icon: 'success', title: 'บันทึกการแก้ไขสำเร็จ', timer: 1500, showConfirmButton: false });
    setViewMode('dashboard');
  };

  const sideLabel = "w-40 text-right text-[13px] font-bold text-gray-600 tracking-tight shrink-0";
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-black text-gray-900 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all shadow-sm";
  const readOnlyInput = "w-full px-4 py-2.5 rounded-xl border border-gray-100 text-sm font-black text-gray-400 bg-gray-50 outline-none shadow-sm";
  const lookupBtn = "px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-all active:scale-95 shadow-sm";

  const grades = [
    { id: 'A+', label: 'A+', color: 'bg-emerald-600' },
    { id: 'A', label: 'A', color: 'bg-emerald-500' },
    { id: 'B', label: 'B', color: 'bg-blue-500' },
    { id: 'C', label: 'C', color: 'bg-amber-500' },
  ];

  const renderContent = () => {
    switch (viewMode) {
      case 'form':
        return (
          <div className="animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col h-full bg-white">
              {/* Header */}
              <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 shadow-sm">
                <div className="flex items-center gap-2 pr-4 border-r border-gray-100">
                  <button onClick={() => setViewMode('dashboard')} className="p-2.5 bg-gray-50 hover:bg-gray-200 text-gray-500 rounded-xl transition-all active:scale-90"><FaArrowLeft size={16} /></button>
                  <PageHeader icon={TbEdit} title="แก้ไขรายละเอียดรถ" breadcrumbs={[{ label: 'Vehicle' }, { label: 'Edit Detail', active: true }]} />
                </div>
                <div className="hidden xl:flex items-center gap-6 shrink-0 mx-4 px-6 py-2 bg-gray-50/30 rounded-2xl border border-gray-100/50 shadow-inner">
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm"><TbUserCircle size={18} /></div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">เลขตัวถัง</span>
                      <span className="text-[12px] font-black text-gray-700 font-mono">{formData.chassis_no || '-'}</span>
                    </div>
                  </div>
                  <div className="w-px h-6 bg-gray-200" />
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 bg-white rounded-lg border border-gray-100 text-gray-400 shadow-sm"><TbCalendarSearch size={18} /></div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none mb-0.5">ยี่ห้อ</span>
                      <span className="text-[12px] font-black text-gray-700">{formData.brand || '-'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={handleSubmit} className="px-8 py-2.5 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 text-[13px] font-bold flex items-center gap-2 transition-all active:scale-95 border border-emerald-500"><FaFloppyDisk className="w-4 h-4" /> บันทึก</button>
                  <button onClick={() => setViewMode('dashboard')} className="px-6 py-2.5 border border-rose-100 rounded-xl hover:bg-rose-500 hover:text-white bg-rose-50 text-[13px] font-black text-rose-500 transition-all active:scale-95">ออก</button>
                </div>
              </div>

              {/* Form */}
              <div className="flex-1 min-h-0 bg-transparent p-8">
                <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-xl shadow-gray-200/30">
                  <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-6">
                    <div className="p-3 bg-teal-50 text-teal-600 rounded-2xl border border-teal-100"><TbEdit size={28} /></div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-800">เปลี่ยนหมายเลข เลขย้อนรถที่ขายแล้ว</h4>
                      <p className="text-xs text-gray-400 mt-1">กด F4 แก้ไข — แก้ไขรายละเอียดเครื่อง สี รุ่น เกรด ฯลฯ</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-16 gap-y-5">
                    {/* Left Column */}
                    <div className="space-y-5">
                      <div className="flex items-center gap-4">
                        <label className={sideLabel}>เลขตัวถัง <span className="text-red-500">*</span></label>
                        <div className="flex-1 flex gap-1.5">
                          <input readOnly value={formData.chassis_no} placeholder="เลือกรถ..." className={`${classicInput} cursor-pointer caret-transparent font-mono`} onClick={() => setModal('chassis', true)} />
                          <button onClick={() => setModal('chassis', true)} className={lookupBtn}>🔍</button>
                        </div>
                      </div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>เลขเครื่อง</label><input value={formData.engine_no} onChange={e => setFormData(p => ({ ...p, engine_no: e.target.value }))} className={`${classicInput} font-mono`} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>ยี่ห้อ</label><input value={formData.brand} readOnly className={readOnlyInput} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>รุ่น</label><input value={formData.model} readOnly className={readOnlyInput} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>แบบ (TH)</label><input value={formData.type_code} readOnly className={readOnlyInput} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>สี</label><input value={formData.color} onChange={e => setFormData(p => ({ ...p, color: e.target.value }))} className={classicInput} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>ขนาด (ซีซี)</label><input value={formData.engine_size} readOnly className={readOnlyInput} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>จดทะเบียนรถ</label><input value={formData.vehicle_registration} onChange={e => setFormData(p => ({ ...p, vehicle_registration: e.target.value }))} className={classicInput} /></div>
                    </div>
                    {/* Right Column */}
                    <div className="space-y-5">
                      <div className="flex items-center gap-4"><label className={sideLabel}>เลขสัญญา</label><input value={formData.contract_no} onChange={e => setFormData(p => ({ ...p, contract_no: e.target.value }))} className={`${classicInput} font-mono`} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>กลุ่มสินค้า</label><input value={formData.product_group} onChange={e => setFormData(p => ({ ...p, product_group: e.target.value }))} className={classicInput} /></div>
                      <div className="flex items-center gap-4">
                        <label className={sideLabel}>สถานะ (N/O)</label>
                        <div className="flex-1 bg-gray-50 p-1 rounded-2xl flex items-center gap-1 border border-gray-200 w-auto">
                          {[{ id: 'N', label: 'ใหม่ (N)' }, { id: 'O', label: 'เก่า (O)' }].map(s => (
                            <button key={s.id} type="button" onClick={() => setFormData(p => ({ ...p, status: s.id }))} className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${formData.status === s.id ? 'bg-white text-accent-700 shadow-md' : 'text-gray-400 hover:text-gray-600'}`}>{s.label}</button>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>ประเภทการขาย</label><input value={formData.sale_type} onChange={e => setFormData(p => ({ ...p, sale_type: e.target.value }))} className={classicInput} placeholder="เช่น C" /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>เลขใหม่</label><input value={formData.new_engine_no} onChange={e => setFormData(p => ({ ...p, new_engine_no: e.target.value }))} className={classicInput} placeholder="เลขเครื่องใหม่" /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>เลขกุณแจ</label><input value={formData.key_no} onChange={e => setFormData(p => ({ ...p, key_no: e.target.value }))} className={classicInput} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>เลข VIN</label><input value={formData.vin_no} onChange={e => setFormData(p => ({ ...p, vin_no: e.target.value }))} className={`${classicInput} font-mono`} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>วันที่ส่งขาย</label><input type="date" value={formData.sale_date} onChange={e => setFormData(p => ({ ...p, sale_date: e.target.value }))} className={classicInput} /></div>
                    </div>
                  </div>

                  {/* Grade Section */}
                  <div className="mt-10 pt-8 border-t border-gray-50">
                    <h5 className="text-sm font-black text-gray-800 mb-6">เกรดสินค้า</h5>
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                      {[{ key: 'grade' as const, label: 'เกรด (เพิ่ม)' }, { key: 'grade_in' as const, label: 'เกรด (ขาเข้า)' }, { key: 'grade_out' as const, label: 'เกรด (ขาออก)' }].map(g => (
                        <div key={g.key} className="space-y-2">
                          <label className="text-[12px] font-bold text-gray-500">{g.label}</label>
                          <div className="bg-gray-50 p-1 rounded-2xl flex items-center gap-1 border border-gray-200">
                            {grades.map(gr => (
                              <button key={gr.id} type="button" onClick={() => setFormData(p => ({ ...p, [g.key]: gr.id }))}
                                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${formData[g.key] === gr.id ? `${gr.color} text-white shadow-md` : 'text-gray-400 hover:text-gray-600'}`}>{gr.label}</button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-6 animate-in fade-in duration-500">
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-teal-50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-teal-50 rounded-xl border border-teal-100 text-teal-600 shadow-sm"><TbEdit size={28} /></div>
                    <div>
                      <h2 className="text-2xl font-black text-gray-800 tracking-tight">แก้ไขรายละเอียดรถ</h2>
                      <p className="mt-1 text-sm font-medium text-gray-500">เปลี่ยนหมายเลขเครื่อง สี เกรด ฯลฯ ของรถที่ขายแล้ว</p>
                    </div>
                  </div>
                  <button onClick={handleNew} className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-[13px] font-bold hover:bg-emerald-700 transition-all active:scale-95 border border-emerald-500 flex items-center gap-2">+ เปิดหน้าแก้ไข</button>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-black text-gray-400 uppercase tracking-widest mr-2">เมนูด่วน</span>
                  <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-100 transition-all active:scale-95"><TbSearch size={14} /> สอบถามประวัติ</button>
                </div>
              </div>
            </section>
          </div>
        );
    }
  };

  return (
    <div className="relative min-h-0">
      {renderContent()}
      <LookupModal open={modals.chassis} title="เลือกเลขตัวถัง" data={[]} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model', label: 'รุ่น' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, chassis_no: v.chassis_no, brand: v.brand || '', model: v.model || '' })); setModal('chassis', false); }} onClose={() => setModal('chassis', false)} />
    </div>
  );
};

export default VehicleEditDetailPage;
