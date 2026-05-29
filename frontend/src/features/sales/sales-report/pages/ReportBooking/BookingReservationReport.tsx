import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';

const BookingReservationReport = () => {
  const navigate = useNavigate();
  const [processedData, setProcessedData] = useState<any[]>([]);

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
      title="รายงาน BookingReservationReport"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงาน BookingReservationReport', active: true },
      ]}
      tableTitle="รายงานผล"
      processedData={processedData}
      columns={columns}
      onProcess={(filters) => {
        console.log('Filters applied:', filters);
        // TODO: Fetch data based on filters
        setProcessedData([{ id: 1, data: 'Mock Data' }]);
      }}
    />
  );
};

export default BookingReservationReport;
