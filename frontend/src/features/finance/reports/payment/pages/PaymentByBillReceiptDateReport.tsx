import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbCash } from 'react-icons/tb';
import DatePicker from '@/components/forms/DatePicker';
import { LookupModal } from '@/components';
import { ReportPageTemplate } from '@/features/sales/sales-report/components/ReportPageTemplate';
import { CompactSidebarToggle } from '../components/CompactSidebarToggle';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { PaymentReportLookupField } from '../components/PaymentReportLookupField';
import {
  DEFAULT_PAYMENT_BILL_CATEGORY_FLAGS,
  MOCK_PAYMENT_BILL_RECEIPT_ROWS,
  PAYMENT_BILL_CATEGORY_COLUMNS,
  PAYMENT_BILL_DATE_CRITERIA_OPTIONS,
  PAYMENT_REPORT_PRINTER_OPTIONS,
} from '../constants';
import type {
  PaymentBillCategory,
  PaymentByBillReceiptDateFilters,
  PaymentByBillReceiptDateRow,
} from '../types';

const EMPTY_FILTERS = (): PaymentByBillReceiptDateFilters => {
  const today = new Date().toISOString().split('T')[0] ?? '';
  return {
    branchCode: '',
    branchName: '',
    dateFrom: today,
    dateTo: today,
    paymentCategories: DEFAULT_PAYMENT_BILL_CATEGORY_FLAGS(),
    dateCriteria: 'receipt_date',
    printer: 'dot_matrix',
  };
};

