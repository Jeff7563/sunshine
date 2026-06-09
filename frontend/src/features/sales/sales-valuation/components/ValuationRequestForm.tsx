import { useState } from 'react';
import LookupField from '@/components/forms/LookupField';
import LookupModal, { LookupColumn } from '@/components/forms/LookupModal';
import { FormCard } from '@/components/forms/FormLayout';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (payload: any) => void;
  inline?: boolean;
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

export default function ValuationRequestForm({ open, onClose, onSave, inline }: Props) {
  const [requestDate, setRequestDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [branch, setBranch] = useState<string>('');
  const [requester, setRequester] = useState<string>('');
  const [customer, setCustomer] = useState<string>('');
  const [vehicleModel, setVehicleModel] = useState<string>('');
  const [status, setStatus] = useState<string>('รอการประเมิน');

  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupColumns, setLookupColumns] = useState<LookupColumn[]>([]);
  const [lookupData, setLookupData] = useState<any[]>([]);
  const [lookupTarget, setLookupTarget] = useState<'branch'|'requester'|'customer'|null>(null);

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
    };
    onSave(payload);
    onClose();
  };

  // If this component is used inline we should render even when `open` is false.
  if (!open && !inline) return null;

  const Card = (
    <FormCard title="สร้างคำขอประเมินราคารถ" className="max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex flex-col">
          <span className="text-xs font-semibold text-gray-500">วันที่</span>
          <input type="date" value={requestDate} onChange={(e) => setRequestDate(e.target.value)} className="mt-1 p-2 border rounded" />
        </label>

        <label className="flex flex-col">
          <span className="text-xs font-semibold text-gray-500">สาขา</span>
          <LookupField value={branch} onClick={() => openLookup('branch')} placeholder="เลือกสาขา" />
        </label>

        <label className="flex flex-col">
          <span className="text-xs font-semibold text-gray-500">ผู้ขอ</span>
          <LookupField value={requester} onClick={() => openLookup('requester')} placeholder="เลือกผู้ขอ" />
        </label>

        <label className="flex flex-col">
          <span className="text-xs font-semibold text-gray-500">ชื่อลูกค้า</span>
          <LookupField value={customer} onClick={() => openLookup('customer')} placeholder="เลือกลูกค้า" />
        </label>

        <label className="flex flex-col md:col-span-2">
          <span className="text-xs font-semibold text-gray-500">รุ่น/ยี่ห้อ</span>
          <input value={vehicleModel} onChange={(e) => setVehicleModel(e.target.value)} placeholder="เช่น Honda Civic 2026" className="mt-1 p-2 border rounded" />
        </label>

        <label className="flex flex-col md:col-span-2">
          <span className="text-xs font-semibold text-gray-500">หมายเหตุ</span>
          <textarea className="mt-1 p-2 border rounded" rows={3} />
        </label>

        <div className="md:col-span-2 mt-2 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded border">ยกเลิก</button>
          <button onClick={handleSave} className="px-4 py-2 rounded bg-orange-500 text-white">บันทึก</button>
        </div>
      </div>
    </FormCard>
  );

  if (inline) {
    return (
      <div className="my-6">
        {Card}
        <LookupModal
          open={lookupOpen}
          title="ค้นหา"
          columns={lookupColumns}
          data={lookupData}
          onSelect={handleSelect}
          onClose={() => setLookupOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="z-10">{Card}</div>
      <LookupModal
        open={lookupOpen}
        title="ค้นหา"
        columns={lookupColumns}
        data={lookupData}
        onSelect={handleSelect}
        onClose={() => setLookupOpen(false)}
      />
    </div>
  );
}
