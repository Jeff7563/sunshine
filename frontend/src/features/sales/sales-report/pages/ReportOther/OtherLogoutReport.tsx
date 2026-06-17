import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { CheckboxOptionGroup } from '@/features/sales/components';
import { DatePicker, LookupInput } from '@/components/forms';

const OtherLogoutReport = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    branchCode: '',
    transferDate: '',
    saleType: 'ขายสด',
    printer: 'DOT',
    orderBy1: 'ตามลำดับวันที่',
    orderBy2: 'ตามรหัสสินค้า',
  });
  const [processedData, setProcessedData] = useState<any[]>([]);

  const columns = [
    {
      header: '#', width: '60px', align: 'center',
      render: (_: any, idx: number) => <span className="text-gray-400 font-bold">{idx + 1}</span>,
    },
    { header: 'วันที่ลงทะเบียน', key: 'date', render: (row: any) => <span>{row.date}</span> },
    { header: 'สถานะ', key: 'status', render: (row: any) => <span>{row.status}</span> },
  ];

  const branchLookupColumns = [{ key: 'branch_code', label: 'รหัสสาขา' }, { key: 'branch_name', label: 'ชื่อสาขา' }];
  const branchLookupData = [
    { branch_code: 'BR001', branch_name: 'สาขาใหญ่' },
    { branch_code: 'BR002', branch_name: 'สาขาเมืองทอง' },
    { branch_code: 'BR003', branch_name: 'สาขาราชเทวี' },
  ];

  // renderOptionButtons removed

export default OtherLogoutReport;
