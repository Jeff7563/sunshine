import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbSearch, TbFileText, TbClipboardCheck, TbRefresh, TbBuildingWarehouse, TbFileDescription, TbBan } from 'react-icons/tb';
import { DashboardMainTable, StatusBadge } from '@/components';
import type { SalesDashboardFilters } from '@/features/sales/sales-dashboard/types';
import { FilterPanel } from '@/components/dashboard/FilterPanel';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import { formatDate } from '@/utils/format';
import { BodyText, SectionTitle } from '@/components/data-display/Typography';

const mockRequests = [
  { id: 1, requestNo: 'REQ-2026-001', requestDate: '2026-06-01', branch: 'สาขากรุงเทพ', requester: 'พนักงานขาย A', customer: 'นายสมชาย ใจดี', vehicleModel: 'Honda Civic 2026', status: 'รอการประเมิน', remark: '' },
  { id: 2, requestNo: 'REQ-2026-002', requestDate: '2026-06-04', branch: 'สาขาชลบุรี', requester: 'พนักงานขาย B', customer: 'นางสาวสมหญิง แสนดี', vehicleModel: 'Toyota Yaris 2025', status: 'กำลังดำเนินการ', remark: '' },
];

const mockRecords = [
  { id: 1, evaluationNo: 'EVT-2026-001', evaluationDate: '2026-06-02', branch: 'สาขากรุงเทพ', evaluator: 'ผู้ประเมิน A', customer: 'นายสมชาย ใจดี', vehicleModel: 'Honda Civic 2026', chassisNo: 'CIV2026001', evaluatedPrice: '850000', status: 'ประเมินแล้ว' },
  { id: 2, evaluationNo: 'EVT-2026-002', evaluationDate: '2026-06-05', branch: 'สาขาชลบุรี', evaluator: 'ผู้ประเมิน B', customer: 'นางสาวสมหญิง แสนดี', vehicleModel: 'Toyota Yaris 2025', chassisNo: 'YAR2025002', evaluatedPrice: '720000', status: 'ประเมินแล้ว' },
];

interface UnifiedValuation {
  id: number;
  docType: 'ใบเสนอราคา' | 'บันทึกขอประเมินราคารถ' | 'บันทึกประเมินราคารถ';
  docNo: string;
  docDate: string;
  branch: string;
  person: string;
  customer: string;
  vehicleModel: string;
  status: string;
  price?: string;
  originalData: any;
}

