import { useState } from 'react';
import { FaFloppyDisk, FaBoxOpen } from 'react-icons/fa6';
import { TbEdit, TbUserCircle, TbCalendarSearch, TbPlus, TbSettingsCode, TbLayoutColumns, TbInfoCircle } from 'react-icons/tb';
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
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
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
    void Swal.fire({ icon: 'success', title: 'บันทึกการแก้ไขสำเร็จ', timer: 1500, showConfirmButton: false });
    handleNew();
  };

  const sideLabel = "w-32 text-right text-[12px] font-bold text-gray-400 tracking-tight shrink-0";
  const classicInput = "w-full px-4 py-2 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white transition-all";
  const readOnlyInput = "w-full px-4 py-2 rounded-xl border border-gray-100 text-sm font-semibold text-gray-400 bg-gray-50/50 outline-none cursor-default";
  const lookupBtn = "px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-white hover:text-indigo-600 hover:border-indigo-300 flex items-center justify-center transition-all active:scale-95 text-gray-400";

  return (
    <div className="animate-in fade-in duration-500 relative min-h-0 bg-white font-sans">
      <div className="flex flex-col h-full overflow-y-auto pb-10">
        {/* Header */}
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/95 px-8 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-4">
            <PageHeader icon={TbEdit} title="แก้ไขรายละเอียดรถ (FChgEngno)" breadcrumbs={[{ label: 'เพิ่มเติม' }, { label: 'แก้ไขข้อมูลรถ', active: true }]} />
            <div className="w-px h-8 bg-gray-100 mx-2" />
            <button type="button" onClick={handleNew} className="px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl font-bold text-[13px] flex items-center gap-2 hover:bg-emerald-100 transition-all active:scale-95">
               <TbPlus size={18} /> รายการใหม่
            </button>
          </div>
          <button onClick={handleSubmit} className="px-10 py-3 bg-indigo-600 text-white rounded-[20px] hover:bg-indigo-700 text-[14px] font-bold flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-indigo-100"><FaFloppyDisk className="w-5 h-5" /> บันทึกการแก้ไข</button>
        </div>

        {/* Unified Content Grid */}
        <div className="p-8">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-10">
             
             {/* Left Column */}
             <div className="space-y-10">
                <div className="space-y-6">
                   <div className="flex items-center gap-3 pb-3 border-b border-gray-50">
                      <TbLayoutColumns size={20} className="text-indigo-500" />
                      <h4 className="text-[15px] font-black text-slate-800 uppercase tracking-tight">ข้อมูลประจำตัวรถ</h4>
                   </div>
                   <div className="space-y-4">
                      <div className="flex items-center gap-4">
                         <label className={sideLabel}>เลขตัวถัง <span className="text-red-500">*</span></label>
                         <div className="flex-1 flex gap-2">
                            <input readOnly value={formData.chassis_no} placeholder="ค้นหาใบรับรถ..." className={`${classicInput} font-mono bg-indigo-50/20 border-indigo-50 text-indigo-700 cursor-pointer`} onClick={() => setModal('chassis', true)} />
                            <button onClick={() => setModal('chassis', true)} className={lookupBtn}><FaBoxOpen size={16} /></button>
                         </div>
                      </div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>เลขเครื่อง</label><input value={formData.engine_no} onChange={e => setFormData(p => ({ ...p, engine_no: e.target.value }))} className={`${classicInput} font-mono`} /></div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>ยี่ห้อรถ</label>
                         <div className="flex-1 flex gap-2"><input value={formData.brand} readOnly className={readOnlyInput} /><button onClick={() => setModal('brand', true)} className={lookupBtn}><FaBoxOpen size={16} /></button></div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <div className="flex items-center gap-2"><label className="w-20 text-right text-[11px] font-bold text-gray-400 shrink-0">รุ่น (Model)</label><input value={formData.model} readOnly className={readOnlyInput} /></div>
                         <div className="flex items-center gap-2"><label className="w-12 text-right text-[11px] font-bold text-gray-400 shrink-0">แบบ</label><input value={formData.type_code} readOnly className={readOnlyInput} /></div>
                      </div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>สีรถ (Color)</label>
                         <div className="flex-1 flex gap-2"><input value={formData.color} readOnly className={readOnlyInput} /><button onClick={() => setModal('color', true)} className={lookupBtn}><FaBoxOpen size={16} /></button></div>
                      </div>
                      <div className="flex items-center gap-4">
                         <label className={sideLabel}>สถานะ (N/O)</label>
                         <div className="flex gap-8 px-2">
                            <label className="flex items-center gap-2 cursor-pointer group"><input type="radio" checked={formData.status === 'N'} onChange={() => setFormData(p => ({ ...p, status: 'N' }))} className="w-4 h-4 text-indigo-600 focus:ring-indigo-500" /><span className="text-[12px] font-bold text-gray-600">รถใหม่</span></label>
                            <label className="flex items-center gap-2 cursor-pointer group"><input type="radio" checked={formData.status === 'O'} onChange={() => setFormData(p => ({ ...p, status: 'O' }))} className="w-4 h-4 text-indigo-600 focus:ring-indigo-500" /><span className="text-[12px] font-bold text-gray-600">รถเก่า</span></label>
                         </div>
                      </div>
                      <div className="flex items-center gap-4"><label className={sideLabel}>รหัสผู้รับรถ</label>
                         <div className="flex-1 flex gap-2"><input value={formData.receiver_code} onChange={e => setFormData(p => ({ ...p, receiver_code: e.target.value }))} className={classicInput} /><button onClick={() => setModal('receiver', true)} className={lookupBtn}><FaBoxOpen size={16} /></button></div>
                      </div>
                   </div>
                </div>

                {/* Quality & Legend Box - Now Tighter */}
                <div className="bg-slate-50/50 rounded-3xl p-6 border border-gray-100 space-y-6">
                   <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1.5"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">เกรดสินค้า (ขาเข้า)</label><select value={formData.grade_in} onChange={e => setFormData(p => ({ ...p, grade_in: e.target.value }))} className={classicInput}>{['A+', 'A', 'B', 'C', 'D'].map(g => <option key={g}>{g}</option>)}</select></div>
                      <div className="space-y-1.5"><label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">เกรดสินค้า (ขาออก)</label><select value={formData.grade_out} onChange={e => setFormData(p => ({ ...p, grade_out: e.target.value }))} className={classicInput}>{['A+', 'A', 'B', 'C', 'D'].map(g => <option key={g}>{g}</option>)}</select></div>
                   </div>
                   <div className="pt-4 border-t border-gray-100">
                      <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-3">คำอธิบายประเภทการขาย</p>
                      <div className="flex gap-6 text-[12px] font-bold text-gray-400">
                         <div className="flex items-center gap-1.5"><span className="text-indigo-500">C:</span>ขายสด</div>
                         <div className="flex items-center gap-1.5"><span className="text-indigo-500">A:</span>ส่งเอเย่นต์</div>
                         <div className="flex items-center gap-1.5"><span className="text-indigo-500">F:</span>ส่งไฟแนนซ์</div>
                         <div className="flex items-center gap-1.5"><span className="text-indigo-500">H:</span>เช่าซื้อ</div>
                      </div>
                   </div>
                </div>
             </div>

             {/* Right Column */}
             <div className="space-y-10">
                <div className="space-y-6">
                   <div className="flex items-center gap-3 pb-3 border-b border-gray-50">
                      <TbSettingsCode size={20} className="text-slate-400" />
                      <h4 className="text-[15px] font-black text-slate-800 uppercase tracking-tight">เทคนิคและสัญญา</h4>
                   </div>
                   <div className="space-y-4">
                      <div className="flex items-center gap-4"><label className={sideLabel}>เลขสัญญา</label><input value={formData.contract_no} onChange={e => setFormData(p => ({ ...p, contract_no: e.target.value }))} className={`${classicInput} font-bold text-emerald-700 bg-emerald-50/10 border-emerald-50`} /></div>
                      <div className="grid grid-cols-2 gap-4">
                         <div className="flex items-center gap-2"><label className="w-32 text-right text-[11px] font-bold text-gray-400 shrink-0">ประเภทการขาย</label><input value={formData.sale_type} onChange={e => setFormData(p => ({ ...p, sale_type: e.target.value }))} className={classicInput} /></div>
                         <div className="flex items-center gap-2"><label className="w-16 text-right text-[11px] font-bold text-gray-400 shrink-0">เลขไมล์</label><input type="number" value={formData.mileage} onChange={e => setFormData(p => ({ ...p, mileage: e.target.value }))} className={`${classicInput} text-right`} /></div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                         <div className="flex items-center gap-2"><label className="w-32 text-right text-[11px] font-bold text-gray-400 shrink-0">ขนาด (ซีซี)</label><input type="number" value={formData.engine_size} onChange={e => setFormData(p => ({ ...p, engine_size: e.target.value }))} className={`${classicInput} text-right`} /></div>
                         <div className="flex items-center gap-2"><label className="w-16 text-right text-[11px] font-bold text-gray-400 shrink-0">กลุ่มสินค้า</label><input value={formData.product_group} onChange={e => setFormData(p => ({ ...p, product_group: e.target.value }))} className={classicInput} /></div>
                      </div>
                      <div className="pt-6 border-t border-gray-50 space-y-4">
                         <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-2"><label className="w-32 text-right text-[11px] font-bold text-gray-400 shrink-0">เลขที่แจ้งย้าย</label><input value={formData.transfer_no} onChange={e => setFormData(p => ({ ...p, transfer_no: e.target.value }))} className={classicInput} /></div>
                            <div className="flex items-center gap-2"><label className="w-16 text-right text-[11px] font-bold text-gray-400 shrink-0">วันที่</label><input type="date" value={formData.transfer_date} onChange={e => setFormData(p => ({ ...p, transfer_date: e.target.value }))} className={classicInput} /></div>
                         </div>
                         <div className="flex items-center gap-4"><label className={sideLabel}>เลขอ้างอิง</label><input value={formData.ref_no} onChange={e => setFormData(p => ({ ...p, ref_no: e.target.value }))} className={classicInput} /></div>
                      </div>
                   </div>
                </div>

                {/* Status Indicator */}
                {selectedVehicle && (
                  <div className="bg-indigo-600 rounded-3xl p-6 text-white shadow-xl flex items-center justify-between">
                     <div className="flex items-center gap-4">
                        <TbInfoCircle size={24} className="text-white/50" />
                        <div><p className="text-[10px] text-white/40 uppercase font-black tracking-widest">คลังปัจจุบัน</p><p className="font-bold text-[14px]">{selectedVehicle.warehouse_name || 'ศูนย์ใหญ่ (HQ)'}</p></div>
                     </div>
                     <span className={`px-4 py-1 rounded-full text-[11px] font-black uppercase ${selectedVehicle.status === 'S' ? 'bg-rose-500' : 'bg-emerald-400 text-slate-900'}`}>{selectedVehicle.status === 'S' ? 'Sold' : 'Active'}</span>
                  </div>
                )}
             </div>
          </div>
        </div>

        {/* Lookup Modals */}
        <LookupModal open={modals.chassis} title="ค้นหาและเลือกใบรับรถ" data={[{ id: 1, chassis_no: 'MLH-PCX-2401', brand: 'Honda', model: 'PCX 160cc', color: 'White', status: 'N', warehouse_name: 'คลังหลัก (HQ)' }]} columns={[{ key: 'chassis_no', label: 'เลขตัวถัง', width: '200px' }, { key: 'brand', label: 'ยี่ห้อ' }, { key: 'model', label: 'รุ่นรถ' }, { key: 'status', label: 'สถานะ' }]} onSelect={(v: any) => { setFormData(p => ({ ...p, chassis_no: v.chassis_no, brand: v.brand || '', model: v.model || '', color: v.color || '', engine_no: v.engine_no || '' })); setSelectedVehicle(v); setModal('chassis', false); }} onClose={() => setModal('chassis', false)} />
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
