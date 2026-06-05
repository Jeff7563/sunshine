import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus, TbFolder, TbSortAscending } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { SidebarToggle } from '../../../components/ReportUI';

const SumIncomeReport = () => {
  const navigate = useNavigate();
  const [processedData, setProcessedData] = useState<any[]>([]);
  const [branchCode, setBranchCode] = useState<string>('');
  const [fromContract, setFromContract] = useState<string>('');
  const [toContract, setToContract] = useState<string>('');
  const [month, setMonth] = useState<string>('1');
  const [year, setYear] = useState<string>(new Date().getFullYear().toString());
  const [printerType, setPrinterType] = useState<'dot_matrix' | 'laser'>('laser');

  const printerOptions = [
    { val: 'dot_matrix', label: 'Dot Matrix' },
    { val: 'laser', label: 'Laser Print' },
  ];

  const yearOptions = Array.from({ length: 10 }, (_, idx) => {
    const y = new Date().getFullYear() - 5 + idx;
    return { val: y.toString(), label: y.toString() };
  });

  const monthOptions = Array.from({ length: 12 }, (_, idx) => ({ val: (idx + 1).toString(), label: (idx + 1).toString() }));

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
      title="รายงาน SumIncomeReport"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงาน SumIncomeReport', active: true },
      ]}
      tableTitle="รายงานผล"
      processedData={processedData}
      columns={columns}
      onProcess={() => {
        console.log('Filters applied:', { branchCode, fromContract, toContract, month, year, printerType });
        setProcessedData([{ id: 1, data: 'Mock Data' }]);
      }}
      hideDefaultFilters={true}
      customFilters={
        <div className="flex justify-center pb-6">
          <div className="w-full max-w-4xl grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">รหัสสาขา</label>
              <div className="relative flex items-center rounded-lg border border-gray-300 bg-white focus-within:border-orange-500">
                <input
                  type="text"
                  value={branchCode}
                  onChange={(e) => setBranchCode(e.target.value)}
                  placeholder="ระบุรหัสสาขา"
                  className="h-11 w-full rounded-l-lg border-none px-4 text-sm font-semibold text-gray-900 outline-none"
                />
                <button type="button" className="h-11 w-12 flex items-center justify-center rounded-r-lg bg-orange-500 text-white">
                  <TbFolder size={20} />
                </button>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">จากเลขที่สัญญา</label>
              <div className="relative flex items-center rounded-lg border border-gray-300 bg-white focus-within:border-orange-500">
                <input
                  type="text"
                  value={fromContract}
                  onChange={(e) => setFromContract(e.target.value)}
                  placeholder="ระบุเลขที่สัญญา"
                  className="h-11 w-full rounded-l-lg border-none px-4 text-sm font-semibold text-gray-900 outline-none"
                />
                <button type="button" className="h-11 w-12 flex items-center justify-center rounded-r-lg bg-orange-500 text-white">
                  <TbFolder size={20} />
                </button>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">ถึงเลขที่สัญญา</label>
              <div className="relative flex items-center rounded-lg border border-gray-300 bg-white focus-within:border-orange-500">
                <input
                  type="text"
                  value={toContract}
                  onChange={(e) => setToContract(e.target.value)}
                  placeholder="ระบุเลขที่สัญญา"
                  className="h-11 w-full rounded-l-lg border-none px-4 text-sm font-semibold text-gray-900 outline-none"
                />
                <button type="button" className="h-11 w-12 flex items-center justify-center rounded-r-lg bg-orange-500 text-white">
                  <TbFolder size={20} />
                </button>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">ประจำเดือน</label>
              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-900 outline-none focus:border-orange-500"
              >
                {monthOptions.map((option) => (
                  <option key={option.val} value={option.val}>{option.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">ปี</label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-900 outline-none focus:border-orange-500"
              >
                {yearOptions.map((option) => (
                  <option key={option.val} value={option.val}>{option.label}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setProcessedData([{ id: 1, data: 'Mock Data' }])}
                className="w-full h-11 rounded-lg bg-orange-500 text-white font-bold hover:bg-orange-600 transition-colors"
              >
                แสดงผล
              </button>
            </div>
          </div>
        </div>
      }
      rightPanelContent={
        <div className="space-y-8 mt-2">
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">เครื่องพิมพ์</div>
            <SidebarToggle value={printerType} options={printerOptions} onChange={setPrinterType} />
          </div>
          <div className="text-sm text-gray-500">กระดาษ Set ตาม Default Printer</div>
        </div>
      }
    />
  );
};

export default SumIncomeReport;