export default function ValuationRequestHistoryPage() {
  const navigate = useNavigate();

  const [requests] = useState(() => {
    try { const raw = localStorage.getItem('sales:valuation-requests'); return raw ? JSON.parse(raw) : mockRequests; } catch { return mockRequests; }
  });

  const [records] = useState(() => {
    try { const raw = localStorage.getItem('sales:valuation-records'); return raw ? JSON.parse(raw) : mockRecords; } catch { return mockRecords; }
  });

  const [quotations] = useState(() => {
    try {
      const raw = localStorage.getItem('sales:quotations');
      if (raw) return JSON.parse(raw);
    } catch {}
    return [
      { id: 101, quotation_code: 'QT-2026-06-0001', quotation_date: '2026-06-05', branch_name: 'สาขาสำนักงานใหญ่', salesperson_name: 'พนักงานขาย A', customer_name: 'นายสมชาย ใจดี', brand: 'Honda', model: 'Civic 2026', grand_total: 850000, status: 'draft' },
      { id: 102, quotation_code: 'QT-2026-06-0002', quotation_date: '2026-06-05', branch_name: 'สาขาสำนักงานใหญ่', salesperson_name: 'พนักงานขาย B', customer_name: 'นางสาวสมหญิง แสนดี', brand: 'Toyota', model: 'Yaris 2025', grand_total: 720000, status: 'active' }
    ];
  });

  const allItems: UnifiedValuation[] = useMemo(() => {
    const r1 = requests.map((r: any) => ({
      id: r.id,
      docType: 'บันทึกขอประเมินราคารถ' as const,
      docNo: r.requestNo,
      docDate: r.requestDate,
      branch: r.branch,
      person: r.requester,
      customer: r.customer,
      vehicleModel: r.vehicleModel,
      status: r.status,
      originalData: r
    }));
    const r2 = records.map((r: any) => ({
      id: r.id,
      docType: 'บันทึกประเมินราคารถ' as const,
      docNo: r.evaluationNo,
      docDate: r.evaluationDate,
      branch: r.branch,
      person: r.evaluator,
      customer: r.customer,
      vehicleModel: r.vehicleModel,
      status: r.status || 'ประเมินแล้ว',
      price: r.evaluatedPrice,
      originalData: r
    }));
    const r3 = quotations.map((q: any) => ({
      id: q.id,
      docType: 'ใบเสนอราคา' as const,
      docNo: q.quotation_code,
      docDate: q.quotation_date,
      branch: q.branch_name || 'สาขาสำนักงานใหญ่',
      person: q.salesperson_name || 'พนักงานขาย',
      customer: q.customer_name || 'ลูกค้าทั่วไป',
      vehicleModel: `${q.brand || ''} ${q.model || ''}`.trim() || 'รถยนต์',
      status: q.status === 'draft' ? 'ฉบับร่าง' : 'เผยแพร่แล้ว',
      price: String(q.grand_total || ''),
      originalData: q
    }));
    return [...r1, ...r2, ...r3].sort((a, b) => new Date(b.docDate).getTime() - new Date(a.docDate).getTime());
  }, [requests, records, quotations]);

  const [searchTerm, setSearchTerm] = useState('');
  const [docTypeFilter, setDocTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilterVal, setDateFilterVal] = useState({ from: '', to: '' });

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredItems = allItems.filter(item => {
    if (docTypeFilter !== 'all' && item.docType !== docTypeFilter) return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      if (!item.docNo.toLowerCase().includes(term) && !item.customer.toLowerCase().includes(term) && !item.vehicleModel.toLowerCase().includes(term)) {
        return false;
      }
    }
    if (dateFilterVal.from && new Date(item.docDate) < new Date(dateFilterVal.from)) return false;
    if (dateFilterVal.to && new Date(item.docDate) > new Date(dateFilterVal.to)) return false;
    return true;
  });

  const paginatedItems = filteredItems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const filters = {
    searchTerm: searchTerm,
    dateFrom: dateFilterVal.from,
    dateTo: dateFilterVal.to,
    branch: 'all',
    documentType: docTypeFilter,
    vehicleType: 'all',
    vehicleCondition: 'all',
    source: 'all',
    status: statusFilter,
    openForSale: 'all'
  } as SalesDashboardFilters;

  const handleFilterChange = (changes: any) => {
    if (changes.searchTerm !== undefined) setSearchTerm(changes.searchTerm);
    if (changes.documentType !== undefined) setDocTypeFilter(changes.documentType);
    if (changes.status !== undefined) setStatusFilter(changes.status);
    if (changes.dateFrom !== undefined || changes.dateTo !== undefined) {
      setDateFilterVal(prev => ({
        ...prev,
        from: changes.dateFrom !== undefined ? changes.dateFrom : prev.from,
        to: changes.dateTo !== undefined ? changes.dateTo : prev.to,
      }));
    }
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setDocTypeFilter('all');
    setStatusFilter('all');
    setDateFilterVal({ from: '', to: '' });
  };

  const handleEdit = (item: UnifiedValuation) => {
    if (item.docType === 'ใบเสนอราคา') {
      navigate('/sales/quotation', { state: { editItem: item.originalData } });
    } else if (item.docType === 'บันทึกขอประเมินราคารถ') {
      navigate('/sales/valuation-request', { state: { editItem: item.originalData } });
    } else {
      navigate('/sales/valuation-record', { state: { editItem: item.originalData } });
    }
  };

  return (
    <div className="space-y-6 p-8 relative min-h-0 bg-white">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <SectionTitle as="h1" className="text-2xl font-bold text-gray-900">ประวัติการประเมินราคารถ</SectionTitle>
            <BodyText as="span" className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-medium">Valuation History</BodyText>
          </div>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">ตรวจสอบและกรองบันทึกการขอประเมินและผลการประเมินรถทั้งหมด</BodyText>
        </div>
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
          >
            <TbRefresh className="h-4 w-4" />
            รีเฟรชข้อมูล
          </button>
        </div>
      </header>

      <section className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-6">
          <div onClick={() => { setDocTypeFilter('all'); setStatusFilter('all'); }} className={`cursor-pointer transition-all ${docTypeFilter === 'all' && statusFilter === 'all' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbBuildingWarehouse size={20} />} title="รายการทั้งหมด" value={`${allItems.length} รายการ`} trend="เอกสารรวมทั้งหมด" trendUp={true} />
          </div>
          <div onClick={() => { setDocTypeFilter('ใบเสนอราคา'); setStatusFilter('all'); }} className={`cursor-pointer transition-all ${docTypeFilter === 'ใบเสนอราคา' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbFileText size={20} />} title="ใบเสนอราคา" value={`${quotations.length} รายการ`} trend="ใบเสนอราคาทั้งหมด" trendUp={true} />
          </div>
          <div onClick={() => { setDocTypeFilter('บันทึกขอประเมินราคารถ'); setStatusFilter('all'); }} className={`cursor-pointer transition-all ${docTypeFilter === 'บันทึกขอประเมินราคารถ' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbFileDescription size={20} />} title="คำขอประเมินราคา" value={`${requests.length} รายการ`} trend="รอประเมินหรือกำลังดำเนินการ" trendUp={false} />
          </div>
          <div onClick={() => { setDocTypeFilter('บันทึกประเมินราคารถ'); setStatusFilter('all'); }} className={`cursor-pointer transition-all ${docTypeFilter === 'บันทึกประเมินราคารถ' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbClipboardCheck size={20} />} title="ผลการประเมิน" value={`${records.length} รายการ`} trend="ประเมินราคาเรียบร้อย" trendUp={true} />
          </div>
          <div onClick={() => { setStatusFilter('ยกเลิก'); setDocTypeFilter('all'); }} className={`cursor-pointer transition-all ${statusFilter === 'ยกเลิก' ? 'opacity-100' : 'opacity-60 hover:opacity-100'}`}>
            <MetricCard icon={<TbBan size={20} />} title="ยกเลิกรายการ" value={`0 รายการ`} trend="รายการที่ไม่ใช้งาน" trendUp={false} />
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-4">
        <FilterPanel
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          hideSource={true}
          hideOpenForSale={true}
          customDocumentOptions={['ใบเสนอราคา', 'บันทึกขอประเมินราคารถ', 'บันทึกประเมินราคารถ']}
        />

        <div className="w-full">
          <DashboardMainTable
            title="รายการประวัติประเมินราคารถ"
            subtitle={`Total: ${filteredItems.length} Records`}
            icon={TbFileDescription}
            isWhiteHeader={true}
            data={paginatedItems}
            onRowClick={(item) => handleEdit(item)}
            columns={[
              { header: 'ประเภทเอกสาร', key: 'docType', width: '15%', headerClassName: 'bg-white text-gray-500 font-semibold text-xs border-b px-4 py-3', render: (item) => <BodyText as="span" className="text-xs font-medium text-gray-700 bg-gray-100 px-2 py-1 rounded-md">{item.docType}</BodyText> },
              { header: 'เลขที่เอกสาร', key: 'docNo', width: '15%', headerClassName: 'bg-white text-gray-500 font-semibold text-xs border-b px-4 py-3', render: (item) => <BodyText as="span" className="text-sm font-medium text-primary-600">{item.docNo}</BodyText> },
              { header: 'วันที่', key: 'docDate', width: '10%', headerClassName: 'bg-white text-gray-500 font-semibold text-xs border-b px-4 py-3', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950">{formatDate(item.docDate)}</BodyText> },
              { header: 'ชื่อลูกค้า', width: '20%', headerClassName: 'bg-white text-gray-500 font-semibold text-xs border-b px-4 py-3', render: (item) => <BodyText as="span" className="text-sm font-medium text-gray-950">{item.customer}</BodyText> },
              { header: 'รุ่นรถ', width: '15%', headerClassName: 'bg-white text-gray-500 font-semibold text-xs border-b px-4 py-3', render: (item) => <BodyText as="span" className="text-sm text-gray-600 truncate max-w-[200px]" title={item.vehicleModel}>{item.vehicleModel}</BodyText> },
              { header: 'สถานะ/ราคา', align: 'center', width: '15%', headerClassName: 'bg-white text-gray-500 font-semibold text-xs border-b px-4 py-3', render: (item) => {
                if (item.price) return <span className="font-bold text-primary-600">{Number(item.price).toLocaleString()} <span className="text-xs font-normal text-gray-400">บาท</span></span>;
                const type = item.status === 'รอการประเมิน' ? 'warning' : item.status === 'กำลังดำเนินการ' ? 'info' : 'success';
                return <StatusBadge status={type} label={item.status} />;
              }},
              {
                header: 'เครื่องมือ', align: 'center', width: '10%', headerClassName: 'bg-white text-gray-500 font-semibold text-xs border-b px-4 py-3',
                render: (item) => (
                  <div className="flex justify-center gap-2">
                    <button 
                      onClick={e => { e.stopPropagation(); handleEdit(item); }} 
                      className="w-10 h-10 rounded-xl flex items-center justify-center border-2 bg-white border-gray-100 text-blue-600 hover:border-blue-500 hover:bg-blue-50 hover:shadow-lg transition-all"
                      title="ดู/แก้ไขรายละเอียด"
                    >
                      <TbSearch className="w-5 h-5" />
                    </button>
                  </div>
                )
              }
            ]}
            pagination={{ currentPage, totalItems: filteredItems.length, pageSize, onPageChange: setCurrentPage, onPageSizeChange: s => { setPageSize(s); setCurrentPage(1); } }}
          />
        </div>
      </div>
    </div>
  );
}
