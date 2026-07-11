import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbCash, TbFolder, TbSortAscending } from 'react-icons/tb';
import { LookupModal } from '@/components';
import { ReportPageTemplate } from '@/features/sales/sales-report/components/ReportPageTemplate';
import { CompactSidebarToggle } from '../components/CompactSidebarToggle';
import {
  MOCK_CUSTOMER_LOOKUP,
  MOCK_PAYMENT_CUSTOMER_ROWS,
  PAYMENT_CUSTOMER_SORT_COLUMNS,
  PAYMENT_REPORT_PRINTER_OPTIONS,
} from '../constants';
import type { PaymentByCustomerFilters, PaymentByCustomerRow } from '../types';

const EMPTY_FILTERS = (): PaymentByCustomerFilters => ({
  customerCode: '',
  customerName: '',
  sortBy: 'receipt_no',
  printer: 'dot_matrix',
});

const PaymentByCustomerReport = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<PaymentByCustomerFilters>(EMPTY_FILTERS);
  const [processedData, setProcessedData] = useState<PaymentByCustomerRow[]>([]);
  const [customerModalOpen, setCustomerModalOpen] = useState(false);

  const patchFilters = (patch: Partial<PaymentByCustomerFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  const columns = useMemo(
    () => [
      {
        header: '#',
        width: '60px',
        align: 'center' as const,
        render: (_: PaymentByCustomerRow, idx: number) => (
          <span className="text-gray-400 font-bold">{idx + 1}</span>
        ),
      },
      { header: 'รหัสลูกค้า', key: 'customerCode', render: (row: PaymentByCustomerRow) => row.customerCode },
      { header: 'ชื่อ-นามสกุล', key: 'customerName', render: (row: PaymentByCustomerRow) => row.customerName },
      { header: 'เลขที่สัญญา', key: 'contractNo', render: (row: PaymentByCustomerRow) => row.contractNo },
      { header: 'เลขที่ใบรับ', key: 'receiptNo', render: (row: PaymentByCustomerRow) => row.receiptNo },
      { header: 'วันที่รับชำระ', key: 'paymentDate', render: (row: PaymentByCustomerRow) => row.paymentDate },
      { header: 'วันที่เช็ค', key: 'chequeDate', render: (row: PaymentByCustomerRow) => row.chequeDate },
      { header: 'ชำระโดย', key: 'paidBy', render: (row: PaymentByCustomerRow) => row.paidBy },
      { header: 'ชำระค่า', key: 'paidFor', render: (row: PaymentByCustomerRow) => row.paidFor },
      {
        header: 'จำนวนเงิน',
        key: 'amount',
        align: 'right' as const,
        render: (row: PaymentByCustomerRow) =>
          row.amount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      },
    ],
    [],
  );

  const filterRows = () => {
    if (!filters.customerCode) return [];
    return MOCK_PAYMENT_CUSTOMER_ROWS.filter((row) => row.customerCode === filters.customerCode);
  };

  const handleProcess = () => {
    setProcessedData(filterRows());
  };

  const labelCls = 'mb-1 block text-sm font-semibold text-gray-700';

  return (
    <>
      <ReportPageTemplate
        title="รายงานการรับชำระตามรหัสลูกค้า"
        icon={TbCash}
        breadcrumbs={[
          { label: 'ระบบการเงิน', onClick: () => navigate('/finance') },
          { label: 'พิมพ์รายงาน', onClick: () => navigate('/finance/reports/payment/by-customer') },
          { label: 'รับชำระตามรหัสลูกค้า', active: true },
        ]}
        tableTitle="รายงานการรับชำระตามรหัสลูกค้า"
        processedData={processedData}
        columns={columns}
        onProcess={handleProcess}
        hideDefaultFilters
        customFilters={
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <div>
                <label className={labelCls}>รหัสลูกค้า</label>
                <div className="relative flex items-center overflow-hidden rounded-lg border border-gray-300 bg-white focus-within:border-primary-500">
                  <input
                    type="text"
                    value={filters.customerCode}
                    onChange={(e) =>
                      patchFilters({ customerCode: e.target.value, customerName: '' })
                    }
                    placeholder="ระบุรหัสลูกค้า"
                    className="h-11 w-full border-none px-3 text-sm font-normal text-gray-900 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomerModalOpen(true)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center bg-primary-500 text-primary-text transition-colors hover:bg-primary-600"
                  >
                    <TbFolder size={18} />
                  </button>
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
                <div className="text-xs font-bold text-gray-700">เครื่องพิมพ์</div>
                <CompactSidebarToggle
                  value={filters.printer}
                  options={PAYMENT_REPORT_PRINTER_OPTIONS}
                  onChange={(value) => patchFilters({ printer: value })}
                />
              </div>
              <div className="space-y-2 rounded-lg border border-gray-200 p-3">
                <div className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <TbSortAscending size={14} className="text-gray-400" />
                  การเรียงลำดับของข้อมูล
                </div>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                  {PAYMENT_CUSTOMER_SORT_COLUMNS.map((columnOptions, index) => (
                    <CompactSidebarToggle
                      key={index}
                      value={filters.sortBy}
                      options={columnOptions}
                      onChange={(value) => patchFilters({ sortBy: value })}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        }
        rightPanelContent={
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600">
            เลือกรหัสลูกค้าแล้วกด <span className="font-semibold">ประมวลผลหน้าจอ</span> เพื่อแสดงรายการรับชำระ
          </div>
        }
      />

      <LookupModal
        open={customerModalOpen}
        title="ค้นหารหัสลูกค้า"
        columns={[
          { key: 'customer_code', label: 'รหัสลูกค้า', width: '120px' },
          { key: 'customer_name', label: 'ชื่อ-นามสกุล' },
        ]}
        data={MOCK_CUSTOMER_LOOKUP}
        onClose={() => setCustomerModalOpen(false)}
        onSelect={(row) => {
          patchFilters({
            customerCode: String(row.customer_code ?? ''),
            customerName: String(row.customer_name ?? ''),
          });
          setCustomerModalOpen(false);
        }}
      />
    </>
  );
};

export default PaymentByCustomerReport;
