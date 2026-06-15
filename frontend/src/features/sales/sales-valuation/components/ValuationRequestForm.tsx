import { useState, forwardRef, useImperativeHandle } from 'react';
import { FormCard, FormSection } from '@/components/forms/FormLayout';
import InputField from '@/components/forms/InputField';
import DatePicker from '@/components/forms/DatePicker';
import LookupField from '@/components/forms/LookupField';
import LookupModal, { LookupColumn } from '@/components/forms/LookupModal';
import Button from '@/components/forms/Button';
import { TbDeviceFloppy, TbX } from 'react-icons/tb';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (payload: any) => void;
  inline?: boolean;
}

export interface ValuationRequestFormRef {
  submit: () => void;
}

const branches = [
  { id: 'bkk', name: 'สาขากรุงเทพ' },
  { id: 'chon', name: 'สาขาชลบุรี' },
];

const users = [
  { id: 'u1', name: 'พนักงานขาย A' },
  { id: 'u2', name: 'พนักงานขาย B' },
];

const customers = [
  { id: 'c1', name: 'นายสมชาย ใจดี' },
  { id: 'c2', name: 'นางสาวสมหญิง แสนดี' },
];

const ValuationRequestForm = forwardRef<ValuationRequestFormRef, Props>(({ open, onClose, onSave, inline }, ref) => {
  const [requestDate, setRequestDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [branch, setBranch] = useState<string>('');
  const [requester, setRequester] = useState<string>('');
  const [customer, setCustomer] = useState<string>('');
  const [vehicleModel, setVehicleModel] = useState<string>('');
  const [status, setStatus] = useState<string>('รอการประเมิน');
  const [remark, setRemark] = useState<string>('');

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
    if (lookupTarget === 'branch') setBranch(row.name || '');
    if (lookupTarget === 'requester') setRequester(row.name || '');
    if (lookupTarget === 'customer') setCustomer(row.name || '');
    setLookupOpen(false);
  };

  const handleSave = () => {
    const payload = {
      requestNo: `REQ-${Date.now().toString().slice(-6)}`,
      requestDate,
      branch,
      requester,
      customer,
      vehicleModel,
      status,
      remark,
    };
    onSave(payload);
  };

  if (!open && !inline) return null;

  const FormFields = (
    <div className="space-y-6">
      <FormSection title="ข้อมูลทั่วไป" cols={2}>
        <DatePicker
          label="วันที่ขอประเมิน"
          value={requestDate}
          onChange={setRequestDate}
          required
        />
        <LookupField
          label="สาขา"
          value={branch}
          onLookup={() => openLookup('branch')}
          placeholder="เลือกสาขา"
          required
        />
        <LookupField
          label="พนักงานผู้ขอ"
          value={requester}
          onLookup={() => openLookup('requester')}
          placeholder="เลือกผู้ขอ"
          required
        />
        <LookupField
          label="ชื่อลูกค้า"
          value={customer}
          onLookup={() => openLookup('customer')}
          placeholder="เลือกลูกค้า"
          required
        />
      </FormSection>

      <FormSection title="รายละเอียดรถ" cols={1}>
        <InputField
          label="รุ่นรถ / ยี่ห้อ"
          value={vehicleModel}
          onChange={(e) => setVehicleModel(e.target.value)}
          placeholder="เช่น Honda Civic 2026"
          required
        />
        <label className="flex flex-col">
          <span className="text-sm font-bold text-gray-700 mb-1.5">หมายเหตุเพิ่มเติม</span>
          <textarea 
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none text-sm min-h-[100px]"
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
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


