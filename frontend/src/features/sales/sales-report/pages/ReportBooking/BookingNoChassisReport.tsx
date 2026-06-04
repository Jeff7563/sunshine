import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus, TbChartBar, TbDeviceIpad, TbDeviceDesktop, TbSortAscending } from 'react-icons/tb';
import { SidebarToggle } from '../../../components/ReportUI';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';

// ─── Types ────────────────────────────────────────────────────────────────────
type PrinterType = 'laser' | 'dot_matrix';
type SortType = 'booking_no' | 'model_color';
type BookingSource = 'all' | 'ipad' | 'general';

interface CarReservationRow {
  id: number;
  booking_no: string;
  booking_date: string;
  branch_name: string;
  sales_code: string;
  sales_name: string;
  customer_name: string;
  brand_name: string;
  model_name: string;
  type_name: string;
  color_name: string;
  product_type: string;
  booking_source: BookingSource;
  deposit_amount: number;
  status: string;
}

// ─── Component ────────────────────────────────────────────────────────────────
const BookingNoChassisReport = () => {
  const navigate = useNavigate();
  
  const [processedData, setProcessedData] = useState<CarReservationRow[]>([]);
  const [printerType, setPrinterType] = useState<PrinterType>('laser');
  const [sortType, setSortType] = useState<SortType>('booking_no');
  const [bookingSource, setBookingSource] = useState<BookingSource>('all');

  const summaryRows = useMemo<CarReservationRow[]>(() => {
    // TODO: replace with real data source based on filters
    return [];
  }, [bookingSource]);

  const grandDeposit = processedData.reduce((s, r) => s + r.deposit_amount, 0);

  const columns = [
    {
      header: '#', width: '60px', align: 'center',
      render: (_: any, idx: number) => <span className="text-gray-400 font-bold">{idx + 1}</span>,
    },
    {
      header: 'เลขที่ใบจอง', key: 'booking_no',
      render: (row: any) => <span className="text-orange-600 font-bold tracking-tight">{row.booking_no}</span>,
    },
    {
      header: 'วันที่จอง', key: 'booking_date',
      render: (row: any) => <span className="text-gray-700 font-bold tabular-nums">{row.booking_date}</span>,
    },
    { header: 'สาขา', key: 'branch_name', render: (row: any) => <span className="text-gray-950 font-bold">{row.branch_name}</span> },
    { header: 'พนักงานขาย', key: 'sales_name', render: (row: any) => <span className="text-gray-950 font-bold">{row.sales_name}</span> },
    { header: 'ลูกค้า', key: 'customer_name', render: (row: any) => <span className="text-gray-950 font-bold">{row.customer_name}</span> },
    {
      header: 'ยี่ห้อ / รุ่น / สี',
      render: (row: any) => (
        <div className="flex flex-col">
          <span className="text-gray-950 font-bold">{row.brand_name} {row.model_name}</span>
          <span className="text-gray-400 text-[12px] font-semibold">{row.type_name} · {row.color_name}</span>
        </div>
      ),
    },
    {
      header: 'แหล่งจอง', align: 'center',
      render: (row: any) => (
        <span className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest ${row.booking_source === 'ipad'
            ? 'bg-blue-50 text-blue-600 border border-blue-200'
            : 'bg-gray-50 text-gray-500 border border-gray-200'
          }`}>
          {row.booking_source === 'ipad' ? 'IPAD' : 'ทั่วไป'}
        </span>
      ),
    },
    {
      header: 'เงินจอง', align: 'right',
      render: (row: any) => (
        <span className="text-gray-950 font-bold tabular-nums">
          {(row.deposit_amount || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
        </span>
      ),
    },
  ];

  const printerOptions: { val: PrinterType; label: string }[] = [
    { val: 'laser', label: 'Laser Print' },
    { val: 'dot_matrix', label: 'Dot Matrix' },
  ];

  const sortOptions: { val: SortType; label: string }[] = [
    { val: 'booking_no', label: 'เรียงตามใบจอง' },
    { val: 'model_color', label: 'เรียงตามรุ่น แบบ สี' },
  ];

  const bookingSourceOptions: { val: BookingSource; label: string; icon: any }[] = [
    { val: 'all', label: 'ทั้งหมด', icon: TbChartBar },
    { val: 'ipad', label: 'IPAD', icon: TbDeviceIpad },
    { val: 'general', label: 'ทั่วไป', icon: TbDeviceDesktop },
  ];

  return (
    <ReportPageTemplate
      title="รายงานการจองรถไม่ระบุตัวถัง"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงาน BookingNoChassisReport', active: true },
      ]}
      tableTitle="รายงานการรับจองรถ"
      processedData={processedData}
      columns={columns}
      onProcess={(filters) => {
        console.log('Filters:', filters, 'Sort:', sortType, 'Source:', bookingSource);
        setProcessedData(summaryRows);
      }}
      tableFooter={
        <div className="bg-gray-50/80 px-10 py-8 border-t-2 border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                สรุปรายการจองทั้งสิ้น:
              </span>
              <div className="px-4 py-2 bg-white rounded-xl border border-gray-100 shadow-inner">
                <span className="text-2xl font-black text-gray-950 tracking-tighter">
                  {processedData.length} รายการ
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-base font-semibold text-orange-500 mb-2">ยอดเงินจองรวมสุทธิ</span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-gray-950 tracking-tighter tabular-nums leading-none">
                  {grandDeposit.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-sm font-bold text-gray-400 uppercase">บาท</span>
              </div>
            </div>
          </div>
        </div>
      }
      rightPanelContent={
        <div className="space-y-8 mt-2">
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">ประเภทเครื่องพิมพ์</div>
            <SidebarToggle value={printerType} options={printerOptions} onChange={setPrinterType} />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
              <TbSortAscending size={16} className="text-gray-400" /> การเรียงในรายงาน
            </div>
            <SidebarToggle value={sortType} options={sortOptions} onChange={setSortType} />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">รูปแบบการจอง</div>
            <SidebarToggle value={bookingSource} options={bookingSourceOptions} onChange={setBookingSource} />
          </div>
          {summaryRows.length > 0 && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">สรุปผล</div>
              <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 space-y-3 shadow-inner">
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">รายการจอง</span>
                  <span className="text-[14px] font-bold text-gray-900">{summaryRows.length} รายการ</span>
                </div>
                <div className="w-full h-px bg-gray-100" />
                <div className="flex justify-between items-center">
                  <span className="text-[12px] font-bold text-gray-400">เงินจองรวม</span>
                  <span className="text-[13px] font-bold text-indigo-700 tabular-nums">
                    {summaryRows.reduce((s, r) => s + r.deposit_amount, 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      }
    />
  );
};

export default BookingNoChassisReport;
