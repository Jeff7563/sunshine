import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbCash, TbFolder, TbSortAscending } from 'react-icons/tb';
import { LookupModal } from '@/components';
import { ReportPageTemplate } from '@/features/sales/sales-report/components/ReportPageTemplate';
import { CompactSidebarToggle } from '../components/CompactSidebarToggle';
import {
  MOCK_CONTRACT_LOOKUP,
  MOCK_PAYMENT_CONTRACT_ROWS,
  PAYMENT_CONTRACT_SALES_TYPE_COLUMNS,
  PAYMENT_CONTRACT_SORT_OPTIONS,
  PAYMENT_REPORT_PRINTER_OPTIONS,
} from '../constants';
import type { PaymentByContractNoFilters, PaymentByContractNoRow } from '../types';

const EMPTY_FILTERS = (): PaymentByContractNoFilters => ({
  contractNo: '',
  contractBranch: '',
  customerName: '',
  sortBy: 'receipt_no',
  salesType: 'hire_purchase',
  printer: 'dot_matrix',
});

const PaymentByContractNoReport = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<PaymentByContractNoFilters>(EMPTY_FILTERS);
  const [processedData, setProcessedData] = useState<PaymentByContractNoRow[]>([]);
  const [contractModalOpen, setContractModalOpen] = useState(false);

  const patchFilters = (patch: Partial<PaymentByContractNoFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  const columns = useMemo(
    () => [
      {
        header: '#',
        width: '60px',
        align: 'center' as const,
        render: (_: PaymentByContractNoRow, idx: number) => (
          <span className="text-gray-400 font-bold">{idx + 1}</span>
        ),
      },
      { header: 'เลขที่สัญญา', key: 'contractNo', render: (row: PaymentByContractNoRow) => row.contractNo },
      { header: 'เลขที่ใบรับ', key: 'receiptNo', render: (row: PaymentByContractNoRow) => row.receiptNo },
      { header: 'วันที่รับชำระ', key: 'paymentDate', render: (row: PaymentByContractNoRow) => row.paymentDate },
      { header: 'เลขที่เช็ค', key: 'chequeNo', render: (row: PaymentByContractNoRow) => row.chequeNo },
      { header: 'วันที่เช็ค', key: 'chequeDate', render: (row: PaymentByContractNoRow) => row.chequeDate },
      { header: 'ชำระโดย', key: 'paidBy', render: (row: PaymentByContractNoRow) => row.paidBy },
      { header: 'ชำระค่า', key: 'paidFor', render: (row: PaymentByContractNoRow) => row.paidFor },
      {
        header: 'จำนวนเงิน',
        key: 'amount',
        align: 'right' as const,
        render: (row: PaymentByContractNoRow) =>
          row.amount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      },
      { header: 'ประเภทการขาย', key: 'salesType', render: (row: PaymentByContractNoRow) => row.salesType },
    ],
    [],
  );

  const filterRows = () => {
    if (!filters.contractNo) return [];
    return MOCK_PAYMENT_CONTRACT_ROWS.filter((row) => row.contractNo === filters.contractNo);
  };

  const handleProcess = () => {
    setProcessedData(filterRows());
  };

  const labelCls = 'mb-1 block text-sm font-semibold text-gray-700';

  return (
    <>
      <ReportPageTemplate
        title="รายงานการรับชำระตามเลขที่สัญญา"
        icon={TbCash}
        breadcrumbs={[
          { label: 'ระบบการเงิน', onClick: () => navigate('/finance') },
          { label: 'พิมพ์รายงาน', onClick: () => navigate('/finance/reports/payment/by-contract-no') },
          { label: 'การรับชำระตามเลขที่สัญญา', active: true },
        ]}
        tableTitle="รายงานการรับชำระตามเลขที่สัญญา"
        processedData={processedData}
        columns={columns}
        onProcess={handleProcess}
        hideDefaultFilters
        customFilters={
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <div>
                <label className={labelCls}>เลขที่สัญญา</label>
                <div className="relative flex items-center overflow-hidden rounded-lg border border-gray-300 bg-white focus-within:border-primary-500">
                  <input
                    type="text"
                    value={filters.contractNo}
                    onChange={(e) =>
                      patchFilters({ contractNo: e.target.value, contractBranch: '', customerName: '' })
                    }
                    placeholder="ระบุเลขที่สัญญา"
                    className="h-11 w-full border-none px-3 text-sm font-normal text-gray-900 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setContractModalOpen(true)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center bg-primary-500 text-primary-text transition-colors hover:bg-primary-600"
                  >
                    <TbFolder size={18} />
                  </button>
                </div>
              </div>
              <div>
                <label className={labelCls}>ทำสัญญาที่สาขา</label>
                <div className="flex h-11 items-center truncate rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700">
                  {filters.contractBranch || '—'}
                </div>
              </div>
            </div>

            <div>
              <label className={labelCls}>ชื่อ-นามสกุล</label>
              <div className="flex h-11 items-center truncate rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700">
                {filters.customerName || '—'}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              <div className="space-y-2 rounded-lg border border-gray-200 p-3">
                <div className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <TbSortAscending size={14} className="text-gray-400" />
                  เรียงข้อมูล
                </div>
                <CompactSidebarToggle
                  value={filters.sortBy}
                  options={PAYMENT_CONTRACT_SORT_OPTIONS}
                  onChange={(value) => patchFilters({ sortBy: value })}
                />
              </div>
              <div className="space-y-2 rounded-lg border border-gray-200 p-3">
                <div className="text-xs font-bold text-gray-700">ประเภทการขาย</div>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  {PAYMENT_CONTRACT_SALES_TYPE_COLUMNS.map((columnOptions, index) => (
                    <CompactSidebarToggle
                      key={index}
                      value={filters.salesType}
                      options={columnOptions}
                      onChange={(value) => patchFilters({ salesType: value })}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        }
        rightPanelContent={
          <div className="space-y-3 mt-2">
            <div className="text-sm font-bold text-gray-700 ml-1">เครื่องพิมพ์</div>
            <CompactSidebarToggle
              value={filters.printer}
              options={PAYMENT_REPORT_PRINTER_OPTIONS}
              onChange={(value) => patchFilters({ printer: value })}
            />
          </div>
        }
      />

      <LookupModal
        open={contractModalOpen}
        title="ค้นหาเลขที่สัญญา"
        columns={[
          { key: 'contract_no', label: 'เลขที่สัญญา', width: '140px' },
          { key: 'branch', label: 'สาขา' },
          { key: 'customer_name', label: 'ชื่อ-นามสกุล' },
        ]}
        data={MOCK_CONTRACT_LOOKUP}
        onClose={() => setContractModalOpen(false)}
        onSelect={(row) => {
          patchFilters({
            contractNo: String(row.contract_no ?? ''),
            contractBranch: String(row.branch ?? ''),
            customerName: String(row.customer_name ?? ''),
            salesType: (row.sales_type as PaymentByContractNoFilters['salesType']) ?? 'hire_purchase',
          });
          setContractModalOpen(false);
        }}
      />
    </>
  );
};

export default PaymentByContractNoReport;
