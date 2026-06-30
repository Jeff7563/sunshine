import { useState, forwardRef, useImperativeHandle, useMemo, useEffect } from 'react';
import { FormCard, FormSection } from '@/components/forms/FormLayout';
import InputField from '@/components/forms/InputField';
import DatePicker from '@/components/forms/DatePicker';
import LookupField from '@/components/forms/LookupField';
import LookupModal, { LookupColumn } from '@/components/forms/LookupModal';
import Button from '@/components/forms/Button';
import SelectField from '@/components/forms/SelectField';
import { TbDeviceFloppy, TbX } from 'react-icons/tb';
import { PriceEvaluationRecord } from '../hooks/useValuationRecordForm';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (payload: any) => void;
  inline?: boolean;
  formData: PriceEvaluationRecord;
  setFormData: React.Dispatch<React.SetStateAction<PriceEvaluationRecord>>;
  activeTab?: string;
}

export interface ValuationRecordFormRef {
  submit: () => void;
}

const conditionOptions = [
  { value: 'excellent', label: 'ดีเยี่ยม (A)' },
  { value: 'good', label: 'ดี (B)' },
  { value: 'fair', label: 'พอใช้ (C)' },
  { value: 'poor', label: 'ต้องปรับปรุง (D)' },
];

const ValuationRecordForm = forwardRef<ValuationRecordFormRef, Props>(({ open, onClose, onSave, inline, formData, setFormData, activeTab }, ref) => {
  const { items: branchItems } = useSetupBranch();
  const { data: systemUsers, fetchUsers } = useSystemUsers();

  const branches = useMemo(
    () => branchItems.map(b => ({ id: String(b.id), name: b.branch_name })),
    [branchItems],
  );

  const evaluators = useMemo(
    () => (systemUsers || []).map(u => ({
      id: u.username,
      name: `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.username || '-',
    })),
    [systemUsers],
  );

  const customers: any[] = [];

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupColumns, setLookupColumns] = useState<LookupColumn[]>([]);
  const [lookupData, setLookupData] = useState<any[]>([]);
  const [lookupTarget, setLookupTarget] = useState<'branch'|'evaluator'|'customer'|null>(null);

  useImperativeHandle(ref, () => ({
    submit: handleSave
  }));

  const openLookup = (target: 'branch'|'evaluator'|'customer') => {
    setLookupTarget(target);
    if (target === 'branch') {
      setLookupColumns([{ key: 'name', label: 'สาขา' }]);
      setLookupData(branches.map((b) => ({ id: b.id, name: b.name })));
    }
    if (target === 'evaluator') {
      setLookupColumns([{ key: 'name', label: 'ผู้ประเมิน' }]);
      setLookupData(evaluators.map((u) => ({ id: u.id, name: u.name })));
    }
    if (target === 'customer') {
      setLookupColumns([{ key: 'name', label: 'ชื่อลูกค้า' }]);
      setLookupData(customers.map((c) => ({ id: c.id, name: c.name })));
    }
    setLookupOpen(true);
  };

  const handleSelect = (row: any) => {
    if (!lookupTarget) return;
    if (lookupTarget === 'branch') setFormData(prev => ({ ...prev, branch: row.name || '' }));
    if (lookupTarget === 'evaluator') setFormData(prev => ({ ...prev, evaluator: row.name || '' }));
    if (lookupTarget === 'customer') setFormData(prev => ({ ...prev, customer: row.name || '' }));
    setLookupOpen(false);
  };

  const handleSave = () => {
    onSave(formData);
  };

  if (!open && !inline) return null;

  const FormFields = (
    <div className="space-y-8">
      {(!activeTab || activeTab === 'document') && (
        <FormSection title="ข้อมูลเอกสาร" cols={2}>
          <DatePicker
            label="วันที่บันทึกประเมิน"
            value={formData.evaluationDate}
            onChange={(val) => setFormData(prev => ({ ...prev, evaluationDate: val }))}
            required
            className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
          />
          <LookupField
            label="สาขา"
            value={formData.branch}
            onClick={() => openLookup('branch')}
            placeholder="เลือกสาขา"
            required
            className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
          />
          <LookupField
            label="ผู้ประเมินราคา"
            value={formData.evaluator}
            onClick={() => openLookup('evaluator')}
            placeholder="เลือกผู้ประเมิน"
            required
            className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
          />
          <LookupField
            label="ชื่อลูกค้า"
            value={formData.customer}
            onClick={() => openLookup('customer')}
            placeholder="เลือกลูกค้า"
            required
            className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
          />
        </FormSection>
      )}

      {(!activeTab || activeTab === 'vehicle') && (
        <FormSection title="ข้อมูลทางเทคนิคของรถ" cols={3}>
          <InputField
            label="รุ่นรถ / ยี่ห้อ"
            value={formData.vehicleModel}
            onChange={(e) => setFormData(prev => ({ ...prev, vehicleModel: e.target.value }))}
            placeholder="เช่น Honda Civic 2026"
            required
            className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
          />
          <InputField
            label="เลขทะเบียนรถ"
            value={formData.licensePlate}
            onChange={(e) => setFormData(prev => ({ ...prev, licensePlate: e.target.value }))}
            placeholder="กก 1234"
            className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
          />
          <InputField
            label="เลขไมล์ (km)"
            type="number"
            value={formData.mileage}
            onChange={(e) => setFormData(prev => ({ ...prev, mileage: e.target.value }))}
            placeholder="0"
            className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
          />
          <InputField
            label="เลขตัวถัง (Chassis)"
            value={formData.chassisNo}
            onChange={(e) => setFormData(prev => ({ ...prev, chassisNo: e.target.value }))}
            placeholder="ระบุเลขตัวถัง"
            required
            className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
          />
          <InputField
            label="เลขเครื่องยนต์"
            value={formData.engineNo}
            onChange={(e) => setFormData(prev => ({ ...prev, engineNo: e.target.value }))}
            placeholder="ระบุเลขเครื่องยนต์"
            className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
          />
        </FormSection>
      )}

      {(!activeTab || activeTab === 'assessment') && (
        <>
          <FormSection title="ผลการประเมินสภาพ" cols={3}>
            <SelectField
              label="สภาพภายนอก"
              value={formData.extCondition}
              onChange={(e) => setFormData(prev => ({ ...prev, extCondition: e.target.value }))}
              options={conditionOptions}
              className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
            />
            <SelectField
              label="สภาพภายใน"
              value={formData.intCondition}
              onChange={(e) => setFormData(prev => ({ ...prev, intCondition: e.target.value }))}
              options={conditionOptions}
              className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
            />
            <SelectField
              label="สภาพเครื่องยนต์"
              value={formData.engineCondition}
              onChange={(e) => setFormData(prev => ({ ...prev, engineCondition: e.target.value }))}
              options={conditionOptions}
              className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
            />
          </FormSection>

          <FormSection title="สรุปราคาประเมิน" cols={2}>
            <InputField
              label="ราคาประเมินที่เสนอ (บาท)"
              type="number"
              value={formData.evaluatedPrice}
              onChange={(e) => setFormData(prev => ({ ...prev, evaluatedPrice: e.target.value }))}
              placeholder="0.00"
              className="text-lg font-normal text-primary-600 !h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
              required
            />
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-slate-700 block cursor-pointer px-0.5">หมายเหตุการประเมิน</span>
              <textarea 
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 outline-none transition-all text-sm bg-white resize-none min-h-[80px]"
                value={formData.remark}
                onChange={(e) => setFormData(prev => ({ ...prev, remark: e.target.value }))}
                placeholder="สรุปสภาพรถและเหตุผลการให้ราคา..."
              />
            </label>
          </FormSection>
        </>
      )}
    </div>
  );

  const ActionButtons = (
    <div className="mt-10 flex items-center justify-end gap-3 border-t border-gray-100 pt-8">
      <Button 
        variant="secondary" 
        onClick={onClose}
        icon={TbX}
      >
        ยกเลิก
      </Button>
      <Button 
        variant="primary" 
        onClick={handleSave}
        icon={TbDeviceFloppy}
        className="bg-primary-600 hover:bg-primary-700 shadow-lg px-8"
      >
        บันทึกผลการประเมิน
      </Button>
    </div>
  );

  if (inline) {
    return (
      <div className="animate-in slide-in-from-top-4 duration-300">
        {FormFields}
        <LookupModal
          open={lookupOpen}
          title="เลือกข้อมูล"
          columns={lookupColumns}
          data={lookupData}
          onSelect={handleSelect}
          onClose={() => setLookupOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose} />
      <div className="z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        <FormCard title="บันทึกผลการประเมินราคารถ" className="shadow-xl border-t-4 border-t-primary-500">
          {FormFields}
          {ActionButtons}
        </FormCard>
      </div>
      <LookupModal
        open={lookupOpen}
        title="เลือกข้อมูล"
        columns={lookupColumns}
        data={lookupData}
        onSelect={handleSelect}
        onClose={() => setLookupOpen(false)}
      />
    </div>
  );
});

export default ValuationRecordForm;
