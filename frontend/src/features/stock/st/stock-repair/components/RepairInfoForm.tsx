import { TbTools, TbUpload } from 'react-icons/tb';
import { InputField, FormSection, Button, PageTitle } from '@/components';
import { LookupInput } from '../../../components/FormElements';
import type { StockRepairFormData, BranchItem, VehicleGrade } from '../types';

interface RepairInfoFormProps {
  formData: StockRepairFormData;
  setFormData: (data: StockRepairFormData) => void;
  branches: BranchItem[];
  setBranchModalOpen: (open: boolean) => void;
  setStaffModalOpen: (open: boolean) => void;
  setMechanicModalOpen: (open: boolean) => void;
  setChassisModalOpen: (open: boolean) => void;
  onImportExcel: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isReadOnly?: boolean;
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
  isReadOnly = false
}: RepairInfoFormProps) => {
  const grades: { id: VehicleGrade; label: string; color: string }[] = [
    { id: 'A+', label: 'เกรด A+', color: 'bg-emerald-600 shadow-emerald-200' },
    { id: 'A', label: 'เกรด A', color: 'bg-emerald-500 shadow-emerald-100' },
    { id: 'B', label: 'เกรด B', color: 'bg-blue-500 shadow-blue-100' },
    { id: 'C', label: 'เกรด C', color: 'bg-amber-500 shadow-amber-100' },
  ];

  let staffDisplay = '';
  if (formData.staff_id) {
    staffDisplay = formData.staff_name ? `[${formData.staff_id}] ${formData.staff_name}` : formData.staff_id;
  }

  let mechanicDisplay = '';
  if (formData.mechanic_id) {
    mechanicDisplay = formData.mechanic_name ? `[${formData.mechanic_id}] ${formData.mechanic_name}` : formData.mechanic_id;
  }

  return (
    <div className="bg-transparent flex flex-col gap-6">
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2">
        <div className="flex items-center gap-3 shrink-0">
          <div className="p-2.5 bg-orange-100 text-orange-600 rounded-xl">
            <TbTools size={24} />
          </div>
          <div>
            <PageTitle>บันทึกข้อมูลเอกสารรับซ่อมรถ</PageTitle>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <input
            id="repair-excel-import"
            type="file"
            accept=".xlsx, .xls, .csv"
            className="hidden"
            onChange={onImportExcel}
            disabled={isReadOnly}
          />
          {!isReadOnly && (
            <Button
              variant="success"
              icon={TbUpload}
              onClick={() => document.getElementById('repair-excel-import')?.click()}
            >
              นำเข้าข้อมูล EXCEL
            </Button>
          )}
        </div>
      </section>
      
      <div className={`space-y-10 pt-4 ${isReadOnly ? 'pointer-events-none' : ''}`}>
      <FormSection title="ข้อมูลงานซ่อมรถ" cols={3}>
        <InputField
          label="เลขที่ JOB (Auto-run)"
          value={formData.job_no || 'ระบบสร้างอัตโนมัติ'}
          readOnly
          className="bg-slate-50 font-bold"
        />

        <InputField
          label="เลขที่บันทึก (Manual)"
          value={formData.record_no || ''}
          onChange={e => setFormData({ ...formData, record_no: e.target.value })}
          readOnly={isReadOnly}
          placeholder="ระบุเลขที่เอกสารอ้างอิง..."
          className="bg-orange-50/20 text-orange-700 font-bold"
        />

        <InputField
          label="วันที่บันทึก *"
          type="date"
          value={formData.record_date}
          onChange={e => setFormData({ ...formData, record_date: e.target.value })}
          readOnly={isReadOnly}
          required
        />

        <LookupInput
          label="สาขาที่รับงาน *"
          value={branches.find((b: BranchItem) => b.branch_id === formData.branch_id)?.branch_name ?? ''}
          onClick={() => !isReadOnly && setBranchModalOpen(true)}
          disabled={isReadOnly}
          required
          placeholder="เลือกสาขาที่รับงาน..."
        />

        <LookupInput
          label="หมายเลขตัวถัง (CHASSIS NO.) *"
          value={formData.chassis_no}
          onChange={e => setFormData({ ...formData, chassis_no: e.target.value.toUpperCase() })}
          onClick={() => !isReadOnly && setChassisModalOpen(true)}
          disabled={isReadOnly}
          required
          placeholder="กรอกหรือเลือกเลขตัวถัง..."
        />

        <InputField
          label="เลขที่สัญญา (CONTRACT NO.)"
          value={formData.contract_no || ''}
          readOnly
          placeholder="ดึงข้อมูลอัตโนมัติจากระบบขาย..."
          className="text-orange-600 font-bold bg-slate-50"
        />

        <InputField
          label="ยี่ห้อรถ"
          value={formData.brand}
          onChange={e => setFormData({ ...formData, brand: e.target.value })}
          readOnly={isReadOnly}
          placeholder="ระบุยี่ห้อรถ..."
          className="uppercase font-bold"
        />

        <InputField
          label="รุ่น"
          value={formData.model_desc}
          onChange={e => setFormData({ ...formData, model_desc: e.target.value })}
          readOnly={isReadOnly}
          placeholder="รุ่นรถ..."
          className="uppercase font-bold"
        />

        <InputField
          label="แบบ"
          value={formData.sub_model}
          onChange={e => setFormData({ ...formData, sub_model: e.target.value })}
          readOnly={isReadOnly}
          placeholder="แบบรถ..."
          className="uppercase font-bold"
        />

        <InputField
          label="สีตัวรถ"
          value={formData.color}
          onChange={e => setFormData({ ...formData, color: e.target.value })}
          readOnly={isReadOnly}
          placeholder="ระบุสีรถ..."
          className="font-bold uppercase"
        />

        <InputField
          label="ทะเบียนรถ"
          value={formData.license_plate}
          onChange={e => setFormData({ ...formData, license_plate: e.target.value })}
          readOnly={isReadOnly}
          placeholder="ระบุเลขทะเบียน..."
          className="uppercase font-bold"
        />

        <div className="md:col-span-1 space-y-2">
          <span className="text-sm font-bold text-gray-700 block cursor-pointer">เกรดรถ (ขาออก)</span>
          <div className="bg-gray-50 p-1.5 rounded-xl flex items-center gap-1.5 border border-gray-100 shadow-inner h-10">
            {grades.map(g => (
              <button
                key={g.id}
                type="button"
                disabled={isReadOnly}
                onClick={() => setFormData({ ...formData, vehicle_grade: g.id })}
                className={
                  'flex-1 h-full rounded-lg text-xs font-bold transition-all ' +
                  (formData.vehicle_grade === g.id ? g.color + ' text-white shadow-md scale-105' : 'text-gray-400 hover:text-gray-600') +
                  (isReadOnly ? ' opacity-80 cursor-not-allowed' : '')
                }
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </FormSection>

      <FormSection title="ผู้รับผิดชอบ และ การตั้งค่าภาษี" cols={3}>
        <LookupInput
          label="ผู้บันทึก"
          value={staffDisplay}
          onClick={() => !isReadOnly && setStaffModalOpen(true)}
          disabled={isReadOnly}
          placeholder="เลือกผู้บันทึก..."
        />
        <LookupInput
          label="ช่างประจำงาน"
          value={mechanicDisplay}
          onClick={() => !isReadOnly && setMechanicModalOpen(true)}
          disabled={isReadOnly}
          placeholder="เลือกช่างประจำงาน..."
        />
        
        <div className="space-y-2">
          <span className="text-sm font-bold text-gray-700 block cursor-pointer">อัตรา VAT (%)</span>
          <div className="flex p-1 bg-white border border-gray-200 rounded-xl shadow-inner h-10">
            {[0, 7].map((rate) => (
              <button
                key={rate}
                type="button"
                disabled={isReadOnly}
                onClick={() => setFormData({ ...formData, vat_rate: rate })}
                className={`flex-1 h-full text-xs font-bold transition-all rounded-lg ${formData.vat_rate === rate
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                  } ${isReadOnly ? 'opacity-80 cursor-not-allowed' : ''}`}
              >
                {rate === 7 ? 'VAT 7%' : 'Non-VAT (0%)'}
              </button>
            ))}
          </div>
        </div>
      </FormSection>
      </div>
    </div>
  );
};

export default RepairInfoForm;
