import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus, TbSortAscending, TbCalendar, TbDeviceIpad, TbDeviceDesktop } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { SidebarToggle } from '../../../components/ReportUI';

type PrinterType = 'dot_matrix' | 'laser';
type SortType = 'booking_no' | 'model_color';
type DateCondition = 'booking_date' | 'sale_date';
type BookingSource = 'general' | 'ipad';

const BookingUnsoldReport = () => {
  const navigate = useNavigate();
  const [processedData, setProcessedData] = useState<any[]>([]);

  const [printerType, setPrinterType] = useState<PrinterType>('dot_matrix');
  const [sortType, setSortType] = useState<SortType>('booking_no');
  const [dateCondition, setDateCondition] = useState<DateCondition>('booking_date');
  const [bookingSource, setBookingSource] = useState<BookingSource>('general');

  const printerOptions: { val: PrinterType; label: string }[] = [
    { val: 'dot_matrix', label: 'Dot Matrix' },
    { val: 'laser', label: 'Laser Print' },
  ];

  const sortOptions: { val: SortType; label: string }[] = [
    { val: 'booking_no', label: 'เรียงตามใบจอง' },
    { val: 'model_color', label: 'เรียงตามรุ่น แบบ สี' },
  ];

  const dateConditionOptions: { val: DateCondition; label: string }[] = [
    { val: 'booking_date', label: 'ตามวันที่จอง' },
    { val: 'sale_date', label: 'ตามวันที่ขาย' },
  ];

  const bookingSourceOptions: { val: BookingSource; label: string; icon?: any }[] = [
    { val: 'general', label: 'ทั่วไป', icon: TbDeviceDesktop },
    { val: 'ipad', label: 'Ipad', icon: TbDeviceIpad },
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
      title="รายงานการขายรถจอง"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงาน BookingUnsoldReport', active: true },
      ]}
      tableTitle="รายงานผล"
      processedData={processedData}
      columns={columns}
      onProcess={(filters) => {
        console.log('Filters applied:', filters, 'Printer:', printerType, 'Sort:', sortType, 'Date:', dateCondition, 'Source:', bookingSource);
        // TODO: Fetch data based on filters
        setProcessedData([{ id: 1, data: 'Mock Data' }]);
      }}
      rightPanelContent={
        <div className="space-y-8 mt-2">
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">รูปแบบการพิมพ์</div>
            <SidebarToggle value={printerType} options={printerOptions} onChange={setPrinterType} />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
              <TbSortAscending size={16} className="text-gray-400" /> การเรียงในรายงาน
            </div>
            <SidebarToggle value={sortType} options={sortOptions} onChange={setSortType} />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
              <TbCalendar size={16} className="text-gray-400" /> เงื่อนไขวันที่
            </div>
            <SidebarToggle value={dateCondition} options={dateConditionOptions} onChange={setDateCondition} />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">รูปแบบการจอง</div>
            <SidebarToggle value={bookingSource} options={bookingSourceOptions} onChange={setBookingSource} />
          </div>
        </div>
      }
    />
  );
};

export default BookingUnsoldReport;
