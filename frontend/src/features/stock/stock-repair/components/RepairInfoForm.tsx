import { TbReceiptTax, TbTruckDelivery, TbUserCircle, TbCalendarStats } from 'react-icons/tb';
import { FaBoxOpen } from 'react-icons/fa6';
import type { StockRepairFormData } from '../types';

interface RepairInfoFormProps {
  formData: StockRepairFormData;
  setFormData: (data: StockRepairFormData) => void;
  branches: any[];
  setBranchModalOpen: (open: boolean) => void;
  setStaffModalOpen: (open: boolean) => void;
  setMechanicModalOpen: (open: boolean) => void;
  setChassisModalOpen: (open: boolean) => void;
}

const RepairInfoForm = ({
  formData,
  setFormData,
  branches,
  setBranchModalOpen,
  setStaffModalOpen,
  setMechanicModalOpen,
  setChassisModalOpen
}: RepairInfoFormProps) => {
  // 🎨 Easy to Read Styling (Matching the user's reference image)
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white font-black text-gray-900 transition-all shadow-sm";
  const requiredInput = `${classicInput}`;
  const sideLabel = "w-36 text-right text-[13px] font-bold text-gray-600 tracking-tight shrink-0"; // Sharp Gray Labels
  const lookupBtn = "px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-all active:scale-95 shadow-sm";

  const grades = [
    { id: 'A+', label: 'เกรด A+', color: 'bg-emerald-600' },
    { id: 'A', label: 'เกรด A', color: 'bg-emerald-500' },
    { id: 'B', label: 'เกรด B', color: 'bg-blue-500' },
    { id: 'C', label: 'เกรด C', color: 'bg-amber-500' },
  ];

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-xl shadow-gray-200/30 relative overflow-hidden transition-all">
        {/* Decorative background element */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-accent-50 rounded-full blur-[100px] opacity-20 pointer-events-none" />
        
        <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-6 relative z-10">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl border border-orange-100">
            <TbTruckDelivery size={28} />
          </div>
          <div>
            <h4 className="text-xl font-bold text-gray-800">บันทึกข้อมูลเอกสารรับรถเข้าสต็อก</h4>
            <p className="text-xs text-gray-400 mt-1">กรอกรายละเอียดเพื่อเปิด JOB งานซ่อมและบันทึกต้นทุน</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 relative z-10">

          {/* Left Column: Document Data */}
          <div className="xl:col-span-5 space-y-6">
             <div className="flex items-center gap-4">
                <label className={sideLabel}>เลขที่ JOB <span className="text-red-500">*</span></label>
                <div className="flex-1 bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-xl text-sm font-bold text-gray-400">
                  {formData.job_no}
                </div>
             </div>
             <div className="flex items-center gap-4">
                <label className={sideLabel}>วันที่บันทึก <span className="text-red-500">*</span></label>
                <input type="date" value={formData.record_date} onChange={e => setFormData({ ...formData, record_date: e.target.value })} className={requiredInput} />
             </div>
             <div className="flex items-center gap-4">
                <label className={sideLabel}>สาขาที่บันทึก <span className="text-red-500">*</span></label>
                <div className="flex-1 flex gap-1.5">
                  <input type="text" readOnly value={branches.find(b => b.id === formData.branch_id)?.branch_name ?? ''} placeholder="เลือกสาขาที่บันทึก..." className={`${requiredInput} cursor-pointer caret-transparent`} onClick={() => setBranchModalOpen(true)} />
                  <button type="button" onClick={() => setBranchModalOpen(true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                </div>
             </div>
             <div className="flex items-center gap-4">
                <label className={sideLabel}>หมายเลขตัวถัง <span className="text-red-500">*</span></label>
                <div className="flex-1 flex gap-1.5">
                  <input type="text" value={formData.chassis_no} onChange={e => setFormData({ ...formData, chassis_no: e.target.value })} placeholder="ค้นหาหรือคีย์เลขตัวถัง..." className={`${requiredInput} font-mono`} />
                  <button type="button" onClick={() => setChassisModalOpen(true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                </div>
             </div>
          </div>

          {/* Middle Column: Vehicle Detail */}
          <div className="xl:col-span-1 border-r border-gray-100 hidden xl:block" />

          <div className="xl:col-span-6 space-y-5">
             <div className="flex items-center gap-4">
                <label className={sideLabel}>ยี่ห้อรถ</label>
                <input type="text" value={formData.brand} onChange={e => setFormData({ ...formData, brand: e.target.value })} className={classicInput} placeholder="ระบุยี่ห้อ..." />
             </div>
             <div className="flex items-center gap-4">
                <label className={sideLabel}>รุ่นรถ</label>
                <input type="text" value={formData.model} onChange={e => setFormData({ ...formData, model: e.target.value })} className={classicInput} placeholder="ระบุรุ่น..." />
             </div>
             <div className="flex items-center gap-4">
                <label className={sideLabel}>แบบรุ่น</label>
                <input type="text" value={formData.sub_model} onChange={e => setFormData({ ...formData, sub_model: e.target.value })} className={classicInput} placeholder="ระบุแบบรุ่น..." />
             </div>
             <div className="flex items-center gap-4">
                <label className={sideLabel}>สีตัวรถ</label>
                <input type="text" value={formData.color} onChange={e => setFormData({ ...formData, color: e.target.value })} className={classicInput} placeholder="ระบุสี..." />
             </div>
             <div className="flex items-center gap-4">
                <label className={sideLabel}>ทะเบียนรถ</label>
                <input type="text" value={formData.license_plate} onChange={e => setFormData({ ...formData, license_plate: e.target.value })} className={classicInput} placeholder="เช่น 1กข-1234" />
             </div>
             
             <div className="flex items-center gap-4 pt-2">
                <label className={sideLabel}>เกรดรถ (ออก)</label>
                <div className="flex-1 bg-gray-50 p-1 rounded-2xl flex items-center gap-1 border border-gray-200">
                   {grades.map(g => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, current_status: g.id })}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${formData.current_status === g.id ? `${g.color} text-white shadow-md` : 'text-gray-400 hover:text-gray-600'}`}
                      >
                        {g.label}
                      </button>
                   ))}
                </div>
             </div>
          </div>
        </div>

        {/* Lower Section: Personnel & VAT */}
        <div className="mt-12 pt-10 border-t border-gray-50 grid grid-cols-1 xl:grid-cols-2 gap-12">
            <div className="space-y-6">
               <div className="flex items-center gap-3 mb-4">
                  <TbUserCircle className="text-indigo-500" size={24} />
                  <h5 className="font-bold text-gray-800">ข้อมูลพนักงานผู้บันทึก</h5>
               </div>
               <div className="flex items-center gap-4">
                  <label className={sideLabel}>ผู้บันทึก</label>
                  <div className="flex-1 flex gap-1.5">
                    <input type="text" readOnly value={formData.staff_id} placeholder="ระบุพนักงาน..." className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setStaffModalOpen(true)} />
                    <button type="button" onClick={() => setStaffModalOpen(true)} className={lookupBtn}><FaBoxOpen size={14} /></button>
                  </div>
               </div>
               <div className="flex items-center gap-4">
                  <label className={sideLabel}>ช่างซ่อม</label>
                  <div className="flex-1 flex gap-1.5">
                    <input type="text" readOnly value={formData.mechanic_id} placeholder="ระบุช่าง..." className={`${classicInput} cursor-pointer caret-transparent`} onClick={() => setMechanicModalOpen(true)} />
                    <button type="button" onClick={() => setMechanicModalOpen(true)} className={lookupBtn}><FaBoxOpen size={14} /></button>
                  </div>
               </div>
            </div>

            <div className="space-y-6">
               <div className="flex items-center gap-3 mb-4">
                  <TbReceiptTax className="text-indigo-500" size={24} />
                  <h5 className="font-bold text-gray-800">อัตราภาษีมูลค่าเพิ่ม</h5>
               </div>
               <div className="flex items-center gap-4">
                  <label className={sideLabel}>อัตราภาษี (VAT %)</label>
                  <div className="flex-1 bg-gray-50 p-1 rounded-2xl flex items-center gap-2 border border-gray-200">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, vat_rate: 0 })}
                        className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${formData.vat_rate === 0 ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-indigo-600'}`}
                      >
                        No VAT
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, vat_rate: 7 })}
                        className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${formData.vat_rate === 7 ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-indigo-600'}`}
                      >
                        7%
                      </button>
                      <div className="w-px h-6 bg-gray-200"></div>
                      <div className={`p-1 px-3 flex items-center gap-2 ${formData.vat_rate !== 0 && formData.vat_rate !== 7 ? 'bg-white rounded-xl shadow-sm' : ''}`}>
                         <span className="text-[11px] font-bold text-gray-400">Other:</span>
                         <input 
                            type="number" 
                            className="w-10 bg-transparent text-sm font-bold outline-none text-indigo-600"
                            value={formData.vat_rate !== 0 && formData.vat_rate !== 7 ? formData.vat_rate : ''}
                            onChange={(e) => setFormData({ ...formData, vat_rate: Number(e.target.value) })}
                         />
                         <span className="text-xs font-bold text-gray-300">%</span>
                      </div>
                  </div>
               </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default RepairInfoForm;
