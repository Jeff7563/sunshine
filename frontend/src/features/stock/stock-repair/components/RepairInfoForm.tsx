import { TbReceiptTax, TbTruckDelivery, TbUserCircle, TbCalendarStats, TbFolder } from 'react-icons/tb';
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
  // 🎯 High-Contrast Premium Styling
  const classicInput = "w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-900 transition-all shadow-sm";
  const requiredInput = "w-full px-4 py-2.5 rounded-xl border border-indigo-200 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-indigo-50/20 font-semibold text-gray-900 transition-all shadow-sm";
  const sideLabel = "w-[140px] shrink-0 text-right text-base font-semibold text-gray-700 leading-tight";
  const lookupBtn = "px-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-all  shadow-sm";

  const grades = [
    { id: 'A+', label: 'เกรด A+', color: 'bg-emerald-600 shadow-emerald-200' },
    { id: 'A', label: 'เกรด A', color: 'bg-emerald-500 shadow-emerald-100' },
    { id: 'B', label: 'เกรด B', color: 'bg-blue-500 shadow-blue-100' },
    { id: 'C', label: 'เกรด C', color: 'bg-amber-500 shadow-amber-100' },
  ];

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <div className="bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-xl shadow-gray-200/30 relative overflow-hidden transition-all group/container">
        {/* Decorative background element */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-accent-50 rounded-full blur-[100px] opacity-20 pointer-events-none group-hover/container:opacity-30 transition-opacity" />

        <div className="flex items-center gap-4 mb-10 border-b border-gray-50 pb-6 relative z-10">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl border border-orange-100 shadow-sm transition-transform group-hover/container:scale-110">
            <TbTruckDelivery size={28} />
          </div>
          <div>
            <h4 className="text-xl font-semibold text-gray-800 tracking-tight">บันทึกข้อมูลเอกสารรับซ่อมรถ (Repair JOB)</h4>
            <p className="text-[11px] font-semibold text-gray-600 uppercase tracking-[0.2em] mt-1">กรอกรายละเอียดเพื่อเปิด JOB งานซ่อมและบันทึกต้นทุนแฝง</p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-x-14 gap-y-8 relative z-10">

          {/* Left Column: Document Data */}
          <div className="xl:col-span-5 space-y-6">
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>เลขที่ JOB <span className="text-red-500">*</span></label>
              <div className="flex-1 bg-gray-50 border border-gray-100 px-5 py-3 rounded-xl text-sm font-semibold text-gray-400 italic shadow-inner">
                {formData.job_no || 'SYSTEM GENERATED'}
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>วันที่บันทึก <span className="text-red-500">*</span></label>
              <input type="date" value={formData.record_date} onChange={e => setFormData({ ...formData, record_date: e.target.value })} className={`${requiredInput} group-hover/field:border-indigo-400 transition-colors`} />
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>สาขาที่รับงาน <span className="text-red-500">*</span></label>
              <div className="flex-1 flex">
                <input type="text" readOnly value={branches.find(b => b.id === formData.branch_id)?.branch_name ?? ''} className="w-full px-4 py-2.5 rounded-xl border border-indigo-200 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-indigo-50/20 font-semibold text-gray-900 transition-all shadow-sm cursor-pointer caret-transparent group-hover/field:border-indigo-400 rounded-r-none border-r-0" onClick={() => setBranchModalOpen(true)} />
                <button type="button" onClick={() => setBranchModalOpen(true)} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>หมายเลขตัวถัง <span className="text-red-500">*</span></label>
              <div className="flex-1 flex">
                <input type="text" value={formData.chassis_no} onChange={e => setFormData({ ...formData, chassis_no: e.target.value.toUpperCase() })} className="w-full px-4 py-2.5 rounded-xl border border-indigo-200 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none bg-indigo-50/20 font-semibold text-gray-900 transition-all shadow-sm uppercase tracking-widest group-hover/field:border-indigo-400 rounded-r-none border-r-0" />
                <button type="button" onClick={() => setChassisModalOpen(true)} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
              </div>
            </div>
          </div>

          {/* Middle Column: Visual Divider */}
          <div className="xl:col-span-1 flex justify-center hidden xl:flex">
            <div className="w-px h-full bg-gradient-to-b from-transparent via-gray-100 to-transparent" />
          </div>

          {/* Right Column: Vehicle Specifics */}
          <div className="xl:col-span-6 space-y-6">
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>ยี่ห้อรถ</label>
              <input type="text" value={formData.brand} onChange={e => setFormData({ ...formData, brand: e.target.value })} className={`${classicInput} group-hover/field:border-accent-300 transition-colors uppercase`} />
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>รุ่น</label>
              <input type="text" value={formData.model_desc} onChange={e => setFormData({ ...formData, model_desc: e.target.value })} className={`${classicInput} flex-1 group-hover/field:border-accent-300 transition-colors`} />
              <label className="text-sm font-semibold text-gray-900 shrink-0 px-2">แบบ</label>
              <input type="text" value={formData.sub_model} onChange={e => setFormData({ ...formData, sub_model: e.target.value })} className={`${classicInput} flex-1 group-hover/field:border-accent-300 transition-colors`} />
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>สีตัวรถ</label>
              <input type="text" value={formData.color} onChange={e => setFormData({ ...formData, color: e.target.value })} className={`${classicInput} group-hover/field:border-accent-300 transition-colors`} />
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>ทะเบียนรถ</label>
              <input type="text" value={formData.license_plate} onChange={e => setFormData({ ...formData, license_plate: e.target.value })} className={`${classicInput} group-hover/field:border-accent-300 transition-colors uppercase tracking-tight`} />
            </div>

            <div className="flex items-center gap-4 pt-2">
              <label className={sideLabel}>เกรดรถ (ขาออก)</label>
              <div className="flex-1 bg-gray-50 p-1 rounded-2xl flex items-center gap-1 border border-gray-100 shadow-inner">
                {grades.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, current_status: g.id as any })}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all  ${formData.current_status === g.id ? `${g.color} text-white shadow-lg scale-[1.05]` : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Personnel & Settings Section */}
        <div className="mt-12 pt-10 border-t border-gray-50 grid grid-cols-1 xl:grid-cols-2 gap-x-20 gap-y-10 relative z-10">
          {/* Staff / Mechanic */}
          <div className="space-y-6">
            <div className="flex items-center gap-4 mb-4 border-l-4 border-indigo-400 pl-4">
              <TbUserCircle className="text-indigo-500" size={24} />
              <h5 className="font-semibold text-gray-800 tracking-tight">ข้อมูลผู้รับผิดชอบ (Personnel)</h5>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>ผู้บันทึก</label>
              <div className="flex-1 flex">
                <input type="text" readOnly value={formData.staff_id} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-900 transition-all shadow-sm cursor-pointer caret-transparent group-hover/field:border-accent-300 rounded-r-none border-r-0" onClick={() => setStaffModalOpen(true)} />
                <button type="button" onClick={() => setStaffModalOpen(true)} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
              </div>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>ช่างประจำงาน</label>
              <div className="flex-1 flex">
                <input type="text" readOnly value={formData.mechanic_id} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 outline-none bg-white font-semibold text-gray-900 transition-all shadow-sm cursor-pointer caret-transparent group-hover/field:border-accent-300 rounded-r-none border-r-0" onClick={() => setMechanicModalOpen(true)} />
                <button type="button" onClick={() => setMechanicModalOpen(true)} className="w-12 bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600 transition-all rounded-r-xl border border-orange-500 shrink-0"><TbFolder size={18} /></button>
              </div>
            </div>
          </div>

          {/* Tax Settings */}
          <div className="space-y-6">
            <div className="flex items-center gap-4 mb-4 border-l-4 border-emerald-400 pl-4">
              <TbReceiptTax className="text-emerald-500" size={24} />
              <h5 className="font-semibold text-gray-800 tracking-tight">การตั้งค่าภาษี (VAT Settings)</h5>
            </div>
            <div className="flex items-center gap-4 group/field">
              <label className={sideLabel}>อัตรา VAT (%)</label>
              <div className="flex-1 bg-gray-50 p-1.5 rounded-2xl flex items-center gap-2 border border-gray-100 shadow-inner">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, vat_rate: 0 })}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${formData.vat_rate === 0 ? 'bg-white text-emerald-700 shadow-md border border-gray-100' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  Non-VAT (0%)
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, vat_rate: 7 })}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${formData.vat_rate === 7 ? 'bg-white text-emerald-700 shadow-md border border-gray-100' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  VAT 7%
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepairInfoForm;
