import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus, TbFolder } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { SidebarToggle } from '../../../components/ReportUI';

type PrinterType = 'dot_matrix' | 'laser';
type SortOrder = 'sale_date' | 'contract_number' | 'customer_code' | 'reference_number';

type ProductStatus = 'new' | 'old' | 'all';
type ReportLayout = 'detail' | 'summary';

const OtherStatusReport = () => {
  const navigate = useNavigate();
  const [processedData, setProcessedData] = useState<any[]>([]);
  const [branchCode, setBranchCode] = useState('');
  const [contractStatus, setContractStatus] = useState('');
  const [billColl, setBillColl] = useState('');
  const [customerGroup, setCustomerGroup] = useState('');
  const [productGroup, setProductGroup] = useState('');
  const [contractNumber, setContractNumber] = useState('');
  const [productStatus, setProductStatus] = useState<ProductStatus>('all');
  const [reportLayout, setReportLayout] = useState<ReportLayout>('detail');
  const [printerType, setPrinterType] = useState<PrinterType>('dot_matrix');
  const [sortOrder, setSortOrder] = useState<SortOrder>('sale_date');

  const columns = [
    {
      header: '#', width: '60px', align: 'center',
      render: (_: any, idx: number) => <span className="text-gray-400 font-bold">{idx + 1}</span>,
    },
    { header: 'ข้อมูล', key: 'data', render: (row: any) => <span>{row.data}</span> },
  ];

  const printerOptions: { val: PrinterType; label: string }[] = [
    { val: 'dot_matrix', label: 'Dot Matrix' },
    { val: 'laser', label: 'Laser Print' },
  ];

  const productStatusOptions: { val: ProductStatus; label: string }[] = [
    { val: 'new', label: 'ใหม่' },
    { val: 'old', label: 'เก่า' },
    { val: 'all', label: 'ทั้งหมด' },
  ];

  const reportLayoutOptions: { val: ReportLayout; label: string }[] = [
    { val: 'detail', label: 'แบบละเอียด' },
    { val: 'summary', label: 'สรุป' },
  ];

  const sortOrderOptions: { val: SortOrder; label: string }[] = [
    { val: 'sale_date', label: 'วันที่ขาย' },
    { val: 'contract_number', label: 'เลขที่สัญญา' },
    { val: 'customer_code', label: 'รหัสลูกค้า' },
    { val: 'reference_number', label: 'เลขที่อ้างอิง' },
  ];

  const renderField = (label: string, value: string, onChange: (val: string) => void, placeholder: string) => (
    <div>
      <label className="mb-1 block text-sm font-semibold text-gray-700">{label}</label>
      <div className="relative flex items-center rounded-lg border border-gray-300 bg-white focus-within:border-orange-500">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-l-lg border-none px-4 text-sm font-semibold text-gray-900 outline-none"
        />
        <button type="button" className="h-11 w-12 flex items-center justify-center rounded-r-lg bg-orange-500 text-white">
          <TbFolder size={18} />
        </button>
      </div>
    </div>
  );

  return (
    <ReportPageTemplate
      title="รายงานสถานะสัญญาเช่าซื้อ"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงานสถานะสัญญาเช่าซื้อ', active: true },
      ]}
      tableTitle="รายงานผล"
      processedData={processedData}
      columns={columns}
      onProcess={() => {
        console.log('Filters applied:', {
          branchCode,
          contractStatus,
          billColl,
          customerGroup,
          productGroup,
          contractNumber,
          productStatus,
          reportLayout,
          printerType,
          sortOrder,
        });
        setProcessedData([{ id: 1, data: 'Mock Data' }]);
      }}
      hideDefaultFilters={true}
      customFilters={
        <div className="space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {renderField('รหัสสาขา', branchCode, setBranchCode, 'ระบุรหัสสาขา')}
            {renderField('กลุ่มสินค้า', productGroup, setProductGroup, 'ระบุกลุ่มสินค้า')}
            {renderField('สถานะสัญญา', contractStatus, setContractStatus, 'ระบุสถานะสัญญา')}
            {renderField('เลขที่สัญญา', contractNumber, setContractNumber, 'ระบุเลขที่สัญญา')}
            {renderField('BillColl', billColl, setBillColl, 'ระบุ BillColl')}
            {renderField('กลุ่มลูกค้า', customerGroup, setCustomerGroup, 'ระบุกลุ่มลูกค้า')}
          </div>
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-center text-xs text-red-700">
            ปรับปรุงงวดที่ขาดก่อนออกรายงานเพื่อคำนวนเบี้ยปรับให้ถูกต้อง
            <br />
            เติมเครื่องหมาย {'>'} คั่นเกรด กรณีต้องการรายงาน จากเกรด ถึง เกรด หรือเครื่องหมาย {'" "'} คั่น
          </div>
          <div className="space-y-8 mt-2">
            <div className="space-y-3">
              <div className="text-sm font-bold text-gray-700 ml-1">รูปแบบรายงาน</div>
              <SidebarToggle value={reportLayout} options={reportLayoutOptions} onChange={setReportLayout} />
            </div>
            <div className="space-y-3">
              <div className="text-sm font-bold text-gray-700 ml-1">เรียงลำดับข้อมูล</div>
              <SidebarToggle value={sortOrder} options={sortOrderOptions} onChange={setSortOrder} />
            </div>
          </div>
        </div>
      }
      rightPanelContent={
        <div className="space-y-8 mt-2">
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">สถานะสินค้า</div>
            <SidebarToggle value={productStatus} options={productStatusOptions} onChange={setProductStatus} />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">เครื่องพิมพ์</div>
            <SidebarToggle value={printerType} options={printerOptions} onChange={setPrinterType} />
          </div>
        </div>
      }
    />
  );
};

export default OtherStatusReport;
