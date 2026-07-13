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
  CANCEL_TEMP_DATE_CRITERIA_OPTIONS,
  CANCEL_TEMP_PRINTER_OPTIONS,
  CANCEL_TEMP_SORT_OPTIONS,
  CANCEL_TEMP_SYSTEM_SUMMARY_OPTIONS,
  MOCK_CANCEL_TEMP_RECEIPT_ROWS,
  MOCK_PAID_FOR_LOOKUP,
} from '../constants';
import type { CancelTempReceiptFilters, CancelTempReceiptRow } from '../types';

type LookupKey = 'branch' | 'paidFor';

const EMPTY_FILTERS = (): CancelTempReceiptFilters => {
  const today = new Date().toISOString().split('T')[0] ?? '';
  return {
    branchCode: '',
    branchName: '',
    userId: '',
    dateFrom: today,
    dateTo: today,
    paidForCode: '',
    paidForName: '',
    sortBy: 'branch_code',
    printer: 'dot_matrix',
    dateCriteria: 'cancel_date',
    systemSummary: 'all',
  };
};

const CancelTempReceiptReport = () => {
  const navigate = useNavigate();
  const { items: branches } = useSetupBranch();
  const [filters, setFilters] = useState<CancelTempReceiptFilters>(EMPTY_FILTERS);
  const [processedData, setProcessedData] = useState<CancelTempReceiptRow[]>([]);
  const [modals, setModals] = useState<Record<LookupKey, boolean>>({
    branch: false,
    paidFor: false,
  });

  const setModal = (key: LookupKey, open: boolean) =>
    setModals((prev) => ({ ...prev, [key]: open }));

  const patchFilters = (patch: Partial<CancelTempReceiptFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  const columns = useMemo(
    () => [
      {
        header: '#',
        width: '60px',
        align: 'center' as const,
        render: (_: CancelTempReceiptRow, idx: number) => (
          <span className="text-gray-400 font-bold">{idx + 1}</span>
        ),
      },
      {
        header: 'รหัสสาขา',
        key: 'branchCode',
        render: (row: CancelTempReceiptRow) => `${row.branchCode} ${row.branchName}`,
      },
      {
        header: 'ใบรับชั่วคราว',
        key: 'tempReceiptNo',
        render: (row: CancelTempReceiptRow) => row.tempReceiptNo,
      },
      {
        header: 'วันยกเลิก',
        key: 'cancelDate',
        render: (row: CancelTempReceiptRow) => row.cancelDate,
      },
      {
        header: 'วันที่ใบรับชั่วคราว',
        key: 'tempReceiptDate',
        render: (row: CancelTempReceiptRow) => row.tempReceiptDate,
      },
      {
        header: 'วันที่บันทึก',
        key: 'recordDate',
        render: (row: CancelTempReceiptRow) => row.recordDate,
      },
      {
        header: 'วันที่รับชำระ',
        key: 'paymentDate',
        render: (row: CancelTempReceiptRow) => row.paymentDate,
      },
      {
        header: 'เลขที่เช็ค',
        key: 'chequeNo',
        render: (row: CancelTempReceiptRow) => row.chequeNo,
      },
      {
        header: 'ชำระค่า',
        key: 'paidFor',
        render: (row: CancelTempReceiptRow) => row.paidFor,
      },
      {
        header: 'Userid',
        key: 'userId',
        render: (row: CancelTempReceiptRow) => row.userId,
      },
      {
        header: 'จำนวนเงิน',
        key: 'amount',
        align: 'right' as const,
        render: (row: CancelTempReceiptRow) =>
          row.amount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      },
    ],
    [],
  );

  const filterRows = () => {
    const dateKey = filters.dateCriteria === 'cancel_date' ? 'cancelDate' : 'tempReceiptDate';
    let rows = [...MOCK_CANCEL_TEMP_RECEIPT_ROWS];

    if (filters.branchCode) {
      rows = rows.filter((row) => row.branchCode === filters.branchCode);
    }
    if (filters.userId) {
      rows = rows.filter((row) => row.userId.toLowerCase().includes(filters.userId.toLowerCase()));
    }
    if (filters.paidForCode) {
      const paidForName = filters.paidForName || filters.paidForCode;
      rows = rows.filter((row) => row.paidFor.includes(paidForName) || row.paidFor.includes(filters.paidForCode));
    }
    if (filters.dateFrom) {
      rows = rows.filter((row) => row[dateKey] >= filters.dateFrom);
    }
    if (filters.dateTo) {
      rows = rows.filter((row) => row[dateKey] <= filters.dateTo);
    }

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
          return a.branchCode.localeCompare(b.branchCode) || a.tempReceiptNo.localeCompare(b.tempReceiptNo);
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
        title="รายงานยกเลิกการรับชำระ"
        icon={TbReceiptOff}
        breadcrumbs={[
          { label: 'ระบบการเงิน', onClick: () => navigate('/finance') },
          { label: 'พิมพ์รายงาน', onClick: () => navigate('/finance/reports/cancel-receipt/temporary') },
          { label: 'ยกเลิกใบรับชั่วคราว', active: true },
        ]}
        tableTitle="รายงานยกเลิกการรับชำระ"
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
                onLookup={() => setModal('branch', true)}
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
                <label className={labelCls}>จากวันที่</label>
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
              <PaymentReportLookupField
                label="รหัสชำระค่า"
                code={filters.paidForCode}
                name={filters.paidForName}
                onCodeChange={(value) => patchFilters({ paidForCode: value, paidForName: '' })}
                onLookup={() => setModal('paidFor', true)}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              <div className="space-y-2 rounded-lg border border-gray-200 p-3">
                <div className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <TbSortAscending size={14} className="text-gray-400" />
                  การเรียงข้อมูล
                </div>
                <CompactSidebarToggle
                  value={filters.sortBy}
                  options={CANCEL_TEMP_SORT_OPTIONS}
                  onChange={(value) => patchFilters({ sortBy: value })}
                />
              </div>
              <div className="space-y-2 rounded-lg border border-gray-200 p-3">
                <div className="text-xs font-bold text-gray-700">ยึดวันที่ตาม</div>
                <CompactSidebarToggle
                  value={filters.dateCriteria}
                  options={CANCEL_TEMP_DATE_CRITERIA_OPTIONS}
                  onChange={(value) => patchFilters({ dateCriteria: value })}
                />
              </div>
              <div className="space-y-2 rounded-lg border border-gray-200 p-3 xl:col-span-2">
                <div className="text-xs font-bold text-gray-700">สรุปรายรับจากระบบต่างๆ</div>
                <div className="grid grid-cols-1 gap-1 md:grid-cols-2">
                  <CompactSidebarToggle
                    value={filters.systemSummary}
                    options={CANCEL_TEMP_SYSTEM_SUMMARY_OPTIONS}
                    onChange={(value) => patchFilters({ systemSummary: value })}
                  />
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
              options={CANCEL_TEMP_PRINTER_OPTIONS}
              onChange={(value) => patchFilters({ printer: value })}
            />
          </div>
        }
      />

      <LookupModal
        open={modals.branch}
        title="เลือกสาขารับชำระ"
        columns={[
          { key: 'branch_code', label: 'รหัส' },
          { key: 'branch_name', label: 'ชื่อสาขา' },
        ]}
        data={branches}
        onClose={() => setModal('branch', false)}
        onSelect={(row) => {
          patchFilters({
            branchCode: String(row.branch_code ?? ''),
            branchName: String(row.branch_name ?? ''),
          });
          setModal('branch', false);
        }}
      />

      <LookupModal
        open={modals.paidFor}
        title="เลือกรหัสชำระค่า"
        columns={[
          { key: 'code', label: 'รหัส' },
          { key: 'name', label: 'รายการ' },
        ]}
        data={MOCK_PAID_FOR_LOOKUP}
        onClose={() => setModal('paidFor', false)}
        onSelect={(row) => {
          patchFilters({
            paidForCode: String(row.code ?? ''),
            paidForName: String(row.name ?? ''),
          });
          setModal('paidFor', false);
        }}
      />
    </>
  );
};

export default CancelTempReceiptReport;
