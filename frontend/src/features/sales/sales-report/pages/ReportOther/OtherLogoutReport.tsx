import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';

const OtherLogoutReport = () => {
  const navigate = useNavigate();
  const [processedData, setProcessedData] = useState<any[]>([]);

  const columns = [
    {
      header: '#', width: '60px', align: 'center',
      render: (_: any, idx: number) => <span className="text-gray-400 font-bold">{idx + 1}</span>,
    },
    { header: 'วันที่ลงทะเบียน', key: 'date', render: (row: any) => <span>{row.date}</span> },
    { header: 'สถานะ', key: 'status', render: (row: any) => <span>{row.status}</span> },
  ];

  return (
    <ReportPageTemplate
      title="รายงานออกจากระบบอื่น ๆ"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงานออกจากระบบอื่น ๆ', active: true },
      ]}
      processedData={processedData}
      columns={columns}
      onProcess={() => {
        setProcessedData([]);
      }}
      hideDefaultFilters={false}
    />
  );
};

export default OtherLogoutReport;
