import { useState } from 'react';
import { DataGrid, PageTitle } from '@/components/data-display';
import ValuationRequestForm from '../components/ValuationRequestForm';

interface PriceEvaluationRequest {
  id: number;
  requestNo: string;
  requestDate: string;
  branch: string;
  requester: string;
  customer: string;
  vehicleModel: string;
  status: string;
}

const mockRequests: PriceEvaluationRequest[] = [
  {
    id: 1,
    requestNo: 'REQ-2026-001',
    requestDate: '2026-06-01',
    branch: 'สาขากรุงเทพ',
    requester: 'พนักงานขาย A',
    customer: 'นายสมชาย ใจดี',
    vehicleModel: 'Honda Civic 2026',
    status: 'รอการประเมิน',
  },
  {
    id: 2,
    requestNo: 'REQ-2026-002',
    requestDate: '2026-06-04',
    branch: 'สาขาชลบุรี',
    requester: 'พนักงานขาย B',
    customer: 'นางสาวสมหญิง แสนดี',
    vehicleModel: 'Toyota Yaris 2025',
    status: 'รอการประเมิน',
  },
];

export default function PriceEvaluationRequestPage() {
  const STORAGE_KEY = 'sales:valuation-requests';
  const [items, setItems] = useState<PriceEvaluationRequest[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : mockRequests;
    } catch {
      return mockRequests;
    }
  });
  const [openCreate, setOpenCreate] = useState(false);

  const columns = [
    { key: 'requestNo', header: 'เลขที่คำขอ', sortable: true },
    { key: 'requestDate', header: 'วันที่ขอ', sortable: true },
    { key: 'branch', header: 'สาขา' },
    { key: 'requester', header: 'ผู้ขอ' },
    { key: 'customer', header: 'ชื่อลูกค้า' },
    { key: 'vehicleModel', header: 'รุ่นรถ' },
    { key: 'status', header: 'สถานะ' },
  ];

  return (
    <div className="min-h-[calc(100vh-140px)]">
      <div className="p-6 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-500">
        <PageTitle>บันทึกขอประเมินราคารถ</PageTitle>
        <div>
          <ValuationRequestForm
            open={true}
            inline
            onClose={() => { /* inline form - ignore */ }}
            onSave={(payload) => {
              // UI-only save; backend integration should replace this when API is available
              setItems((s) => {
                const next = [{ id: Date.now(), ...payload }, ...s];
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
                return next;
              });
            }}
          />
        </div>
      </div>

      <div className="mt-6 p-6 max-w-7xl mx-auto">
        <DataGrid
          columns={columns}
          data={items}
          emptyMessage="ยังไม่มีคำขอประเมินราคารถ"
        />
      </div>
    </div>
  );
}
