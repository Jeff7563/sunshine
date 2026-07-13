import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbReceiptOff, TbSortAscending } from 'react-icons/tb';
import DatePicker from '@/components/forms/DatePicker';
import { LookupModal } from '@/components';
import { ReportPageTemplate } from '@/features/sales/sales-report/components/ReportPageTemplate';
import { CompactSidebarToggle } from '@/features/finance/reports/payment/components/CompactSidebarToggle';
import { PaymentReportLookupField } from '@/features/finance/reports/payment/components/PaymentReportLookupField';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import {
  CANCEL_CHEQUE_STATUS_OPTIONS,
  CANCEL_TEMP_PRINTER_OPTIONS,
  CANCEL_TEMP_SORT_OPTIONS,
  MOCK_CANCEL_CHEQUE_RECEIPT_ROWS,
} from '../constants';
import type { CancelChequeReceiptFilters, CancelChequeReceiptRow } from '../types';

const EMPTY_FILTERS = (): CancelChequeReceiptFilters => {
  const today = new Date().toISOString().split('T')[0] ?? '';
  return {
    branchCode: '',
    branchName: '',
    userId: '',
    dateFrom: today,
    dateTo: today,
    sortBy: 'branch_code',
    printer: 'dot_matrix',
    receiptStatus: 'not_cancelled',
  };
};

