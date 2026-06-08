import { useState } from 'react';
import { DataGrid, PageTitle } from '@/components/data-display';
import ValuationRecordForm from '../components/ValuationRecordForm';

interface PriceEvaluationRecord {
  id: number;
  evaluationNo: string;
  evaluationDate: string;
  branch: string;
  evaluator: string;
  customer: string;
  vehicleModel: string;
  chassisNo: string;
  evaluatedPrice: string;
}

const mockRecords: PriceEvaluationRecord[] = [
  {
    id: 1,
    evaluationNo: 'EVT-2026-001',
    evaluationDate: '2026-06-02',
    branch: 'สาขากรุงเทพ',
    evaluator: 'ผู้ประเมิน A',
    customer: 'นายสมชาย ใจดี',
    vehicleModel: 'Honda Civic 2026',
    chassisNo: 'CIV2026001',
    evaluatedPrice: '850,000 บาท',
  },
  {
    id: 2,
    evaluationNo: 'EVT-2026-002',
    evaluationDate: '2026-06-05',
    branch: 'สาขาชลบุรี',
    evaluator: 'ผู้ประเมิน B',
    customer: 'นางสาวสมหญิง แสนดี',
    vehicleModel: 'Toyota Yaris 2025',
    chassisNo: 'YAR2025002',
    evaluatedPrice: '720,000 บาท',
  },
];

export default function PriceEvaluationRecordPage() {
  const STORAGE_KEY = 'sales:valuation-records';
  const [items, setItems] = useState<PriceEvaluationRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : mockRecords;
    } catch {
      return mockRecords;
    }
  });
  const [openCreate, setOpenCreate] = useState(false);

  const columns = [
    { key: 'evaluationNo', header: 'เลขที่ประเมิน', sortable: true },
    { key: 'evaluationDate', header: 'วันที่ประเมิน', sortable: true },
    { key: 'branch', header: 'สาขา' },
    { key: 'evaluator', header: 'ผู้ประเมิน' },
    { key: 'customer', header: 'ชื่อลูกค้า' },
    { key: 'vehicleModel', header: 'รุ่นรถ' },
    { key: 'chassisNo', header: 'เลขตัวถัง' },
    { key: 'evaluatedPrice', header: 'ราคาประเมิน' },
  ];

  return (
    <div className="min-h-[calc(100vh-140px)]">
      <PageTitle>บันทึกประเมินราคารถ</PageTitle>
      <div className="mt-4 flex items-center justify-end">
        <button onClick={() => setOpenCreate((s) => !s)} className="px-4 py-2 bg-orange-500 text-white rounded-lg">{openCreate ? 'ยกเลิก' : 'สร้างใหม่'}</button>
      </div>

      {openCreate && (
        <ValuationRecordForm
          open={openCreate}
          inline
          onClose={() => setOpenCreate(false)}
          onSave={(payload) => {
            // UI-only save; backend integration should replace this when API is available
            setItems((s) => {
              const next = [{ id: Date.now(), ...payload }, ...s];
              try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
              return next;
            });
            setOpenCreate(false);
          }}
        />
      )}

      <div className="mt-6">
        <DataGrid
          columns={columns}
          data={items}
          emptyMessage="ยังไม่มีบันทึกประเมินราคารถ"
        />
      </div>
    </div>
  );
}
