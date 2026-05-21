import { TbReceiptTax, TbTools, TbUserCircle, TbUpload } from 'react-icons/tb';
import { FormInput, LookupInput } from '../../../components/FormElements';
import type { StockRepairFormData, BranchItem, VehicleGrade } from '../types';

interface RepairInfoFormProps {
  formData: StockRepairFormData;
  setFormData: (data: StockRepairFormData) => void;
  branches: StockBranch[];
  setBranchModalOpen: (open: boolean) => void;
  setStaffModalOpen: (open: boolean) => void;
  setMechanicModalOpen: (open: boolean) => void;
  setChassisModalOpen: (open: boolean) => void;
  onImportExcel: (e: React.ChangeEvent<HTMLInputElement>) => void;
  userName: string;
}

const RepairInfoForm = ({
  formData,
  setFormData,
  branches,
  setBranchModalOpen,
  setStaffModalOpen,
  setMechanicModalOpen,
  setChassisModalOpen,
  onImportExcel,
}: RepairInfoFormProps) => {
  const grades: { id: VehicleGrade; label: string; color: string }[] = [
    { id: 'A+', label: 'เน€เธเธฃเธ” A+', color: 'bg-emerald-600 shadow-emerald-200' },
    { id: 'A', label: 'เน€เธเธฃเธ” A', color: 'bg-emerald-500 shadow-emerald-100' },
    { id: 'B', label: 'เน€เธเธฃเธ” B', color: 'bg-blue-500 shadow-blue-100' },
    { id: 'C', label: 'เน€เธเธฃเธ” C', color: 'bg-amber-500 shadow-amber-100' },
  ];

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 relative z-10 items-start">
        {/* Main Document Section (8 cols) */}
        <div className="xl:col-span-8 bg-white rounded-[2.5rem] p-10 border border-gray-100 shadow-xl shadow-gray-200/30">
          <div className="flex items-center justify-between mb-10 border-b border-gray-50 pb-8 relative z-10">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl border border-orange-100 shadow-sm">
                <TbTools size={32} />
              </div>
              <div>
                <h4 className="text-2xl font-bold text-gray-800 tracking-tight">เธเธฑเธเธ—เธถเธเธเนเธญเธกเธนเธฅเน€เธญเธเธชเธฒเธฃเธฃเธฑเธเธเนเธญเธกเธฃเธ–</h4>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <input 
                id="repair-excel-import" 
                type="file" 
                accept=".xlsx, .xls, .csv" 
                className="hidden" 
                onChange={onImportExcel} 
              />
              <button
                type="button"
                onClick={() => document.getElementById('repair-excel-import')?.click()}
                className="px-6 py-2.5 bg-emerald-600 text-white rounded-2xl font-bold flex items-center gap-2 transition-all hover:bg-emerald-700 shadow-md shadow-emerald-200/50 hover:shadow-lg hover:-translate-y-0.5"
              >
                <TbUpload size={20} /> เธเธณเน€เธเนเธฒเธเนเธญเธกเธนเธฅ EXCEL
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
            <div className="space-y-2">
              <label className="text-base font-semibold text-slate-500 ml-1">เน€เธฅเธเธ—เธตเน JOB <span className="text-orange-500 font-normal text-xs ml-2">(Auto-run)</span></label>
              <div className="w-full px-5 py-3 rounded-xl border border-slate-100 bg-slate-50/50 text-base font-bold text-slate-900 shadow-sm">
                {formData.job_no || 'เธฃเธฐเธเธเธชเธฃเนเธฒเธเธญเธฑเธ•เนเธเธกเธฑเธ•เธด'}
              </div>
            </div>

            <FormInput
              label="เน€เธฅเธเธ—เธตเนเธเธฑเธเธ—เธถเธ (Manual)"
              value={formData.record_no || ''}
              onChange={e => setFormData({ ...formData, record_no: e.target.value })}
              placeholder="เธฃเธฐเธเธธเน€เธฅเธเธ—เธตเนเน€เธญเธเธชเธฒเธฃเธญเนเธฒเธเธญเธดเธ..."
              className="bg-orange-50/20 border-orange-100 text-orange-700 font-bold"
            />


            <FormInput
              label="เธงเธฑเธเธ—เธตเนเธเธฑเธเธ—เธถเธ"
              type="date"
              value={formData.record_date}
              onChange={e => setFormData({ ...formData, record_date: e.target.value })}
              required
            />

            <LookupInput
              label="เธชเธฒเธเธฒเธ—เธตเนเธฃเธฑเธเธเธฒเธ *"
              value={branches.find(b => b.id === formData.branch_id)?.branch_name ?? ''}
              onClick={() => setBranchModalOpen(true)}
              required
              placeholder="เน€เธฅเธทเธญเธเธชเธฒเธเธฒเธ—เธตเนเธฃเธฑเธเธเธฒเธ..."
            />

            <LookupInput
              label="เธซเธกเธฒเธขเน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ (CHASSIS NO.) *"
              value={formData.chassis_no}
              onChange={e => setFormData({ ...formData, chassis_no: e.target.value.toUpperCase() })}
              onClick={() => setChassisModalOpen(true)}
              required
              placeholder="เธเธฃเธญเธเธซเธฃเธทเธญเน€เธฅเธทเธญเธเน€เธฅเธเธ•เธฑเธงเธ–เธฑเธ..."
            />

            <FormInput
              label="เธขเธตเนเธซเนเธญเธฃเธ–"
              value={formData.brand}
              onChange={e => setFormData({ ...formData, brand: e.target.value })}
              placeholder="เธฃเธฐเธเธธเธขเธตเนเธซเนเธญเธฃเธ–..."
              className="uppercase font-bold"
            />

            <div className="grid grid-cols-2 gap-4">
              <FormInput
                label="เธฃเธธเนเธ"
                value={formData.model_desc}
                onChange={e => setFormData({ ...formData, model_desc: e.target.value })}
                placeholder="เธฃเธธเนเธเธฃเธ–..."
                className="uppercase font-bold"
              />
              <FormInput
                label="เนเธเธ"
                value={formData.sub_model}
                onChange={e => setFormData({ ...formData, sub_model: e.target.value })}
                placeholder="เนเธเธเธฃเธ–..."
                className="uppercase font-bold"
              />
            </div>

            <FormInput
              label="เธชเธตเธ•เธฑเธงเธฃเธ–"
              value={formData.color}
              onChange={e => setFormData({ ...formData, color: e.target.value })}
              placeholder="เธฃเธฐเธเธธเธชเธตเธฃเธ–..."
              className="font-bold uppercase"
            />

            <FormInput
              label="เธ—เธฐเน€เธเธตเธขเธเธฃเธ–"
              value={formData.license_plate}
              onChange={e => setFormData({ ...formData, license_plate: e.target.value })}
              placeholder="เธฃเธฐเธเธธเน€เธฅเธเธ—เธฐเน€เธเธตเธขเธ..."
              className="uppercase font-bold"
            />

            <div className="md:col-span-2 space-y-3 pt-2">
              <label className="text-base font-semibold text-slate-500 ml-1">เน€เธเธฃเธ”เธฃเธ– (เธเธฒเธญเธญเธ)</label>
              <div className="bg-gray-50 p-1.5 rounded-[1.25rem] flex items-center gap-1.5 border border-gray-100 shadow-inner">
                {grades.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, vehicle_grade: g.id })}
                    className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${formData.vehicle_grade === g.id ? `${g.color} text-white shadow-lg scale-[1.05]` : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Personnel & Tax Settings (4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          {/* Personnel Box */}
          <div className="bg-orange-50/20 rounded-[2.5rem] p-10 border border-orange-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col group/person">
            <div className="absolute top-0 right-0 w-40 h-40 bg-orange-200 rounded-full blur-[80px] opacity-10 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="flex items-center gap-4 mb-8 border-b border-orange-100/50 pb-6 relative z-10">
              <div className="p-3.5 bg-white text-orange-500 rounded-2xl border border-orange-100 shadow-sm transition-transform group-hover/person:rotate-6">
                <TbUserCircle size={28} />
              </div>
              <h5 className="text-xl font-bold text-gray-800 tracking-tight">เธเธนเนเธฃเธฑเธเธเธดเธ”เธเธญเธ</h5>
            </div>

            <div className="space-y-6 relative z-10">
              <LookupInput
                label="เธเธนเนเธเธฑเธเธ—เธถเธ"
                value={formData.staff_id}
                onClick={() => setStaffModalOpen(true)}
                placeholder="เน€เธฅเธทเธญเธเธเธนเนเธเธฑเธเธ—เธถเธ..."
                className="!bg-white/80"
              />
              <LookupInput
                label="เธเนเธฒเธเธเธฃเธฐเธเธณเธเธฒเธ"
                value={formData.mechanic_id}
                onClick={() => setMechanicModalOpen(true)}
                placeholder="เน€เธฅเธทเธญเธเธเนเธฒเธเธเธฃเธฐเธเธณเธเธฒเธ..."
                className="!bg-white/80"
              />
            </div>
          </div>

          {/* Tax Settings Box */}
          <div className="bg-emerald-50/20 rounded-[2.5rem] p-10 border border-emerald-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col group/tax">
            <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-200 rounded-full blur-[80px] opacity-10 -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="flex items-center gap-4 mb-8 border-b border-emerald-100/50 pb-6 relative z-10">
              <div className="p-3.5 bg-white text-emerald-600 rounded-2xl border border-emerald-100 shadow-sm transition-transform group-hover/tax:rotate-6">
                <TbReceiptTax size={28} />
              </div>
              <h5 className="text-xl font-bold text-gray-800 tracking-tight">เธเธฒเธฃเธ•เธฑเนเธเธเนเธฒเธ เธฒเธฉเธต</h5>
            </div>

            <div className="space-y-6 relative z-10">
              <div className="space-y-2">
                <label className="text-base font-semibold text-emerald-700 ml-1">เธญเธฑเธ•เธฃเธฒ VAT (%)</label>
                <div className="flex p-1 bg-white border border-emerald-100 rounded-2xl shadow-inner">
                  {[0, 7].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setFormData({ ...formData, vat_rate: rate })}
                      className={`flex-1 py-3 text-sm font-bold transition-all rounded-xl ${formData.vat_rate === rate
                        ? 'bg-emerald-600 text-white shadow-md scale-[1.02]'
                        : 'text-emerald-300 hover:text-emerald-500 hover:bg-emerald-50/50'
                        }`}
                    >
                      {rate === 7 ? 'VAT 7%' : 'Non-VAT (0%)'}
                    </button>
                  ))}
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
