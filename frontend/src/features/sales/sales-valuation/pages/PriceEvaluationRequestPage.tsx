import { useState, useRef } from 'react';
import { DataGrid, StatusBadge } from '@/components/data-display';
import PageHeader from '@/components/layout/PageHeader';
import StickyFormHeader from '@/components/layout/StickyFormHeader';
import ValuationRequestForm, { ValuationRequestFormRef } from '../components/ValuationRequestForm';
import { TbPlus, TbSearch, TbReceipt, TbFileText } from 'react-icons/tb';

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
    status: 'กำลังดำเนินการ',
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
  
  const [viewMode, setViewMode] = useState<'list' | 'form'>('form');
  const [searchTerm, setSearchTerm] = useState('');
  const formRef = useRef<ValuationRequestFormRef>(null);

  const columns = [
    { key: 'requestNo', header: 'เลขที่คำขอ', sortable: true },
    { key: 'requestDate', header: 'วันที่ขอ', sortable: true },
    { key: 'branch', header: 'สาขา' },
    { key: 'requester', header: 'ผู้ขอ' },
    { key: 'customer', header: 'ชื่อลูกค้า' },
    { key: 'vehicleModel', header: 'รุ่นรถ' },
    { 
      key: 'status', 
      header: 'สถานะ',
      render: (row: PriceEvaluationRequest) => {
        const val = row.status;
        const type = val === 'รอการประเมิน' ? 'warning' : val === 'กำลังดำเนินการ' ? 'info' : 'success';
        return <StatusBadge type={type} label={val} />;
      }
    },
  ];

  const filteredItems = items.filter(item => 
    item.requestNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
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
          title="สร้างคำขอประเมินราคารถ"
          icon={TbReceipt}
          onBack={() => globalThis.window.history.back()}
          onInquiry={() => setViewMode('list')}
          onSave={handleHeaderSave}
          docNo="NEW REQUEST"
          docLabel="REQUEST NO."
        />
        <div className="w-full mx-auto px-6 max-w-[1680px]">
          <ValuationRequestForm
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
        title="สอบถามคำขอประเมินราคารถ"
        icon={TbFileText}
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
                placeholder="ค้นหาเลขที่คำขอ, ลูกค้า, รุ่นรถ..."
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
            emptyMessage="ยังไม่มีคำขอประเมินราคารถในระบบ"
          />
        </div>
      </div>
    </div>
  );
}


