import { useState } from 'react';
import LookupField from '@/components/forms/LookupField';
import LookupModal, { LookupColumn } from '@/components/forms/LookupModal';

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

const evaluators = [
  { id: 'e1', name: 'ผู้ประเมิน A' },
  { id: 'e2', name: 'ผู้ประเมิน B' },
];

const customers = [
  { id: 'c1', name: 'นายสมชาย ใจดี' },
  { id: 'c2', name: 'นางสาวสมหญิง แสนดี' },
];

export default function ValuationRecordForm({ open, onClose, onSave, inline }: Props) {
  const [evaluationDate, setEvaluationDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [branch, setBranch] = useState<string>('');
  const [evaluator, setEvaluator] = useState<string>('');
  const [customer, setCustomer] = useState<string>('');
  const [vehicleModel, setVehicleModel] = useState<string>('');
  const [chassisNo, setChassisNo] = useState<string>('');
  const [evaluatedPrice, setEvaluatedPrice] = useState<string>('');

  const [lookupOpen, setLookupOpen] = useState(false);
  const [lookupColumns, setLookupColumns] = useState<LookupColumn[]>([]);
  const [lookupData, setLookupData] = useState<any[]>([]);
  const [lookupTarget, setLookupTarget] = useState<'branch'|'evaluator'|'customer'|null>(null);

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
    if (lookupTarget === 'branch') setBranch(row.name || '');
    if (lookupTarget === 'evaluator') setEvaluator(row.name || '');
    if (lookupTarget === 'customer') setCustomer(row.name || '');
    setLookupOpen(false);
  };

  const handleSave = () => {
    const payload = {
      evaluationNo: `EVT-${Date.now().toString().slice(-6)}`,
      evaluationDate,
      branch,
      evaluator,
      customer,
      vehicleModel,
      chassisNo,
      evaluatedPrice,
    };
    onSave(payload);
    onClose();
  };

  if (!open) return null;

  const Card = (
    <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold mb-4">บันทึกประเมินราคารถ</h3>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col">
            <span className="text-xs font-semibold text-gray-500">วันที่ประเมิน</span>
            <input type="date" value={evaluationDate} onChange={(e) => setEvaluationDate(e.target.value)} className="mt-1 p-2 border rounded" />
          </label>

          <label className="flex flex-col">
            <span className="text-xs font-semibold text-gray-500">สาขา</span>
            <LookupField value={branch} onClick={() => openLookup('branch')} placeholder="เลือกสาขา" />
          </label>

          <label className="flex flex-col">
            <span className="text-xs font-semibold text-gray-500">ผู้ประเมิน</span>
            <LookupField value={evaluator} onClick={() => openLookup('evaluator')} placeholder="เลือกผู้ประเมิน" />
          </label>

          <label className="flex flex-col">
            <span className="text-xs font-semibold text-gray-500">ชื่อลูกค้า</span>
            <LookupField value={customer} onClick={() => openLookup('customer')} placeholder="เลือกลูกค้า" />
          </label>

          <label className="flex flex-col">
            <span className="text-xs font-semibold text-gray-500">รุ่น/ยี่ห้อ</span>
            <input value={vehicleModel} onChange={(e) => setVehicleModel(e.target.value)} placeholder="เช่น Honda Civic 2026" className="mt-1 p-2 border rounded" />
          </label>

          <label className="flex flex-col">
            <span className="text-xs font-semibold text-gray-500">เลขตัวถัง/ทะเบียน</span>
            <input value={chassisNo} onChange={(e) => setChassisNo(e.target.value)} placeholder="เลขตัวถัง" className="mt-1 p-2 border rounded" />
          </label>

          <label className="flex flex-col col-span-2">
            <span className="text-xs font-semibold text-gray-500">ราคาประเมิน</span>
            <input value={evaluatedPrice} onChange={(e) => setEvaluatedPrice(e.target.value)} placeholder="เช่น 850000" className="mt-1 p-2 border rounded" />
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded border">ยกเลิก</button>
          <button onClick={handleSave} className="px-4 py-2 rounded bg-orange-500 text-white">บันทึก</button>
        </div>
      </div>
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
