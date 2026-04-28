import { useState } from 'react';
import { FaFloppyDisk, FaBoxOpen } from 'react-icons/fa6';
import { TbEdit, TbUserCircle, TbCalendarSearch, TbPlus, TbArrowDownSquare, TbArrowUpSquare, TbDatabaseImport, TbRotateDot, TbRestore, TbIdBadge, TbFileDescription, TbSettingsCode, TbLayoutColumns, TbTruckDelivery, TbInfoCircle } from 'react-icons/tb';
import Swal from 'sweetalert2';
import { PageHeader, LookupModal } from '../../components';
import type { VehicleEditDetailFormData } from '../types';

const emptyForm: VehicleEditDetailFormData = {
  chassis_no: '', engine_no: '', brand: '', model: '', type_code: '',
  color: '', engine_size: '', contract_no: '', product_group: '',
  status: '', sale_type: '', new_engine_no: '',
  key_no: '', vin_no: '', vehicle_registration: '', sale_date: '',
  grade: '', grade_in: '', grade_out: '',
  receiver_code: '', mileage: '0', ref_no: '', transfer_no: '', transfer_date: ''
};

const VehicleEditDetailPage = () => {
  const [formData, setFormData] = useState<VehicleEditDetailFormData>({ 
    ...emptyForm,
    status: 'N',
    grade_in: 'A',
    grade_out: 'B',
    sale_type: 'C'
  });
  const [modals, setModals] = useState({ chassis: false, brand: false, model: false, type: false, color: false, receiver: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const handleNew = () => { setFormData({ ...emptyForm, status: 'N', grade_in: 'A', grade_out: 'B', sale_type: 'C' }); };

  const handleSubmit = () => {
    if (!formData.chassis_no) { void Swal.fire({ icon: 'warning', title: 'กรุณาเลือกเลขตัวถัง', confirmButtonColor: '#10b981' }); return; }
    void Swal.fire({ icon: 'success', title: 'บันทึกการแก้ไขสำเร็จ', timer: 1500, showConfirmButton: false });
    handleNew();
  };

  const sideLabel = "w-40 text-right text-[13px] font-semibold text-gray-400 tracking-tight shrink-0";
  const classicInput = "w-full px-4 py-2.5 rounded-2xl border border-gray-200 text-sm font-semibold text-gray-700 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all";
  const readOnlyInput = "w-full px-4 py-2.5 rounded-2xl border border-gray-100 text-sm font-semibold text-gray-400 bg-gray-50/50 outline-none cursor-default";
  const lookupBtn = "px-4 bg-gray-50 border border-gray-200 rounded-2xl hover:bg-white hover:text-indigo-600 hover:border-indigo-300 flex items-center justify-center transition-all active:scale-95 text-gray-400 group";

  const grades = [
    { id: 'A+', color: 'bg-emerald-600' },
    { id: 'A', color: 'bg-emerald-500' },
    { id: 'B', color: 'bg-blue-500' },
    { id: 'C', color: 'bg-amber-500' },
  ];

  return (
    <div className="animate-in fade-in duration-500 relative min-h-0 bg-gray-50/20">
      <div className="flex flex-col h-full overflow-y-auto pb-10">
        {/* Header - Flat Style */}
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-5 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-4">
            <PageHeader icon={TbEdit} title="แก้ไขรายละเอียดรถ (FChgEngno)" breadcrumbs={[{ label: 'เพิ่มเติม' }, { label: 'แก้ไขข้อมูลรถ', active: true }]} />
            <div className="w-px h-8 bg-gray-100 mx-2" />
            <button type="button" onClick={handleNew} className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl font-semibold text-[13px] flex items-center gap-2 hover:bg-emerald-100 transition-all active:scale-95">
               <TbPlus size={18} /> รายการใหม่
            </button>
          </div>

          <div className="flex items-center gap-4">
             <div className="hidden lg:flex items-center gap-6 px-6 py-2.5 bg-gray-50 border border-gray-100 rounded-2xl">
                <div className="flex items-center gap-3">
                   <TbUserCircle size={18} className="text-gray-400" />
                   <div className="flex flex-col"><span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">ผู้บันทึก</span><span className="text-[12px] font-semibold text-gray-700">Admin_System</span></div>
                </div>
                <div className="w-px h-6 bg-gray-200" />
                <div className="flex items-center gap-3">
                   <TbCalendarSearch size={18} className="text-gray-400" />
                   <div className="flex flex-col"><span className="text-[10px] font-bold text-gray-300 uppercase tracking-widest">วันที่แก้ไข</span><span className="text-[12px] font-semibold text-gray-700 font-mono">28/04/2026</span></div>
                </div>
             </div>
             <button onClick={handleSubmit} className="px-10 py-3.5 bg-indigo-600 text-white rounded-[24px] hover:bg-indigo-700 text-[15px] font-bold flex items-center gap-3 transition-all active:scale-95 shadow-lg shadow-indigo-200/50 uppercase tracking-wide">
                <TbDatabaseImport size={20} /> บันทึกการแก้ไข
             </button>
          </div>
        </div>

        {/* Form Content - Flat Style */}
        <div className="p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            
            <div className="bg-white rounded-[40px] p-12 border border-gray-100 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-50 rounded-full blur-3xl opacity-30 -translate-y-1/2 translate-x-1/2" />
               
               <div className="relative z-10">
                  <div className="flex items-center justify-between mb-10 border-b border-gray-50 pb-6">
                     <div className="flex items-center gap-4">
                        <div className="p-4 bg-indigo-50 text-indigo-600 rounded-3xl border border-indigo-100 transition-transform hover:scale-110"><TbLayoutColumns size={32} /></div>
                        <div>
                           <h4 className="text-2xl font-bold text-gray-800 tracking-tight">รายละเอียดรถและสถานะทางเทคนิค</h4>
                           <p className="text-sm font-medium text-gray-400 mt-1 uppercase tracking-widest">ข้อมูลทางเทคนิคและสเปคประจำตัวถังรถ</p>
                        </div>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-20 gap-y-6">
                     {/* Left: Identifiers */}
                     <div className="space-y-6">
                        <div className="flex items-center gap-4 group/field">
                           <label className={sideLabel}>เลขตัวถัง <span className="text-red-500">*</span></label>
                           <div className="flex-1 flex gap-2">
                              <input readOnly value={formData.chassis_no} placeholder="เลือกเลขตัวถัง..." className={`${classicInput} font-mono border-indigo-100 bg-indigo-50/10 text-indigo-700 cursor-pointer caret-transparent py-3`} onClick={() => setModal('chassis', true)} />
                              <button onClick={() => setModal('chassis', true)} className={lookupBtn}><FaBoxOpen size={16} /></button>
                           </div>
                        </div>
                        <div className="flex items-center gap-4"><label className={sideLabel}>เลขเครื่อง</label><input value={formData.engine_no} onChange={e => setFormData(p => ({ ...p, engine_no: e.target.value }))} className={`${classicInput} font-mono`} /></div>
                        
                        <div className="flex items-center gap-4">
                           <label className={sideLabel}>ยี่ห้อรถ</label>
                           <div className="flex-1 flex gap-2">
                              <input value={formData.brand} readOnly className={readOnlyInput} />
                              <button onClick={() => setModal('brand', true)} className={lookupBtn}><FaBoxOpen size={16} /></button>
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <label className={sideLabel}>รุ่น (Model)</label>
                           <div className="flex-1 flex gap-2">
                              <input value={formData.model} readOnly className={readOnlyInput} />
                              <button onClick={() => setModal('model', true)} className={lookupBtn}><FaBoxOpen size={16} /></button>
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <label className={sideLabel}>แบบ (Type)</label>
                           <div className="flex-1 flex gap-2">
                              <input value={formData.type_code} readOnly className={readOnlyInput} />
                              <button onClick={() => setModal('type', true)} className={lookupBtn}><FaBoxOpen size={16} /></button>
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <label className={sideLabel}>สีรถ (Color)</label>
                           <div className="flex-1 flex gap-2">
                              <input value={formData.color} readOnly className={readOnlyInput} />
                              <button onClick={() => setModal('color', true)} className={lookupBtn}><FaBoxOpen size={16} /></button>
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <label className={sideLabel}>ขนาดเครื่องยนต์</label>
                           <div className="flex-1 flex gap-2 relative">
                              <input value={formData.engine_size} onChange={e => setFormData(p => ({ ...p, engine_size: e.target.value }))} className={`${classicInput} pr-12 text-right`} />
                              <span className="absolute right-14 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400">CC</span>
                              <button onClick={() => {}} className={lookupBtn}><FaBoxOpen size={16} /></button>
                           </div>
                        </div>
                        <div className="flex items-center gap-4">
                           <label className={sideLabel}>รหัสผู้รับรถ</label>
                           <div className="flex-1 flex gap-2">
                              <input value={formData.receiver_code} onChange={e => setFormData(p => ({ ...p, receiver_code: e.target.value }))} className={classicInput} />
                              <button onClick={() => setModal('receiver', true)} className={lookupBtn}><FaBoxOpen size={16} /></button>
                           </div>
                        </div>
                     </div>

                     {/* Right: Technical Specs */}
                     <div className="space-y-6 text-gray-900">
                        <div className="flex items-center gap-4"><label className={sideLabel}>เลขสัญญา(เช่าซื้อ)</label><input value={formData.contract_no} onChange={e => setFormData(p => ({ ...p, contract_no: e.target.value }))} className={`${classicInput} font-mono font-bold text-emerald-700 bg-emerald-50/10 border-emerald-100`} /></div>
                        <div className="flex items-center gap-4"><label className={sideLabel}>กลุ่มสินค้า</label><input value={formData.product_group} onChange={e => setFormData(p => ({ ...p, product_group: e.target.value }))} className={classicInput} /></div>
                        
                        <div className="flex items-center gap-4">
                          <label className={sideLabel}>สถานะ (N/O)</label>
                          <div className="flex-1 bg-gray-50 p-1.5 rounded-2xl flex items-center gap-2 border border-gray-100">
                            {[{ id: 'N', label: 'รถใหม่ (N)', icon: TbRotateDot }, { id: 'O', label: 'รถเก่า (O)', icon: TbRestore }].map(s => (
                              <button key={s.id} type="button" onClick={() => setFormData(p => ({ ...p, status: s.id }))} 
                                className={`flex-1 py-1.5 px-4 rounded-xl text-[12px] font-bold transition-all flex items-center justify-center gap-2 ${formData.status === s.id ? 'bg-white text-indigo-700 border border-indigo-50' : 'text-gray-400'}`}>
                                <s.icon size={16} /> {s.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-4"><label className={sideLabel}>ประเภทการขาย</label><input value={formData.sale_type} onChange={e => setFormData(p => ({ ...p, sale_type: e.target.value }))} className={`${classicInput} text-center font-bold`} /></div>
                        <div className="flex items-center gap-4"><label className={sideLabel}>เลขไมล์ (กม.)</label><input type="number" value={formData.mileage} onChange={e => setFormData(p => ({ ...p, mileage: e.target.value }))} className={`${classicInput} text-right tabular-nums text-gray-900`} /></div>
                        <div className="flex items-center gap-4"><label className={sideLabel}>เลขกุญแจ</label><input value={formData.key_no} onChange={e => setFormData(p => ({ ...p, key_no: e.target.value }))} className={`${classicInput} font-mono`} /></div>
                        <div className="flex items-center gap-4"><label className={sideLabel}>เลขอ้างอิง</label><input value={formData.ref_no} onChange={e => setFormData(p => ({ ...p, ref_no: e.target.value }))} className={`${classicInput} font-mono`} /></div>
                        
                        <div className="flex items-center gap-4 pt-2 group/transfer">
                           <label className={sideLabel}>เลขที่แจ้งย้าย</label>
                           <input value={formData.transfer_no} onChange={e => setFormData(p => ({ ...p, transfer_no: e.target.value }))} className={`${classicInput} bg-gray-50/50 group-hover/transfer:bg-white transition-colors`} />
                        </div>
                        <div className="flex items-center gap-4 group/transfer">
                           <label className={sideLabel}>วันที่แจ้งย้าย</label>
                           <input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={`${classicInput} bg-gray-50/50 group-hover/transfer:bg-white transition-colors cursor-pointer`} />
                        </div>
                     </div>
                  </div>

                  {/* Footer Row: Grades & Legend */}
                  <div className="mt-14 pt-8 border-t border-gray-50 flex flex-col md:flex-row items-center justify-between gap-6">
                     <div className="flex items-center gap-10">
                        {[
                           { key: 'grade_in' as const, label: 'เกรด (ขาเข้า)' },
                           { key: 'grade_out' as const, label: 'เกรด (ขาออก)' }
                        ].map(g => (
                           <div key={g.key} className="flex items-center gap-4">
                              <span className="text-[12px] font-semibold text-gray-400 uppercase tracking-widest">{g.label}</span>
                              <div className="bg-gray-50 p-1.5 rounded-2xl flex items-center gap-1 border border-gray-200">
                                 {grades.map(gr => (
                                    <button key={gr.id} type="button" onClick={() => setFormData(p => ({ ...p, [g.key]: gr.id }))}
                                       className={`w-10 h-10 flex items-center justify-center rounded-xl text-[13px] font-bold transition-all ${formData[g.key] === gr.id ? `${gr.color} text-white shadow-lg` : 'text-gray-300 hover:text-gray-500'}`}>
                                       {gr.id}
                                    </button>
                                 ))}
                              </div>
                           </div>
                        ))}
                     </div>

                     <div className="bg-indigo-50/30 border border-indigo-100 rounded-2xl px-6 py-4 flex items-center gap-6">
                        <div className="p-2 bg-white rounded-xl text-indigo-500 border border-indigo-50 shadow-sm"><TbInfoCircle size={18} /></div>
                        <p className="text-[12px] font-semibold text-indigo-600 tracking-wide flex gap-5">
                           <span>C:ขายสด</span>
                           <span>A:ส่งเอเย่นต์</span>
                           <span>F:ส่งไฟแนนซ์</span>
                           <span>H:เช่าซื้อ</span>
                        </p>
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>

        <LookupModal open={modals.chassis} title="ค้นหาและเลือกเลขตัวถัง" data={[]} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model', label: 'รุ่น' }, { key: 'color', label: 'สีรถ' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, chassis_no: v.chassis_no, brand: v.brand || '', model: v.model || '', color: v.color || '', type_code: v.type_code || '', engine_size: v.engine_size || '', engine_no: v.engine_no || '' })); setModal('chassis', false); }} onClose={() => setModal('chassis', false)} />
        <LookupModal open={modals.brand} title="เลือกยี่ห้อรถ" data={[]} columns={[{ key: 'name', label: 'ยี่ห้อ' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, brand: v.name })); setModal('brand', false); }} onClose={() => setModal('brand', false)} />
        <LookupModal open={modals.model} title="เลือกบริษัท" data={[]} columns={[{ key: 'name', label: 'รุ่น' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, model: v.name })); setModal('model', false); }} onClose={() => setModal('model', false)} />
        <LookupModal open={modals.color} title="เลือกสีรถ" data={[]} columns={[{ key: 'name', label: 'สี' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, color: v.name })); setModal('color', false); }} onClose={() => setModal('color', false)} />
        <LookupModal open={modals.type} title="เลือกแบบรถ" data={[]} columns={[{ key: 'name', label: 'แบบ' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, type_code: v.name })); setModal('type', false); }} onClose={() => setModal('type', false)} />
        <LookupModal open={modals.receiver} title="เลือกผู้รับรถ" data={[]} columns={[{ key: 'code', label: 'รหัสพนักงาน' }, { key: 'name', label: 'ชื่อ-นามสกุล' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, receiver_code: v.code })); setModal('receiver', false); }} onClose={() => setModal('receiver', false)} />
      </div>
    </div>
  );
};

export default VehicleEditDetailPage;
