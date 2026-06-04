import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { SidebarToggle } from '../../../components/ReportUI';
import LookupField from '@/components/forms/LookupField';

type PrinterType = 'dot_matrix' | 'laser';
type DisplayType = 'sale_date' | 'branch' | 'sales_person' | 'contract_no';

const CheckGuarantorReport = () => {
  const navigate = useNavigate();
  const [processedData, setProcessedData] = useState<any[]>([]);

  const [printerType, setPrinterType] = useState<PrinterType>('dot_matrix');
  const [displayType, setDisplayType] = useState<DisplayType>('sale_date');

  // Filter states for left panel
  const [branchCode] = useState<string>('');
  const [salesStaffCode] = useState<string>('');
  const [contractNoFrom] = useState<string>('');
  const [contractNoTo] = useState<string>('');

  const printerOptions: { val: PrinterType; label: string }[] = [
    { val: 'dot_matrix', label: 'Dot Matrix' },
    { val: 'laser', label: 'Laser Print' },
  ];

  const displayOptions: { val: DisplayType; label: string }[] = [
    { val: 'sale_date', label: 'วันที่ขาย' },
    { val: 'branch', label: 'สาขา' },
    { val: 'sales_person', label: 'พนักงานขาย' },
    { val: 'contract_no', label: 'เลขที่สัญญา' },
  ];

  const columns = [
    {
      header: '#', width: '60px', align: 'center',
      render: (_: any, idx: number) => <span className="text-gray-400 font-bold">{idx + 1}</span>,
    },
    // TODO: Add actual columns here
    { header: 'ข้อมูล', key: 'data', render: (row: any) => <span>{row.data}</span> },
  ];

  return (
    <ReportPageTemplate
      title="รายงานการขายผ่อนและผู้คำประกัน"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงาน CheckGuarantorReport', active: true },
      ]}
      tableTitle="รายงานผล"
      processedData={processedData}
      columns={columns}
      onProcess={(filters) => {
        console.log('Filters applied:', filters, 'Printer:', printerType, 'Display:', displayType);
        // TODO: Fetch data based on filters
        setProcessedData([{ id: 1, data: 'Mock Data' }]);
      }}
      customFilters={
        <div className="contents">
          <LookupField
            label="รหัสสาขา"
            value={branchCode}
            placeholder="เลือกรหัสสาขา..."
            onClick={() => {
              // TODO: Open modal for branch code lookup
            }}
          />
          <LookupField
            label="รหัสพนักงานขาย"
            value={salesStaffCode}
            placeholder="เลือกรหัสพนักงานขาย..."
            onClick={() => {
              // TODO: Open modal for sales staff code lookup
            }}
          />
          <LookupField
            label="จากเลขที่สัญญา"
            value={contractNoFrom}
            placeholder="เลือกจากเลขที่สัญญา..."
            onClick={() => {
              // TODO: Open modal for contract no from lookup
            }}
          />
          <LookupField
            label="ถึงเลขที่สัญญา"
            value={contractNoTo}
            placeholder="เลือกถึงเลขที่สัญญา..."
            onClick={() => {
              // TODO: Open modal for contract no to lookup
            }}
          />
        </div>
      }
      rightPanelContent={
        <div className="space-y-8 mt-2">
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">เครื่องพิมพ์</div>
            <SidebarToggle value={printerType} options={printerOptions} onChange={setPrinterType} />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">ตัวเลือกการแสดงผล</div>
            <SidebarToggle value={displayType} options={displayOptions} onChange={setDisplayType} />
          </div>
        </div>
      }
    />
  );
};

export default CheckGuarantorReport;
