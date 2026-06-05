import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { SidebarToggle } from '../../../components/ReportUI';
import LookupField from '@/components/forms/LookupField';
import DatePicker from '@/components/forms/DatePicker';

type PrinterType = 'dot_matrix' | 'laser';
type DisplayType = 'sale_date' | 'branch' | 'sales_person' | 'contract_no';
type VehicleStatus = 'new' | 'old' | 'all';
type RecognitionMethod = 'syd' | 'str' | 'eff_before' | 'eff_after' | 'all';

const AuditInstallmentReport = () => {
  const navigate = useNavigate();
  const [processedData, setProcessedData] = useState<any[]>([]);

  // Right Panel States
  const [recognitionMethod, setRecognitionMethod] = useState<RecognitionMethod>('all');
  const [printerType, setPrinterType] = useState<PrinterType>('dot_matrix');
  const [displayType, setDisplayType] = useState<DisplayType>('sale_date');
  const [vehicleStatus, setVehicleStatus] = useState<VehicleStatus>('all');

  // Left Panel (Filters) States
  const [branch] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [salespersonCode] = useState<string>('');
  const [salesActivity] = useState<string>('');
  const [subdistrict] = useState<string>('');
  const [district] = useState<string>('');
  const [province] = useState<string>('');
  const [productGroup] = useState<string>('');
  const [brand] = useState<string>('');
  const [model] = useState<string>('');
  const [color] = useState<string>('');
  const [style] = useState<string>('');
  const [customerCode] = useState<string>('');

  const recognitionOptions: { val: RecognitionMethod; label: string }[] = [
    { val: 'syd', label: 'SYD' },
    { val: 'str', label: 'STR' },
    { val: 'eff_before', label: 'EFF(สัญญาก่อน 1/1/2551)' },
    { val: 'eff_after', label: 'EFF(สัญญาตั้งแต่ 1/1/2551)' },
    { val: 'all', label: 'ALL' },
  ];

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

  const vehicleStatusOptions: { val: VehicleStatus; label: string }[] = [
    { val: 'new', label: 'ใหม่' },
    { val: 'old', label: 'เก่า' },
    { val: 'all', label: 'ทั้งหมด' },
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
      title="รายงานการขายผ่อน(บัญชี)"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงาน AuditInstallmentReport', active: true },
      ]}
      tableTitle="รายงานผล"
      processedData={processedData}
      columns={columns}
      onProcess={(filters) => {
        console.log('Filters applied:', filters, { recognitionMethod, printerType, displayType, vehicleStatus });
        // TODO: Fetch data based on filters
        setProcessedData([{ id: 1, data: 'Mock Data' }]);
      }}
      customFilters={
        <div className="contents">
          <LookupField
            label="สาขา"
            value={branch}
            placeholder="เลือกสาขา..."
            onClick={() => { }}
          />
          <DatePicker
            label="จากวันที่ขาย"
            value={fromDate}
            onChange={setFromDate}
          />
          <DatePicker
            label="ถึงวันที่ขาย"
            value={toDate}
            onChange={setToDate}
          />
          <LookupField
            label="รหัสพนักงานขาย"
            value={salespersonCode}
            placeholder="เลือกรหัสพนักงานขาย..."
            onClick={() => { }}
          />
          <LookupField
            label="กิจกรรมการขาย"
            value={salesActivity}
            placeholder="เลือกกิจกรรมการขาย..."
            onClick={() => { }}
          />
          <LookupField
            label="ตำบล"
            value={subdistrict}
            placeholder="เลือกตำบล..."
            onClick={() => { }}
          />
          <LookupField
            label="อำเภอ"
            value={district}
            placeholder="เลือกอำเภอ..."
            onClick={() => { }}
          />
          <LookupField
            label="จังหวัด"
            value={province}
            placeholder="เลือกจังหวัด..."
            onClick={() => { }}
          />
          {/* Removed lower lookup filters: กลุ่มสินค้า, ยี่ห้อ, รุ่น, สี, แบบ, รหัสลูกค้า */}
        </div>
      }
      rightPanelContent={
        <div className="space-y-8 mt-2">
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">วิธีรับรู้</div>
            <SidebarToggle value={recognitionMethod} options={recognitionOptions} onChange={setRecognitionMethod} />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">เครื่องพิมพ์</div>
            <SidebarToggle value={printerType} options={printerOptions} onChange={setPrinterType} />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">ตัวเลือกการแสดงผล</div>
            <SidebarToggle value={displayType} options={displayOptions} onChange={setDisplayType} />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">สถานะรถ</div>
            <SidebarToggle value={vehicleStatus} options={vehicleStatusOptions} onChange={setVehicleStatus} />
          </div>
        </div>
      }
    />
  );
};

export default AuditInstallmentReport;
