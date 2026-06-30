import { useState, forwardRef, useImperativeHandle, useMemo, useEffect } from 'react';
import { FormCard, FormSection } from '@/components/forms/FormLayout';
import InputField from '@/components/forms/InputField';
import DatePicker from '@/components/forms/DatePicker';
import LookupField from '@/components/forms/LookupField';
import LookupModal, { LookupColumn } from '@/components/forms/LookupModal';
import Button from '@/components/forms/Button';
import { TbDeviceFloppy, TbX } from 'react-icons/tb';
import { PriceEvaluationRequest } from '../hooks/useValuationRequestForm';
import { useSetupBranch } from '@/features/parameters/setup-organization/branch/hooks/useSetupBranch';
import { useSystemUsers } from '@/regionAPI/ac/users/hooks';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (payload: any) => void;
  inline?: boolean;
  formData: PriceEvaluationRequest;
  setFormData: React.Dispatch<React.SetStateAction<PriceEvaluationRequest>>;
}

export interface ValuationRequestFormRef {
  submit: () => void;
}

const ValuationRequestForm = forwardRef<ValuationRequestFormRef, Props>(({ open, onClose, onSave, inline, formData, setFormData }, ref) => {
  const { items: branchItems } = useSetupBranch();
  const { data: systemUsers, fetchUsers } = useSystemUsers();

  const branches = useMemo(
    () => branchItems.map(b => ({ id: String(b.id), name: b.branch_name })),
    [branchItems],
  );

  const users = useMemo(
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
  const [lookupTarget, setLookupTarget] = useState<'branch'|'requester'|'customer'|null>(null);

  useImperativeHandle(ref, () => ({
    submit: handleSave
  }));

  const openLookup = (target: 'branch'|'requester'|'customer') => {
    setLookupTarget(target);
    if (target === 'branch') {
      setLookupColumns([{ key: 'name', label: 'สาขา' }]);
      setLookupData(branches.map((b) => ({ id: b.id, name: b.name })));
    }
    if (target === 'requester') {
      setLookupColumns([{ key: 'name', label: 'พนักงาน' }]);
      setLookupData(users.map((u) => ({ id: u.id, name: u.name })));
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
    if (lookupTarget === 'requester') setFormData(prev => ({ ...prev, requester: row.name || '' }));
    if (lookupTarget === 'customer') setFormData(prev => ({ ...prev, customer: row.name || '' }));
    setLookupOpen(false);
  };

  const handleSave = () => {
    onSave(formData);
  };

  if (!open && !inline) return null;

  const FormFields = (
    <div className="space-y-6">
      <FormSection title="ข้อมูลทั่วไป" cols={2}>
        <DatePicker
          label="วันที่ขอประเมิน"
          value={formData.requestDate}
          onChange={(val) => setFormData(prev => ({ ...prev, requestDate: val }))}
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
          label="พนักงานผู้ขอ"
          value={formData.requester}
          onClick={() => openLookup('requester')}
          placeholder="เลือกผู้ขอ"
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

      <FormSection title="รายละเอียดรถ" cols={1}>
        <InputField
          label="รุ่นรถ / ยี่ห้อ"
          value={formData.vehicleModel}
          onChange={(e) => setFormData(prev => ({ ...prev, vehicleModel: e.target.value }))}
          placeholder="เช่น Honda Civic 2026"
          required
          className="!h-[38px] !px-3 !py-2 !text-sm !rounded-lg"
        />
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-slate-700 block cursor-pointer px-0.5">หมายเหตุเพิ่มเติม</span>
          <textarea 
            className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-primary-500 outline-none transition-all text-sm bg-white resize-none min-h-[80px]"
            value={formData.remark}
            onChange={(e) => setFormData(prev => ({ ...prev, remark: e.target.value }))}
            placeholder="รายละเอียดที่ต้องการเน้นเป็นพิเศษ..."
          />
        </label>
      </FormSection>
    </div>
  );

  const ActionButtons = (
    <div className="mt-8 flex items-center justify-end gap-3 border-t border-gray-100 pt-6">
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
        className="bg-primary-600 hover:bg-primary-700 shadow-md"
      >
        บันทึกคำขอ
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
      <div className="z-10 w-full max-w-2xl animate-in zoom-in-95 duration-200">
        <FormCard title="สร้างคำขอประเมินราคารถ" className="shadow-xl border-t-4 border-t-primary-500">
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

export default ValuationRequestForm;
