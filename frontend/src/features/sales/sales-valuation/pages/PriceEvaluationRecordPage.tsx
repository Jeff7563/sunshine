import { useState, useRef } from 'react';
import { DataGrid } from '@/components/data-display';
import PageHeader from '@/components/layout/PageHeader';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import ValuationRecordForm, { ValuationRecordFormRef } from '../components/ValuationRecordForm';
import { TbPlus, TbSearch, TbReceipt, TbClipboardCheck } from 'react-icons/tb';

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
    evaluatedPrice: '850000',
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
    evaluatedPrice: '720000',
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

  const [viewMode, setViewMode] = useState<'list' | 'form'>('form');
  const [searchTerm, setSearchTerm] = useState('');
  const formRef = useRef<ValuationRecordFormRef>(null);

  const columns = [
    { key: 'evaluationNo', header: 'เลขที่ประเมิน', sortable: true },
    { key: 'evaluationDate', header: 'วันที่ประเมิน', sortable: true },
    { key: 'branch', header: 'สาขา' },
    { key: 'evaluator', header: 'ผู้ประเมิน' },
    { key: 'customer', header: 'ชื่อลูกค้า' },
    { key: 'vehicleModel', header: 'รุ่นรถ' },
    { key: 'chassisNo', header: 'เลขตัวถัง' },
    { 
      key: 'evaluatedPrice', 
      header: 'ราคาประเมิน',
      render: (row: PriceEvaluationRecord) => {
        const val = row.evaluatedPrice;
        return (
          <span className="font-bold text-primary-600">
            {Number(val).toLocaleString()} <span className="text-xs font-normal text-gray-400 ml-1 text-[10px]">บาท</span>
          </span>
        );
      }
    },
  ];

  const filteredItems = items.filter(item => 
    item.evaluationNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.vehicleModel.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSave = (payload: any) => {
    setItems((s) => {
      const next = [{ id: Date.now(), ...payload }, ...s];
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
    setViewMode('list'); // Show the list after saving to confirm
  };

  const handleHeaderSave = () => {
    if (formRef.current) {
      formRef.current.submit();
    }
  };

  if (viewMode === 'form') {
    return (
      <div className="min-h-screen bg-white pb-20 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <StickyFormHeader
          title="บันทึกประเมินราคารถ"
          icon={TbClipboardCheck}
          onBack={() => globalThis.window.history.back()}
          onInquiry={() => setViewMode('list')}
          onSave={handleHeaderSave}
          docNo="EVT-NEW"
          docLabel="EVALUATION NO."
        />
        <div className="w-full mx-auto px-6 max-w-[1680px]">
          <ValuationRecordForm
            ref={formRef}
            open={true}
            inline
            onClose={() => {}} // Header handles this now
            onSave={handleSave}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 animate-in fade-in duration-500">
      <StickyFormHeader
        title="สอบถามบันทึกประเมินราคารถ"
        icon={TbClipboardCheck}
        onBack={() => setViewMode('form')}
        onNew={() => setViewMode('form')}
        isNew={false}
      />

      <div className="max-w-7xl mx-auto px-6 mt-6">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
            <div className="relative w-full md:w-80">
              <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="ค้นหาเลขที่ประเมิน, ลูกค้า, รุ่นรถ..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              รายการทั้งหมด <span className="font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded-full">{filteredItems.length}</span>
            </div>
          </div>

          <DataGrid
            columns={columns}
            data={filteredItems}
            onRowClick={() => {}} // Could implement edit mode here
            emptyMessage="ยังไม่มีบันทึกประเมินราคารถในระบบ"
          />
        </div>
      </div>
    </div>
  );
}


