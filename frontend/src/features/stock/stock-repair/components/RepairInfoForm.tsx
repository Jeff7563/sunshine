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
  // 🎯 Easy to Read + Top Label Styling
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-white font-bold transition-all shadow-sm";
  const requiredInput = `${classicInput}`;
  const topLabel = "block text-[14px] font-bold text-gray-800 mb-2 ml-1"; // Bold & Dark as per "Easy to Read" image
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
            <h4 className="text-xl font-bold text-gray-800">บันทึกข้อมูลงานซ่อมและเบิกอะไหล่</h4>
            <p className="text-xs text-gray-400 mt-1">Vehicle Repair & Spare Parts Records</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 relative z-10">

          {/* Left Column: Core Document Data (4 cols) */}
          <div className="xl:col-span-4 space-y-6">
             <div className="flex flex-col">
                <label className={topLabel}>เลขที่ JOB <span className="text-red-500">*</span></label>
                <div className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-xl text-sm font-bold text-gray-400">
                  {formData.job_no}
                </div>
             </div>
             <div className="flex flex-col">
                <label className={topLabel}>วันที่บันทึก <span className="text-red-500">*</span></label>
                <div className="relative">
                   <TbCalendarStats className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                   <input type="date" value={formData.record_date} onChange={e => setFormData({ ...formData, record_date: e.target.value })} className={`${requiredInput} pl-12`} />
                </div>
             </div>
             <div className="flex flex-col">
                <label className={topLabel}>สาขาที่บันทึก <span className="text-red-500">*</span></label>
                <div className="flex gap-1.5">
                  <input type="text" readOnly value={branches.find(b => b.id === formData.branch_id)?.branch_name ?? ''} placeholder="เลือกสาขาที่บันทึก..." className={`${requiredInput} cursor-pointer caret-transparent`} onClick={() => setBranchModalOpen(true)} />
                  <button type="button" onClick={() => setBranchModalOpen(true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                </div>
             </div>
             <div className="flex flex-col">
                <label className={topLabel}>หมายเลขตัวถัง <span className="text-red-500">*</span></label>
                <div className="flex gap-1.5">
                  <input type="text" value={formData.chassis_no} onChange={e => setFormData({ ...formData, chassis_no: e.target.value })} placeholder="ค้นหาหรือคีย์เลขตัวถัง..." className={`${requiredInput} font-mono`} />
                  <button type="button" onClick={() => setChassisModalOpen(true)} className={lookupBtn}><FaBoxOpen size={14} className="text-gray-400" /></button>
                </div>
             </div>
          </div>

          {/* Middle Column: Vehicle Detail (4 cols) */}
          <div className="xl:col-span-4 space-y-6">
             <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                   <label className={topLabel}>ยี่ห้อรถ</label>
                   <input type="text" value={formData.brand} onChange={e => setFormData({ ...formData, brand: e.target.value })} className={classicInput} placeholder="ระบุยี่ห้อ..." />
                </div>
                <div className="flex flex-col">
                   <label className={topLabel}>รุ่นรถ</label>
                   <input type="text" value={formData.model} onChange={e => setFormData({ ...formData, model: e.target.value })} className={classicInput} placeholder="ระบุรุ่น..." />
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                   <label className={topLabel}>แบบรุ่น</label>
                   <input type="text" value={formData.sub_model} onChange={e => setFormData({ ...formData, sub_model: e.target.value })} className={classicInput} placeholder="ระบุแบบรุ่น..." />
                </div>
                <div className="flex flex-col">
                   <label className={topLabel}>สีตัวรถ</label>
                   <input type="text" value={formData.color} onChange={e => setFormData({ ...formData, color: e.target.value })} className={classicInput} placeholder="ระบุสี..." />
                </div>
             </div>
             <div className="flex flex-col">
                <label className={topLabel}>ทะเบียนรถ</label>
                <input type="text" value={formData.license_plate} onChange={e => setFormData({ ...formData, license_plate: e.target.value })} className={classicInput} placeholder="เช่น 1กข-1234" />
             </div>
             
             {/* 🎮 Vehicle Grade Switcher */}
             <div className="pt-2">
                <label className={topLabel}>เกรดรถ (ออก)</label>
                <div className="bg-gray-100 p-1 rounded-2xl flex items-center gap-1 border border-gray-200">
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

          {/* Right Column: Staff & Financials (4 cols) */}
          <div className="xl:col-span-4">
             <div className="h-full bg-indigo-50/50 rounded-3xl p-8 border border-indigo-100/50 shadow-sm relative overflow-hidden transition-all group/card hover:shadow-md">
                <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-200 rounded-full blur-[80px] opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                
                <div className="flex items-center gap-3 mb-8 relative z-10 border-b border-indigo-100 pb-5">
                   <div className="p-2.5 bg-indigo-500 text-white rounded-xl shadow-lg">
                      <TbUserCircle size={24} />
                   </div>
                   <h5 className="text-lg font-bold text-gray-800">พนักงาน & ภาษี</h5>
                </div>

                <div className="space-y-6 relative z-10">
                   <div className="flex flex-col">
                      <label className={`${topLabel} text-indigo-900`}>พนักงานผู้บันทึก</label>
                      <div className="flex gap-2">
                        <div 
                          onClick={() => setStaffModalOpen(true)}
                          className="flex-1 bg-white border border-indigo-100/50 px-4 py-2.5 rounded-xl text-sm font-bold text-indigo-800 cursor-pointer shadow-sm hover:border-indigo-400 transition-all"
                        >
                          {formData.staff_id || 'ระบุพนักงาน...'}
                        </div>
                        <button type="button" onClick={() => setStaffModalOpen(true)} className="w-11 h-11 bg-white border border-indigo-100/50 text-indigo-500 hover:bg-indigo-500 hover:text-white rounded-xl flex items-center justify-center shadow-sm active:scale-90 transition-all">
                          <FaBoxOpen size={14} />
                        </button>
                      </div>
                   </div>

                   <div className="flex flex-col">
                      <label className={`${topLabel} text-indigo-900`}>ช่างเทคนิค</label>
                      <div className="flex gap-2">
                        <div 
                          onClick={() => setMechanicModalOpen(true)}
                          className="flex-1 bg-white border border-indigo-100/50 px-4 py-2.5 rounded-xl text-sm font-bold text-indigo-800 cursor-pointer shadow-sm hover:border-indigo-400 transition-all"
                        >
                          {formData.mechanic_id || 'ระบุช่าง...'}
                        </div>
                        <button type="button" onClick={() => setMechanicModalOpen(true)} className="w-11 h-11 bg-white border border-indigo-100/50 text-indigo-500 hover:bg-indigo-500 hover:text-white rounded-xl flex items-center justify-center shadow-sm active:scale-90 transition-all">
                          <FaBoxOpen size={14} />
                        </button>
                      </div>
                   </div>

                   {/* 🧾 VAT Rate Switcher */}
                   <div className="pt-4 border-t border-indigo-100 flex flex-col gap-3">
                      <div className="flex justify-between items-center pr-1">
                         <label className={`${topLabel} text-indigo-900 mb-0`}>อัตราภาษี (VAT %)</label>
                         <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 rounded-lg border border-indigo-100">{formData.vat_rate}%</span>
                      </div>
                      <div className="bg-indigo-100/50 p-1.5 rounded-2xl flex items-center gap-1.5 border border-indigo-100 shadow-inner">
                         <button
                           type="button"
                           onClick={() => setFormData({ ...formData, vat_rate: 0 })}
                           className={`flex-1 py-1.5 rounded-xl text-sm font-bold transition-all ${formData.vat_rate === 0 ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-indigo-600'}`}
                         >
                           No VAT
                         </button>
                         <button
                           type="button"
                           onClick={() => setFormData({ ...formData, vat_rate: 7 })}
                           className={`flex-1 py-1.5 rounded-xl text-sm font-bold transition-all ${formData.vat_rate === 7 ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-indigo-600'}`}
                         >
                           7%
                         </button>
                         <div className="w-px h-6 bg-indigo-200"></div>
                         <div className={`p-1 px-3 flex items-center gap-1.5 ${formData.vat_rate !== 0 && formData.vat_rate !== 7 ? 'bg-white rounded-xl shadow-sm' : ''}`}>
                            <span className="text-[11px] font-bold text-gray-400">Other:</span>
                            <input 
                               type="number" 
                               className="w-8 bg-transparent text-sm font-bold outline-none text-indigo-600"
                               value={formData.vat_rate !== 0 && formData.vat_rate !== 7 ? formData.vat_rate : ''}
                               onChange={(e) => setFormData({ ...formData, vat_rate: Number(e.target.value) })}
                            />
                         </div>
                      </div>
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
