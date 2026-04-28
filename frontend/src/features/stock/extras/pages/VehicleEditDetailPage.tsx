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
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null); // Track status
  const [modals, setModals] = useState({ chassis: false, brand: false, model: false, type: false, color: false, receiver: false });
  const setModal = (k: keyof typeof modals, v: boolean) => setModals(p => ({ ...p, [k]: v }));

  const handleNew = () => { 
    setFormData({ ...emptyForm, status: 'N', grade_in: 'A', grade_out: 'B', sale_type: 'C' }); 
    setSelectedVehicle(null);
  };

  const handleSubmit = () => {
    if (!formData.chassis_no) { 
      void Swal.fire({ icon: 'warning', title: 'กรุณาเลือกข้อมูลรถ', text: 'กรุณาระบุเลขตัวถังที่ต้องการแก้ไข', confirmButtonColor: '#4f46e5' }); 
      return; 
    }

    // 🚩 Phase 4: Validation - Check status
    if (selectedVehicle?.status === 'S' || selectedVehicle?.status === 'V') {
      void Swal.fire({
        icon: 'error',
        title: 'ไม่สามารถแก้ไขได้',
        text: `รถหมายเลข ${formData.chassis_no} อยู่ในสถานะ "${selectedVehicle.status === 'S' ? 'ขายแล้ว' : 'ยกเลิก (Void)'}" จึงถูกล็อกไม่ให้แก้ไขรายละเอียด`,
        confirmButtonColor: '#e11d48'
      });
      return;
    }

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
             <button onClick={handleSubmit} className="px-10 py-3.5 bg-indigo-600 text-white rounded-[24px] hover:bg-indigo-700 text-[15px] font-bold flex items-center gap-2 transition-all active:scale-95 border border-indigo-500 shadow-xl shadow-indigo-500/20"><FaFloppyDisk className="w-5 h-5" /> บันทึกการแก้ไข</button>
          </div>
        </div>

        {/* Form Content - Premium Balanced Layout */}
        <div className="p-10 bg-slate-50/10">
          <div className="max-w-7xl mx-auto space-y-10">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
               {/* Left: Identity Section */}
               <div className="lg:col-span-6 space-y-8">
                  <div className="bg-white rounded-[40px] p-10 border border-gray-100 shadow-xl shadow-slate-100 relative overflow-hidden group">
                     <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full blur-3xl opacity-50 -translate-y-1/2 translate-x-1/2" />
                     <div className="relative z-10 space-y-8">
                        <div className="flex items-center gap-5 pb-6 border-b border-gray-50">
                           <div className="p-4 bg-indigo-600 text-white rounded-3xl shadow-lg shadow-indigo-100"><TbLayoutColumns size={32} /></div>
                           <div><h4 className="text-xl font-bold text-slate-800 tracking-tight">ข้อมูลประจำตัวรถ</h4><p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">Vehicle Identity</p></div>
                        </div>
                        <div className="space-y-5">
                           <div className="flex items-center gap-4">
                              <label className={sideLabel}>เลขตัวถัง <span className="text-red-500">*</span></label>
                              <div className="flex-1 flex gap-2.5">
                                 <input readOnly value={formData.chassis_no} placeholder="ค้นหาใบรับรถ..." className={`${classicInput} font-mono border-indigo-50 bg-indigo-50/20 text-indigo-700 cursor-pointer caret-transparent`} onClick={() => setModal('chassis', true)} />
                                 <button onClick={() => setModal('chassis', true)} className={lookupBtn}><FaBoxOpen size={16} /></button>
                              </div>
                           </div>
                           <div className="flex items-center gap-4"><label className={sideLabel}>เลขเครื่อง</label><input value={formData.engine_no} onChange={e => setFormData(p => ({ ...p, engine_no: e.target.value }))} className={`${classicInput} font-mono`} /></div>
                           <div className="flex items-center gap-4"><label className={sideLabel}>ยี่ห้อรถ</label>
                              <div className="flex-1 flex gap-2.5"><input value={formData.brand} readOnly className={readOnlyInput} /><button onClick={() => setModal('brand', true)} className={lookupBtn}><FaBoxOpen size={16} /></button></div>
                           </div>
                           <div className="flex items-center gap-4"><label className={sideLabel}>รุ่น (Model)</label>
                              <div className="flex-1 flex gap-2.5"><input value={formData.model} readOnly className={readOnlyInput} /><button onClick={() => setModal('model', true)} className={lookupBtn}><FaBoxOpen size={16} /></button></div>
                           </div>
                           <div className="flex items-center gap-4"><label className={sideLabel}>สีรถ (Color)</label>
                              <div className="flex-1 flex gap-2.5"><input value={formData.color} readOnly className={readOnlyInput} /><button onClick={() => setModal('color', true)} className={lookupBtn}><FaBoxOpen size={16} /></button></div>
                           </div>
                           <div className="flex items-center gap-4"><label className={sideLabel}>รหัสผู้รับรถ</label>
                              <div className="flex-1 flex gap-2.5"><input value={formData.receiver_code} onChange={e => setFormData(p => ({ ...p, receiver_code: e.target.value }))} className={classicInput} /><button onClick={() => setModal('receiver', true)} className={lookupBtn}><FaBoxOpen size={16} /></button></div>
                           </div>
                        </div>
                     </div>
                  </div>

                  {selectedVehicle && (
                    <div className="bg-slate-900 rounded-[32px] p-8 text-white shadow-2xl animate-in slide-in-from-left-4 duration-500 relative overflow-hidden">
                       <div className="absolute top-0 right-0 p-8 opacity-10"><TbInfoCircle size={100} /></div>
                       <div className="relative z-10 grid grid-cols-2 gap-6">
                          <div className="col-span-2 border-b border-white/10 pb-4 flex items-center gap-2">
                             <div className={`w-2 h-2 rounded-full ${selectedVehicle.status === 'S' ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                             <span className="text-[10px] uppercase font-black text-white/50 tracking-widest">Status: {selectedVehicle.status === 'S' ? 'Sold' : 'Active Stock'}</span>
                          </div>
                          <div><p className="text-[10px] text-white/30 uppercase font-black mb-1">คลังที่เก็บ</p><p className="font-bold text-sm tracking-tight">{selectedVehicle.warehouse_name || 'ศูนย์ใหญ่ (HQ)'}</p></div>
                          <div><p className="text-[10px] text-white/30 uppercase font-black mb-1">วันที่มีผลล่าสุด</p><p className="font-bold text-sm font-mono tracking-tighter">28/04/2026</p></div>
                       </div>
                    </div>
                  )}
               </div>

               {/* Right: Technical Section */}
               <div className="lg:col-span-6 space-y-8">
                  <div className="bg-white rounded-[40px] p-10 border border-gray-100 shadow-xl shadow-slate-100 flex flex-col h-full relative overflow-hidden">
                     <div className="flex items-center gap-5 pb-6 border-b border-gray-50 mb-8">
                        <div className="p-4 bg-slate-50 text-slate-400 rounded-3xl border border-slate-100"><TbSettingsCode size={32} /></div>
                        <div><h4 className="text-xl font-bold text-slate-800 tracking-tight">รายละเอียดเทคนิค</h4><p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-1">Tech Specs & Logistics</p></div>
                     </div>
                     <div className="space-y-5">
                        <div className="flex items-center gap-4"><label className={sideLabel}>เลขสัญญา</label><input value={formData.contract_no} onChange={e => setFormData(p => ({ ...p, contract_no: e.target.value }))} className={`${classicInput} font-mono font-bold text-emerald-700 bg-emerald-50/20 border-emerald-50 shadow-inner`} /></div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="flex flex-col gap-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">ประเภทการขาย</label><input value={formData.sale_type} onChange={e => setFormData(p => ({ ...p, sale_type: e.target.value }))} className={`${classicInput} text-center`} /></div>
                           <div className="flex flex-col gap-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">เกรด (ขาเข้า)</label>
                              <select value={formData.grade_in} onChange={e => setFormData(p => ({ ...p, grade_in: e.target.value }))} className={classicInput}>
                                 {['A+', 'A', 'B', 'C', 'D'].map(g => <option key={g} value={g}>{g}</option>)}
                              </select>
                           </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="flex flex-col gap-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">เลขไมล์</label><input type="number" value={formData.mileage} onChange={e => setFormData(p => ({ ...p, mileage: e.target.value }))} className={`${classicInput} text-right`} /></div>
                           <div className="flex flex-col gap-2"><label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">เกรด (ขาออก)</label>
                              <select value={formData.grade_out} onChange={e => setFormData(p => ({ ...p, grade_out: e.target.value }))} className={classicInput}>
                                 {['A+', 'A', 'B', 'C', 'D'].map(g => <option key={g} value={g}>{g}</option>)}
                              </select>
                           </div>
                        </div>
                        <div className="flex items-center gap-4 pt-6 border-t border-slate-50"><label className={sideLabel}>เลขที่แจ้งย้าย</label><input value={formData.transfer_no} onChange={e => setFormData(p => ({ ...p, transfer_no: e.target.value }))} className={classicInput} /></div>
                        <div className="flex items-center gap-4"><label className={sideLabel}>วันที่แจ้งย้าย</label><input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={classicInput} /></div>
                     </div>
                     <div className="mt-8 bg-indigo-50/30 border border-indigo-100 rounded-2xl px-6 py-4 flex items-center gap-6">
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

        <LookupModal open={modals.chassis} title="ค้นหาและเลือกใบรับรถ" data={[
          { id: 1, chassis_no: 'MLH-PCX-2401', brand: 'Honda', model: 'PCX 160cc', color: 'White', status: 'N', warehouse_name: 'คลังหลัก (HQ)' },
          { id: 2, chassis_no: 'MLH-WAVE-2402', brand: 'Honda', model: 'Wave 125i', color: 'Red', status: 'S', warehouse_name: 'สาขาบางนา' },
          { id: 3, chassis_no: 'MLY-NMAX-2403', brand: 'Yamaha', model: 'NMAX 155', color: 'Grey', status: 'V' },
        ]} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model', label: 'รุ่นรถ' }, { key: 'status', label: 'สถานะ' }]} 
        onSelect={(v: any) => { 
          setFormData(p => ({ ...p, chassis_no: v.chassis_no, brand: v.brand || '', model: v.model || '', color: v.color || '', engine_no: v.engine_no || '' })); 
          setSelectedVehicle(v);
          setModal('chassis', false); 
        }} onClose={() => setModal('chassis', false)} />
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
