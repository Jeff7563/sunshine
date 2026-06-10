import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    TbFileInvoice, 
    TbReceipt, 
    TbCheck, 
    TbActivity, 
    TbEdit,
    TbCheckupList,
    TbTrash
} from 'react-icons/tb';
import { DashboardMainTable, SummaryCard } from '@/components/data-display';
import { SalesSubDashboardTemplate } from '../../../components/SalesSubDashboardTemplate';
import { FilterPanel } from '../../../sales-dashboard/components/FilterPanel';
import { useSalesDashboardStore } from '../../../sales-dashboard/store';
import Button from '@/components/forms/Button';

const MOCK_DATA = [
    {
        id: 1,
        contractNo: 'CT-2026-0001',
        docNo: 'SF-2026-0001',
        docType: 'บันทึกสรุปรายได้',
        date: '20/05/2569',
        branch: 'สาขาหลัก',
        customerName: 'สมชาย ใจดี',
        vehicle: 'Honda Wave 125i',
        vehicleCondition: 'ใหม่',
        openSale: 'เปิดขายปกติ',
        source: 'Walk-in',
        netPrice: 50500,
        status: 'รอดำเนินการ',
    }
];

const MonthlyIncomeDashboard = () => {
    const navigate = useNavigate();
    const { filters, setFilters, resetFilters } = useSalesDashboardStore();
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const summary = {
      total: MOCK_DATA.length,
      value: MOCK_DATA.reduce((acc, curr) => acc + curr.netPrice, 0),
      completed: MOCK_DATA.filter(i => i.status === 'เสร็จสิ้น').length,
      pending: MOCK_DATA.filter(i => i.status === 'รอดำเนินการ').length,
    };

    const summaryCards = [
        <SummaryCard key="1" icon={TbReceipt} label="Total Bookings" value={summary.total} unit="รายการ" color="gray" />,
        <SummaryCard key="2" icon={TbFileInvoice} label="มูลค่ารวม" value={summary.value.toLocaleString()} unit="บาท" color="blue" />,
        <SummaryCard key="3" icon={TbCheck} label="COMPLETED / เสร็จสิ้น" value={summary.completed} unit="รายการ" color="emerald" />,
        <SummaryCard key="4" icon={TbActivity} label="PROCESSING / รอดำเนินการ" value={summary.pending} unit="รายการ" color="amber" />
    ];

    const filterPanel = (
      <FilterPanel
        filters={filters}
        onChange={setFilters}
        onReset={resetFilters}
        isOpen={true}
        hideOpenForSale={true}
        hideSource={true}
        customDocumentOptions={['all', 'สรุปรายได้']}
        customStatusOptions={[
          { value: 'all', label: 'ทั้งหมด' },
          { value: 'active', label: 'เสร็จสิ้น' },
          { value: 'pending', label: 'รอดำเนินการ' }
        ]}
      />
    );

    return (
      <SalesSubDashboardTemplate
        title="บันทึกสรุปรายได้ประจำเดือน"
        subtitle="ตรวจสอบและกรองสถานะบันทึกสรุปรายได้ประจำเดือนรายสัญญา"
        categoryLabel="MRR Dashboard"
        summaryCards={summaryCards}
        filterPanel={filterPanel}
      >
        <DashboardMainTable
            title="รายการบันทึกสรุปรายได้"
            subtitle="ประวัติการบันทึกทั้งหมด"
            data={MOCK_DATA}
            pagination={{
                currentPage,
                totalItems: MOCK_DATA.length,
                pageSize,
                onPageChange: setCurrentPage,
                onPageSizeChange: setPageSize,
            }}
            columns={[
                {
                    header: 'เลขที่สัญญา',
                    key: 'contractNo',
                    width: '10%',
                    render: (item: any) => <span className="font-semibold text-blue-600">{item.contractNo}</span>,
                },
                {
                    header: 'เลขที่เอกสาร',
                    key: 'docNo',
                    width: '10%',
                    render: (item: any) => <span className="font-semibold text-gray-900">{item.docNo}</span>,
                },
                {
                    header: 'ประเภทเอกสาร',
                    key: 'docType',
                    width: '10%',
                    render: (item: any) => <span className="text-sm text-gray-700">{item.docType}</span>,
                },
                {
                    header: 'วันที่',
                    key: 'date',
                    width: '8%',
                    align: 'center',
                    render: (item: any) => <span className="text-sm text-gray-700">{item.date}</span>,
                },
                {
                    header: 'สาขา',
                    key: 'branch',
                    width: '8%',
                    render: (item: any) => <span className="text-sm text-gray-700">{item.branch}</span>,
                },
                {
                    header: 'ชื่อลูกค้า',
                    key: 'customerName',
                    width: '12%',
                    render: (item: any) => <span className="text-sm font-medium text-gray-900">{item.customerName}</span>,
                },
                {
                    header: 'รถ',
                    key: 'vehicle',
                    width: '12%',
                    render: (item: any) => <span className="text-sm font-medium text-gray-700">{item.vehicle}</span>,
                },
                {
                    header: 'สภาพรถ',
                    key: 'vehicleCondition',
                    width: '8%',
                    align: 'center',
                    render: (item: any) => <span className="text-sm text-gray-700">{item.vehicleCondition}</span>,
                },
                {
                    header: 'เปิดขาย',
                    key: 'openSale',
                    width: '8%',
                    align: 'center',
                    render: (item: any) => <span className="text-sm text-gray-700">{item.openSale}</span>,
                },
                {
                    header: 'แหล่งที่มา',
                    key: 'source',
                    width: '8%',
                    align: 'center',
                    render: (item: any) => <span className="text-sm text-gray-700">{item.source}</span>,
                },
                {
                    header: 'เครื่องมือ',
                    key: 'actions',
                    width: '6%',
                    align: 'right',
                    render: (item: any) => (
                      <div className="flex justify-end gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => navigate('/sales/mrr/form')}>แก้ไข</Button>
                      </div>
                    ),
                },
            ]}
        />
      </SalesSubDashboardTemplate>
    );
};

export default MonthlyIncomeDashboard;