const CancelChequeReceiptReport = () => {
  const navigate = useNavigate();
  const { items: branches } = useSetupBranch();
  const [filters, setFilters] = useState<CancelChequeReceiptFilters>(EMPTY_FILTERS);
  const [processedData, setProcessedData] = useState<CancelChequeReceiptRow[]>([]);
  const [branchModalOpen, setBranchModalOpen] = useState(false);

  const patchFilters = (patch: Partial<CancelChequeReceiptFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  const columns = useMemo(
    () => [
      {
        header: '#',
        width: '60px',
        align: 'center' as const,
        render: (_: CancelChequeReceiptRow, idx: number) => (
          <span className="text-gray-400 font-bold">{idx + 1}</span>
        ),
      },
      {
        header: 'รหัสสาขา',
        key: 'branchCode',
        render: (row: CancelChequeReceiptRow) => `${row.branchCode} ${row.branchName}`,
      },
      {
        header: 'เลขที่ใบเสร็จ',
        key: 'receiptNo',
        render: (row: CancelChequeReceiptRow) => row.receiptNo,
      },
      {
        header: 'วันที่ใบเสร็จ',
        key: 'receiptDate',
        render: (row: CancelChequeReceiptRow) => row.receiptDate,
      },
      {
        header: 'วันที่บันทึก',
        key: 'recordDate',
        render: (row: CancelChequeReceiptRow) => row.recordDate,
      },
      {
        header: 'วันที่รับชำระ',
        key: 'paymentDate',
        render: (row: CancelChequeReceiptRow) => row.paymentDate,
      },
      {
        header: 'เลขที่เช็ค',
        key: 'chequeNo',
        render: (row: CancelChequeReceiptRow) => row.chequeNo,
      },
      {
        header: 'สถานะ',
        key: 'receiptStatusLabel',
        render: (row: CancelChequeReceiptRow) => row.receiptStatusLabel,
      },
      {
        header: 'Userid',
        key: 'userId',
        render: (row: CancelChequeReceiptRow) => row.userId,
      },
      {
        header: 'จำนวนเงิน',
        key: 'amount',
        align: 'right' as const,
        render: (row: CancelChequeReceiptRow) =>
          row.amount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      },
    ],
    [],
  );

  const filterRows = () => {
    let rows = [...MOCK_CANCEL_CHEQUE_RECEIPT_ROWS];

    if (filters.branchCode) {
      rows = rows.filter((row) => row.branchCode === filters.branchCode);
    }
    if (filters.userId) {
      rows = rows.filter((row) => row.userId.toLowerCase().includes(filters.userId.toLowerCase()));
    }
    if (filters.dateFrom) {
      rows = rows.filter((row) => row.receiptDate >= filters.dateFrom);
    }
    if (filters.dateTo) {
      rows = rows.filter((row) => row.receiptDate <= filters.dateTo);
    }

    rows = rows.filter((row) => row.receiptStatus === filters.receiptStatus);

    rows.sort((a, b) => {
      switch (filters.sortBy) {
        case 'cheque_no':
          return a.chequeNo.localeCompare(b.chequeNo);
        case 'record_date':
          return a.recordDate.localeCompare(b.recordDate);
        case 'payment_date':
          return a.paymentDate.localeCompare(b.paymentDate);
        case 'branch_code':
        default:
          return a.branchCode.localeCompare(b.branchCode) || a.receiptNo.localeCompare(b.receiptNo);
      }
    });

    return rows;
  };

  const handleProcess = () => {
    setProcessedData(filterRows());
  };

  const labelCls = 'mb-1 block text-sm font-semibold text-gray-700';

  return (
    <>
      <ReportPageTemplate
        title="รายงานการยกเลิกใบเสร็จ"
        icon={TbReceiptOff}
        breadcrumbs={[
          { label: 'ระบบการเงิน', onClick: () => navigate('/finance') },
          { label: 'พิมพ์รายงาน', onClick: () => navigate('/finance/reports/cancel-receipt/cheque') },
          { label: 'ยกเลิกใบเสร็จ(เช็ค)', active: true },
        ]}
        tableTitle="รายงานการยกเลิกใบเสร็จ"
        processedData={processedData}
        columns={columns}
        onProcess={handleProcess}
        hideDefaultFilters
        customFilters={
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <PaymentReportLookupField
                label="รหัสสาขารับชำระ"
                code={filters.branchCode}
                name={filters.branchName}
                onCodeChange={(value) => patchFilters({ branchCode: value, branchName: '' })}
                onLookup={() => setBranchModalOpen(true)}
              />
              <div>
                <label className={labelCls}>Userid</label>
                <input
                  type="text"
                  value={filters.userId}
                  onChange={(e) => patchFilters({ userId: e.target.value })}
                  placeholder="ระบุ Userid"
                  className="h-11 w-full rounded-lg border border-gray-300 px-3 text-sm font-normal text-gray-900 outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className={labelCls}>จากวันที่ใบเสร็จ</label>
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

            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              <div className="space-y-2 rounded-lg border border-gray-200 p-3">
                <div className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <TbSortAscending size={14} className="text-gray-400" />
                  การเรียงข้อมูล
                </div>
                <div className="grid grid-cols-1 gap-1 md:grid-cols-2">
                  <CompactSidebarToggle
                    value={filters.sortBy}
                    options={CANCEL_TEMP_SORT_OPTIONS}
                    onChange={(value) => patchFilters({ sortBy: value })}
                  />
                </div>
              </div>
              <div className="space-y-2 rounded-lg border border-gray-200 p-3">
                <div className="text-xs font-bold text-gray-700">สถานะใบรับ</div>
                <CompactSidebarToggle
                  value={filters.receiptStatus}
                  options={CANCEL_CHEQUE_STATUS_OPTIONS}
                  onChange={(value) => patchFilters({ receiptStatus: value })}
                />
              </div>
            </div>
          </div>
        }
        rightPanelContent={
          <div className="space-y-3 mt-2">
            <div className="text-sm font-bold text-gray-700 ml-1">เครื่องพิมพ์</div>
            <CompactSidebarToggle
              value={filters.printer}
              options={CANCEL_TEMP_PRINTER_OPTIONS}
              onChange={(value) => patchFilters({ printer: value })}
            />
          </div>
        }
      />

      <LookupModal
        open={branchModalOpen}
        title="เลือกสาขารับชำระ"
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

export default CancelChequeReceiptReport;
