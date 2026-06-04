import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus, TbSortAscending } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { SidebarToggle } from '../../../components/ReportUI';
import LookupField from '@/components/forms/LookupField';

type PrinterType = 'dot_matrix' | 'laser';
type ReportFormatType = 'single_col' | 'double_col';
type DisplayType = 'sale_date' | 'branch' | 'sales_person' | 'contract_no';
type VehicleStatus = 'new' | 'old' | 'all';

const CheckFinanceReport = () => {
  const navigate = useNavigate();
  const [processedData, setProcessedData] = useState<any[]>([]);

  const [printerType, setPrinterType] = useState<PrinterType>('dot_matrix');
  const [reportFormat, setReportFormat] = useState<ReportFormatType>('single_col');
  const [displayType, setDisplayType] = useState<DisplayType>('sale_date');
  const [vehicleStatus, setVehicleStatus] = useState<VehicleStatus>('all');

  // Filter states for left panel
  const [financeCompany] = useState<string>('');
  const [paymentType] = useState<string>('');
  const [salesActivity] = useState<string>('');
  const [purchaseRecommender] = useState<string>('');
  const [customerGroup] = useState<string>('');
  const [subdistrict] = useState<string>('');
  const [district] = useState<string>('');
  const [province] = useState<string>('');

  const printerOptions: { val: PrinterType; label: string }[] = [
    { val: 'dot_matrix', label: 'Dot Matrix' },
    { val: 'laser', label: 'Laser Print' },
  ];

  const reportFormatOptions: { val: ReportFormatType; label: string }[] = [
    { val: 'single_col', label: 'แบบเต็ม' },
    { val: 'double_col', label: 'แบบย่อ' },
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
      title="รายงานตรวจสอบการบันทึกการขายส่งไฟแนนซ์"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงาน CheckFinanceReport', active: true },
      ]}
      tableTitle="รายงานผล"
      processedData={processedData}
      columns={columns}
      onProcess={(filters) => {
        console.log('Filters applied:', filters, 'Report Format:', reportFormat, 'Printer:', printerType, 'Display:', displayType, 'Vehicle Status:', vehicleStatus);
        // TODO: Fetch data based on filters
        setProcessedData([{ id: 1, data: 'Mock Data' }]);
      }}
      customFilters={
        <div className="contents">
          <LookupField
            label="บริษัทไฟแนนซ์"
            value={financeCompany}
            placeholder="เลือกบริษัทไฟแนนซ์..."
            onClick={() => {
              // TODO: Open modal for finance company lookup
            }}
          />
          <LookupField
            label="ประเภทการชำระ"
            value={paymentType}
            placeholder="เลือกประเภทการชำระ..."
            onClick={() => {
              // TODO: Open modal for payment type lookup
            }}
          />
          <LookupField
            label="กิจกรรมการขาย"
            value={salesActivity}
            placeholder="เลือกกิจกรรมการขาย..."
            onClick={() => {
              // TODO: Open modal for sales activity lookup
            }}
          />
          <LookupField
            label="ผู้แนะนำการซื้อ"
            value={purchaseRecommender}
            placeholder="เลือกผู้แนะนำการซื้อ..."
            onClick={() => {
              // TODO: Open modal for purchase recommender lookup
            }}
          />
          <LookupField
            label="กลุ่มลูกค้า"
            value={customerGroup}
            placeholder="เลือกกลุ่มลูกค้า..."
            onClick={() => {
              // TODO: Open modal for customer group lookup
            }}
          />
          <LookupField
            label="ตำบล"
            value={subdistrict}
            placeholder="เลือกตำบล..."
            onClick={() => {
              // TODO: Open modal for subdistrict lookup
            }}
          />
          <LookupField
            label="อำเภอ"
            value={district}
            placeholder="เลือกอำเภอ..."
            onClick={() => {
              // TODO: Open modal for district lookup
            }}
          />
          <LookupField
            label="จังหวัด"
            value={province}
            placeholder="เลือกจังหวัด..."
            onClick={() => {
              // TODO: Open modal for province lookup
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
            <div className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
              <TbSortAscending size={16} className="text-gray-400" /> รูปแบบรายงาน
            </div>
            <SidebarToggle value={reportFormat} options={reportFormatOptions} onChange={setReportFormat} />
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

export default CheckFinanceReport;