const PaymentByBillReceiptDateReport = () => {
  const navigate = useNavigate();
  const { items: branches } = useSetupBranch();
  const [filters, setFilters] = useState<PaymentByBillReceiptDateFilters>(EMPTY_FILTERS);
  const [processedData, setProcessedData] = useState<PaymentByBillReceiptDateRow[]>([]);
  const [branchModalOpen, setBranchModalOpen] = useState(false);

  const patchFilters = (patch: Partial<PaymentByBillReceiptDateFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  const toggleCategory = (key: PaymentBillCategory, checked: boolean) => {
    setFilters((prev) => ({
      ...prev,
      paymentCategories: { ...prev.paymentCategories, [key]: checked },
    }));
  };

  const selectedCategories = useMemo(
    () =>
      (Object.entries(filters.paymentCategories) as [PaymentBillCategory, boolean][])
        .filter(([, checked]) => checked)
        .map(([key]) => key),
    [filters.paymentCategories],
  );

  const columns = useMemo(
    () => [
      {
        header: '#',
        width: '60px',
        align: 'center' as const,
        render: (_: PaymentByBillReceiptDateRow, idx: number) => (
          <span className="text-gray-400 font-bold">{idx + 1}</span>
        ),
      },
      { header: 'สาขา', key: 'branch', render: (row: PaymentByBillReceiptDateRow) => row.branch },
      { header: 'เลขที่ใบรับ', key: 'receiptNo', render: (row: PaymentByBillReceiptDateRow) => row.receiptNo },
      { header: 'วันที่ใบรับ', key: 'receiptDate', render: (row: PaymentByBillReceiptDateRow) => row.receiptDate },
      { header: 'วันที่บันทึก', key: 'recordDate', render: (row: PaymentByBillReceiptDateRow) => row.recordDate },
      { header: 'วันที่รับจริง', key: 'paymentDate', render: (row: PaymentByBillReceiptDateRow) => row.paymentDate },
      { header: 'ประเภทการชำระ', key: 'paymentCategoryLabel', render: (row: PaymentByBillReceiptDateRow) => row.paymentCategoryLabel },
      { header: 'ชำระโดย', key: 'paidBy', render: (row: PaymentByBillReceiptDateRow) => row.paidBy },
      {
        header: 'จำนวนเงิน',
        key: 'amount',
        align: 'right' as const,
        render: (row: PaymentByBillReceiptDateRow) =>
          row.amount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      },
    ],
    [],
  );

  const filterRows = () => {
    const dateKeyMap = {
      receipt_date: 'receiptDate',
      record_date: 'recordDate',
      cancel_date: 'cancelDate',
      actual_pay_date: 'paymentDate',
    } as const;
    const dateKey = dateKeyMap[filters.dateCriteria];

    let rows = [...MOCK_PAYMENT_BILL_RECEIPT_ROWS];

    if (filters.branchCode) {
      rows = rows.filter((row) => row.branch.startsWith(filters.branchCode));
    }
    if (filters.dateFrom) {
      rows = rows.filter((row) => {
        const value = row[dateKey];
        return value !== '-' && value >= filters.dateFrom;
      });
    }
    if (filters.dateTo) {
      rows = rows.filter((row) => {
        const value = row[dateKey];
        return value !== '-' && value <= filters.dateTo;
      });
    }
    if (selectedCategories.length > 0) {
      rows = rows.filter((row) => selectedCategories.includes(row.paymentCategory));
    }

    return rows;
  };

  const handleProcess = () => {
    setProcessedData(filterRows());
  };

  const labelCls = 'mb-1 block text-sm font-semibold text-gray-700';

  return (
    <>
      <ReportPageTemplate
        title="รายงานการรับชำระเงินตามวันที่รับเงิน"
        icon={TbCash}
        breadcrumbs={[
          { label: 'ระบบการเงิน', onClick: () => navigate('/finance') },
          { label: 'พิมพ์รายงาน', onClick: () => navigate('/finance/reports/payment/by-bill-receipt-date') },
          { label: 'รายงานการรับชำระเงินตามวันที่รับเงิน', active: true },
        ]}
        tableTitle="รายงานการรับชำระเงินตามวันที่รับเงิน"
        processedData={processedData}
        columns={columns}
        onProcess={handleProcess}
        hideDefaultFilters
        customFilters={
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
              <PaymentReportLookupField
                label="รับชำระที่สาขา"
                code={filters.branchCode}
                name={filters.branchName}
                onCodeChange={(value) => patchFilters({ branchCode: value, branchName: '' })}
                onLookup={() => setBranchModalOpen(true)}
              />
              <div>
                <label className={labelCls}>รับชำระจากวันที่</label>
                <DatePicker
                  value={filters.dateFrom}
                  onChange={(value) => patchFilters({ dateFrom: value })}
                />
              </div>
              <div>
                <label className={labelCls}>ถึงวันที่</label>
                <DatePicker
                  value={filters.dateTo}
                  onChange={(value) => patchFilters({ dateTo: value })}
                />
              </div>
            </div>

            <div className="space-y-2 rounded-lg border border-gray-200 p-3">
              <div className="text-xs font-bold text-gray-700">ประเภทการชำระ</div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {PAYMENT_BILL_CATEGORY_COLUMNS.map((column, columnIndex) => (
                  <div key={columnIndex} className="space-y-2">
                    {column.map(({ key, label }) => (
                      <label
                        key={key}
                        className="flex items-center gap-2 rounded-md border border-gray-100 bg-gray-50 px-3 py-2 text-sm text-gray-700"
                      >
                        <input
                          type="checkbox"
                          checked={filters.paymentCategories[key]}
                          onChange={(e) => toggleCategory(key, e.target.checked)}
                          className="h-4 w-4 rounded border-gray-300 text-primary-500"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 rounded-lg border border-gray-200 p-3">
              <div className="text-xs font-bold text-gray-700">เงื่อนไขวันที่</div>
              <CompactSidebarToggle
                value={filters.dateCriteria}
                options={PAYMENT_BILL_DATE_CRITERIA_OPTIONS}
                onChange={(value) => patchFilters({ dateCriteria: value })}
              />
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
        open={branchModalOpen}
        title="เลือกสาขา"
        columns={[
          { key: 'branch_code', label: 'รหัส' },
          { key: 'branch_name', label: 'ชื่อสาขา' },
        ]}
        data={branches}
        onClose={() => setBranchModalOpen(false)}
        onSelect={(row) => {
          patchFilters({
            branchCode: String(row.branch_code ?? ''),
            branchName: String(row.branch_name ?? ''),
          });
          setBranchModalOpen(false);
        }}
      />
    </>
  );
};

export default PaymentByBillReceiptDateReport;
