import { TbFileDescription, TbUserSearch, TbMotorbike } from 'react-icons/tb';
import { LookupField } from '../../components';

interface RepairInfoFormProps {
  formData: any;
  setFormData: (data: any) => void;
  branches: any[];
  setBranchModalOpen: (open: boolean) => void;
  setStaffModalOpen: (open: boolean) => void;
  setMechanicModalOpen: (open: boolean) => void;
  setChassisModalOpen: (open: boolean) => void;
  labelClass: string;
}

const RepairInfoForm = ({
  formData,
  setFormData,
  branches,
  setBranchModalOpen,
  setStaffModalOpen,
  setMechanicModalOpen,
  setChassisModalOpen,
  labelClass
}: RepairInfoFormProps) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Card 01: Document & Location */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
          <div className="border-l-4 border-gray-400 px-5 py-3 bg-gray-50/50 text-sm font-bold text-gray-500 flex items-center gap-2">
            <TbFileDescription className="w-4 h-4" /> 01 ข้อมูลเอกสารและสาขา
          </div>
          <div className="p-6 space-y-4 flex-1 flex flex-col justify-center text-sm italic-placeholder">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={labelClass}>รหัสซ่อม (JOB_NO)</label>
                <input type="text" value={formData.job_no} readOnly className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 font-bold text-sm text-gray-700" />
              </div>
              <div className="space-y-1.5">
                <label className={labelClass}>เกรด (ขาออก)</label>
                <select value={formData.current_status} onChange={e => setFormData({ ...formData, current_status: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm font-bold focus:ring-2 focus:ring-accent-100 outline-none appearance-none bg-white">
                  <option value="A">เกรด A</option>
                  <option value="B">เกรด B</option>
                  <option value="C">เกรด C</option>
                  <option value="S">เกรด S (พิเศษ)</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className={labelClass}>วันที่บันทึก (RECORD_DATE)</label>
                <input type="date" value={formData.record_date} onChange={e => setFormData({ ...formData, record_date: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-accent-100 outline-none font-bold" />
              </div>
              <div className="space-y-1.5">
                <label className={labelClass}>สาขาที่บันทึก (BRANCH_ID)</label>
                <LookupField label="" value={branches.find(b => b.id === formData.branch_id)?.branch_name ?? ''} onClick={() => setBranchModalOpen(true)} placeholder="เลือกสาขาที่บันทึก..." />
              </div>
            </div>
          </div>
        </div>

        {/* Card 03: Personnel & Settings */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
          <div className="border-l-4 border-blue-400 px-5 py-3 bg-blue-50/30 text-sm font-bold text-blue-700 flex items-center gap-2">
            <TbUserSearch className="w-4 h-4" /> 03 ผู้รับผิดชอบและอัตราภาษี
          </div>
          <div className="p-6 space-y-4 flex-1 flex flex-col justify-center text-sm italic-placeholder">
            <div className="space-y-1.5">
              <label className={labelClass}>พนักงานผู้บันทึก (STAFF_ID)</label>
              <LookupField label="" value={formData.staff_id} onClick={() => setStaffModalOpen(true)} placeholder="เลือกพนักงานผู้บันทึก..." />
            </div>
            <div className="space-y-1.5">
              <label className={labelClass}>ช่างซ่อมที่รับงาน (MECHANIC_ID)</label>
              <LookupField label="" value={formData.mechanic_id} onClick={() => setMechanicModalOpen(true)} placeholder="เลือกช่างซ่อมที่รับงาน..." />
            </div>
            <div className="space-y-1.5">
              <label className={labelClass}>อัตราภาษี (%) (VAT_RATE)</label>
              <input type="number" value={formData.vat_rate} onChange={e => setFormData({ ...formData, vat_rate: Number(e.target.value) })} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm font-bold focus:ring-2 focus:ring-accent-100 outline-none text-accent-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Card 02: Vehicle Information */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden text-sm italic-placeholder">
        <div className="border-l-4 border-orange-400 px-5 py-3 bg-orange-50/30 text-sm font-bold text-orange-700 flex items-center gap-3">
          <TbMotorbike className="w-5 h-5" /> 02 ข้อมูลรถยนต์ที่เข้ารับการซ่อม
        </div>
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            <div className="md:col-span-2 space-y-1.5">
              <label className={labelClass}>หมายเลขตัวถัง (CHASSIS_NO) *</label>
              <LookupField label="" value={formData.chassis_no} onClick={() => setChassisModalOpen(true)} placeholder="ค้นหาหรือเลือกตามระบบ..." />
            </div>
            <div className="space-y-1.5">
              <label className={labelClass}>ยี่ห้อรถ (BRAND)</label>
              <input type="text" value={formData.brand} readOnly className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className={labelClass}>รุ่นรถ (MODEL)</label>
              <input type="text" value={formData.model} readOnly className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            <div className="space-y-1.5">
              <label className={labelClass}>ทะเบียน (LICENSE_PLATE)</label>
              <input type="text" value={formData.license_plate} onChange={e => setFormData({ ...formData, license_plate: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-orange-100 outline-none" />
            </div>
            <div className="space-y-1.5">
              <label className={labelClass}>แบบ (SUB_MODEL)</label>
              <input type="text" value={formData.sub_model} readOnly className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className={labelClass}>สี (COLOR)</label>
              <input type="text" value={formData.color} readOnly className="w-full px-4 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className={labelClass}>เกรด (ขาออก)</label>
              <select value={formData.current_status} onChange={e => setFormData({ ...formData, current_status: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-orange-200 bg-orange-50 text-orange-700 font-bold text-sm focus:ring-2 focus:ring-orange-100 outline-none">
                <option value="A">เกรด A</option>
                <option value="B">เกรด B</option>
                <option value="C">เกรด C</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepairInfoForm;
