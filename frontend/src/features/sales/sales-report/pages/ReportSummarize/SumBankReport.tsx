import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbBookmarkPlus, TbSortAscending, TbFolder } from 'react-icons/tb';
import { ReportPageTemplate } from '../../components/ReportPageTemplate';
import { SidebarToggle } from '../../../components/ReportUI';
import { useAuth } from '@/features/auth/hooks/useAuth';

type PrinterType = 'dot_matrix' | 'laser';
type ReportType = 'summary' | 'contract';

type SummaryRow = {
  id: number;
  branch: string;
  salePrice: number;
  downPayment: number;
  outstandingBalance: number;
  paymentAmount: number;
  registeredDebt: number;
  overdueAmount: number;
  shortContractCount: number;
  shortContractAmount: number;
  mediumContractCount: number;
  mediumContractAmount: number;
  longContractCount: number;
  longContractAmount: number;
  totalCount: number;
  totalAmount: number;
};

type ContractRow = {
  id: number;
  contractNo: string;
  branch: string;
  customerName: string;
  salePrice: number;
  downPayment: number;
  balance: number;
  dueDate: string;
};

type Row = SummaryRow | ContractRow;

const SumBankReport = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const [processedData, setProcessedData] = useState<any[]>([]);
  const [branchCode, setBranchCode] = useState<string>('02');
  const [asOfDate, setAsOfDate] = useState<string>('2026-03-04');
  const [printerType, setPrinterType] = useState<PrinterType>('dot_matrix');
  const [reportType, setReportType] = useState<ReportType>('summary');

  const userId = auth?.account?.acc_user || auth?.account?.acc_fname || 'USER';

  const printerOptions: { val: PrinterType; label: string }[] = [
    { val: 'dot_matrix', label: 'Dot Matrix' },
    { val: 'laser', label: 'Laser Print' },
  ];

  const reportOptions: { val: ReportType; label: string }[] = [
    { val: 'summary', label: 'สรุป' },
    { val: 'contract', label: 'รายสัญญา' },
  ];

  const rows = useMemo<Row[]>(() => {
    if (reportType === 'summary') {
      return [
        {
          id: 1,
          branch: 'แผนกลูกหนี้สินเชื่อ',
          salePrice: 276000,
          downPayment: 33000,
          outstandingBalance: 292000,
          paymentAmount: 325000,
          registeredDebt: 235600,
          overdueAmount: 235600,
          shortContractCount: 0,
          shortContractAmount: 0,
          mediumContractCount: 0,
          mediumContractAmount: 0,
          longContractCount: 6,
          longContractAmount: 235600,
          totalCount: 6,
          totalAmount: 235600,
        },
      ];
    }

    return [
      {
        id: 1,
        contractNo: '12345',
        branch: 'แผนกลูกหนี้สินเชื่อ',
        customerName: 'นายสมชาย ใจกล้า',
        salePrice: 276000,
        downPayment: 33000,
        balance: 292000,
        dueDate: '04/03/2026',
      },
    ];
  }, [reportType]);

  const totalSummary = useMemo(() => {
    if (reportType !== 'summary') return null;
    return (rows as SummaryRow[]).reduce(
      (acc, row) => ({
        salePrice: acc.salePrice + row.salePrice,
        downPayment: acc.downPayment + row.downPayment,
        outstandingBalance: acc.outstandingBalance + row.outstandingBalance,
        paymentAmount: acc.paymentAmount + row.paymentAmount,
        registeredDebt: acc.registeredDebt + row.registeredDebt,
        overdueAmount: acc.overdueAmount + row.overdueAmount,
        shortContractAmount: acc.shortContractAmount + row.shortContractAmount,
        mediumContractAmount: acc.mediumContractAmount + row.mediumContractAmount,
        longContractAmount: acc.longContractAmount + row.longContractAmount,
        totalAmount: acc.totalAmount + row.totalAmount,
      }),
      {
        salePrice: 0,
        downPayment: 0,
        outstandingBalance: 0,
        paymentAmount: 0,
        registeredDebt: 0,
        overdueAmount: 0,
        shortContractAmount: 0,
        mediumContractAmount: 0,
        longContractAmount: 0,
        totalAmount: 0,
      }
    );
  }, [reportType, rows]);

  const printNotice = reportType === 'summary' ? 'สรุปยอดสัญญานำส่งธนาคาร' : 'รายละเอียดสัญญานำส่งธนาคาร';

  return (
    <ReportPageTemplate
      title="รายงานสรุปสัญญานำส่งธนาคาร"
      icon={TbBookmarkPlus}
      breadcrumbs={[
        { label: 'ระบบการขาย', onClick: () => navigate('/sales') },
        { label: 'รายงาน', onClick: () => navigate('/sales/report') },
        { label: 'รายงานสรุปสัญญานำส่งธนาคาร', active: true },
      ]}
      tableTitle={printNotice}
      processedData={processedData}
      columns={[]}
      onProcess={() => {
        setProcessedData(rows);
      }}
      hideDefaultFilters={true}
      customFilters={
        <div className="pb-6">
          <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">รหัสสาขา</label>
              <div className="relative flex items-center rounded-lg border border-gray-300 bg-white focus-within:border-primary-500">
                <input
                  type="text"
                  value={branchCode}
                  onChange={(e) => setBranchCode(e.target.value)}
                  placeholder="ระบุรหัสสาขา"
                  className="h-11 w-full rounded-lg border-none px-4 pl-4 text-sm font-normal text-gray-900 outline-none"
                />
                <button
                  type="button"
                  className="h-11 w-12 flex items-center justify-center rounded-r-lg bg-primary-500 text-primary-text"
                >
                  <TbFolder size={20} />
                </button>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">ลูกค้า ณ วันที่</label>
              <input
                type="date"
                value={asOfDate}
                onChange={(e) => setAsOfDate(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 px-4 text-sm font-normal text-gray-900 outline-none focus:border-primary-500"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => setProcessedData(rows)}
                className="w-full h-11 rounded-lg bg-primary-500 text-primary-text font-bold hover:bg-primary-600 transition-colors"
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
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
              <TbSortAscending size={16} className="text-gray-400" /> เงื่อนไข
            </div>
            <SidebarToggle value={reportType} options={reportOptions} onChange={setReportType} />
          </div>
        </div>
      }
      resultContent={
        <>
          {processedData.length > 0 && (
            <div className="print-section">
              <div className="flex flex-col items-center text-center space-y-1 border-b border-gray-200 pb-4">
                <p className="text-sm font-bold">บริษัท อี๊ดรุ่งเรืองสกลนคร จำกัด</p>
                <p className="text-base font-bold">รายงานสรุปสัญญานำส่งธนาคาร (Banking Report)</p>
                <p className="text-sm text-gray-600">ณ วันที่ {asOfDate ? new Date(asOfDate).toLocaleDateString('th-TH') : '-'}</p>
                <p className="text-xs text-gray-500">พิมพ์ ณ วันที่ {new Date().toLocaleString('th-TH')} , USER ID {userId}</p>
              </div>

              <div className="mt-6 overflow-x-auto">
                <table className="min-w-full border-collapse text-[12px]">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700">
                      <th className="border px-2 py-2 text-center">ลำดับ</th>
                      <th className="border px-2 py-2 text-left">สาขา</th>
                      <th className="border px-2 py-2 text-right">ราคาขายสด</th>
                      <th className="border px-2 py-2 text-right">ราคาเงินดาวน์</th>
                      <th className="border px-2 py-2 text-right">ยอดค้างชำระ</th>
                      <th className="border px-2 py-2 text-right">มูลค่ายอดที่ลูกค้าต้องผ่อน</th>
                      <th className="border px-2 py-2 text-right">มูลค่าลูกหนี้ ณ ปัจจุบัน</th>
                      <th className="border px-2 py-2 text-right">ค้างชำระ ณ ปัจจุบัน</th>
                      <th className="border px-2 py-2 text-center">สัญญาสั้น</th>
                      <th className="border px-2 py-2 text-center">สัญญากลาง</th>
                      <th className="border px-2 py-2 text-center">สัญญายาว</th>
                      <th className="border px-2 py-2 text-right">รวมจำนวนเงิน</th>
                    </tr>
                  </thead>
                  <tbody>
                    {processedData.map((row: any, idx: number) => (
                      <tr key={row.id} className="odd:bg-white even:bg-gray-50">
                        <td className="border px-2 py-2 text-center">{idx + 1}</td>
                        <td className="border px-2 py-2">{row.branch}</td>
                        <td className="border px-2 py-2 text-right">{row.salePrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="border px-2 py-2 text-right">{row.downPayment.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="border px-2 py-2 text-right">{row.outstandingBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="border px-2 py-2 text-right">{row.paymentAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="border px-2 py-2 text-right">{row.registeredDebt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="border px-2 py-2 text-right">{row.overdueAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="border px-2 py-2 text-center">{row.shortContractCount}</td>
                        <td className="border px-2 py-2 text-center">{row.mediumContractCount}</td>
                        <td className="border px-2 py-2 text-center">{row.longContractCount}</td>
                        <td className="border px-2 py-2 text-right">{row.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      </tr>
                    ))}
                  </tbody>
                  {totalSummary && (
                    <tfoot>
                      <tr className="bg-gray-100 font-bold">
                        <td className="border px-2 py-2 text-center" colSpan={2}>รวมทั้งสิ้น</td>
                        <td className="border px-2 py-2 text-right">{totalSummary.salePrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="border px-2 py-2 text-right">{totalSummary.downPayment.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="border px-2 py-2 text-right">{totalSummary.outstandingBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="border px-2 py-2 text-right">{totalSummary.paymentAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="border px-2 py-2 text-right">{totalSummary.registeredDebt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="border px-2 py-2 text-right">{totalSummary.overdueAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="border px-2 py-2 text-center">{totalSummary.shortContractAmount ? totalSummary.shortContractAmount : 0}</td>
                        <td className="border px-2 py-2 text-center">{totalSummary.mediumContractAmount ? totalSummary.mediumContractAmount : 0}</td>
                        <td className="border px-2 py-2 text-center">{totalSummary.longContractAmount ? totalSummary.longContractAmount : 0}</td>
                        <td className="border px-2 py-2 text-right">{totalSummary.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          )}
        </>
      }
    />
  );
};

export default SumBankReport;
