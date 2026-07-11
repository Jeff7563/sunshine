import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbCash, TbSortAscending } from 'react-icons/tb';
import DatePicker from '@/components/forms/DatePicker';
import { LookupModal } from '@/components';
import { ReportPageTemplate } from '@/features/sales/sales-report/components/ReportPageTemplate';
import { CompactSidebarToggle } from '../components/CompactSidebarToggle';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { PaymentReportLookupField } from '../components/PaymentReportLookupField';
import {
  PAYMENT_AFTER_CURRENT_DATE_TYPE_OPTIONS,
  PAYMENT_AFTER_CURRENT_SORT_OPTIONS,
  PAYMENT_RECORD_REPORT_FORMAT_OPTIONS,
  PAYMENT_REPORT_PRINTER_OPTIONS,
} from '../constants';
import type { PaymentAfterCurrentDateFilters, PaymentAfterCurrentDateRow } from '../types';

type LookupKey = 'branch' | 'branchAccount' | 'paidBy' | 'paidFor' | 'recordedBy';

type ReportCodeNameRow = {
  code?: string | number;
  name?: string;
};

const EMPTY_FILTERS = (): PaymentAfterCurrentDateFilters => {
  const today = new Date().toISOString().split('T')[0] ?? '';
  return {
    branchCode: '',
    branchName: '',
    branchAccountCode: '',
    branchAccountName: '',
    dateFrom: today,
    paidByCode: '',
    paidByName: '',
    paidForCode: '',
    paidForName: '',
    recordedByCode: '',
    recordedByName: '',
    onlyOnBehalf: false,
    reportFormat: 'all_items',
    dateType: 'record_date',
    printer: 'dot_matrix',
    sortBy: 'temp_receipt',
  };
};

const addDays = (base: Date, days: number): string => {
  const next = new Date(base);
  next.setDate(next.getDate() + days);
  return next.toISOString().split('T')[0] ?? '';
};

const buildMockAfterCurrentRows = (): PaymentAfterCurrentDateRow[] => {
  const today = new Date();
  const day1 = addDays(today, 1);
  const day4 = addDays(today, 4);
  const day5 = addDays(today, 5);
  const day6 = addDays(today, 6);

  return [
    {
      id: 1,
      branch: '12 เต่างอย',
      tempReceiptNo: `TMP-${day1.replace(/-/g, '')}-001`,
      receiptNo: `RCP-${day1.replace(/-/g, '')}-001`,
      recordDate: day1,
      paymentDate: day1,
      receiptDate: day1,
      checkDate: '-',
      depositDate: day4,
      receivingBranch: '12 เต่างอย',
      paidBy: 'เงินสด',
      paidFor: 'ค่างวด',
      amount: 3500,
      recordedBy: 'user01',
    },
    {
      id: 2,
      branch: '12 เต่างอย',
      tempReceiptNo: `TMP-${day4.replace(/-/g, '')}-002`,
      receiptNo: `RCP-${day4.replace(/-/g, '')}-002`,
      recordDate: day4,
      paymentDate: day4,
      receiptDate: day4,
      checkDate: day5,
      depositDate: day6,
      receivingBranch: '12 เต่างอย',
      paidBy: 'เช็ค',
      paidFor: 'ค่างวด',
      amount: 4200,
      recordedBy: 'user02',
    },
  ];
};

const PaymentAfterCurrentDateReport = () => {
  const navigate = useNavigate();
  const { items: branches } = useSetupBranch();
  const mockRows = useMemo(() => buildMockAfterCurrentRows(), []);
  const [filters, setFilters] = useState<PaymentAfterCurrentDateFilters>(EMPTY_FILTERS);
  const [processedData, setProcessedData] = useState<PaymentAfterCurrentDateRow[]>([]);
  const [modals, setModals] = useState<Record<LookupKey, boolean>>({
    branch: false,
    branchAccount: false,
    paidBy: false,
    paidFor: false,
    recordedBy: false,
  });

  const setModal = (key: LookupKey, open: boolean) =>
    setModals((prev) => ({ ...prev, [key]: open }));

  const patchFilters = (patch: Partial<PaymentAfterCurrentDateFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  const columns = useMemo(
    () => [
      {
        header: '#',
        width: '60px',
        align: 'center' as const,
        render: (_: PaymentAfterCurrentDateRow, idx: number) => (
          <span className="text-gray-400 font-bold">{idx + 1}</span>
        ),
      },
      { header: 'สาขา', key: 'branch', render: (row: PaymentAfterCurrentDateRow) => row.branch },
      { header: 'ใบรับชั่วคราว', key: 'tempReceiptNo', render: (row: PaymentAfterCurrentDateRow) => row.tempReceiptNo },
      { header: 'ใบเสร็จรับเงิน', key: 'receiptNo', render: (row: PaymentAfterCurrentDateRow) => row.receiptNo },
      { header: 'วันที่บันทึก', key: 'recordDate', render: (row: PaymentAfterCurrentDateRow) => row.recordDate },
      { header: 'วันที่รับชำระ', key: 'paymentDate', render: (row: PaymentAfterCurrentDateRow) => row.paymentDate },
      { header: 'วันที่ใบรับ', key: 'receiptDate', render: (row: PaymentAfterCurrentDateRow) => row.receiptDate },
      { header: 'ชำระโดย', key: 'paidBy', render: (row: PaymentAfterCurrentDateRow) => row.paidBy },
      { header: 'ชำระค่า', key: 'paidFor', render: (row: PaymentAfterCurrentDateRow) => row.paidFor },
      {
        header: 'จำนวนเงิน',
        key: 'amount',
        align: 'right' as const,
        render: (row: PaymentAfterCurrentDateRow) =>
          row.amount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      },
      { header: 'ผู้บันทึก', key: 'recordedBy', render: (row: PaymentAfterCurrentDateRow) => row.recordedBy },
    ],
    [],
  );

  const filterRows = () => {
    const today = new Date().toISOString().split('T')[0] ?? '';
    const dateKey = filters.dateType === 'record_date' ? 'recordDate' : 'paymentDate';

    let rows = mockRows.filter((row) => row[dateKey] > today);

    if (filters.branchCode) {
      rows = rows.filter((row) => row.branch.startsWith(filters.branchCode));
    }
    if (filters.dateFrom) {
      rows = rows.filter((row) => row[dateKey] >= filters.dateFrom);
    }

    return rows;
  };

  const handleProcess = () => {
    setProcessedData(filterRows());
  };

  const labelCls = 'mb-1 block text-sm font-semibold text-gray-700';

  const lookupModal = <T extends object>(
    key: LookupKey,
    title: string,
    columnsDef: { key: string; label: string }[],
    data: T[],
    onSelect: (row: T) => void,
  ) => (
    <LookupModal
      open={modals[key]}
      title={title}
      columns={columnsDef}
      data={data}
      onClose={() => setModal(key, false)}
      onSelect={(row) => {
        onSelect(row);
        setModal(key, false);
      }}
    />
  );

  return (
    <>
      <ReportPageTemplate
        title="รายงานการรับหลังวันที่ปัจจุบัน"
        icon={TbCash}
        breadcrumbs={[
          { label: 'ระบบการเงิน', onClick: () => navigate('/finance') },
          { label: 'พิมพ์รายงาน', onClick: () => navigate('/finance/reports/payment/after-current-date') },
          { label: 'รายงานการรับหลังวันที่ปัจจุบัน', active: true },
        ]}
        tableTitle="รายงานการรับหลังวันที่ปัจจุบัน"
        processedData={processedData}
        columns={columns}
        onProcess={handleProcess}
        hideDefaultFilters
        customFilters={
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <PaymentReportLookupField
                label="รับชำระที่สาขา"
                code={filters.branchCode}
                name={filters.branchName}
                onCodeChange={(value) => patchFilters({ branchCode: value, branchName: '' })}
                onLookup={() => setModal('branch', true)}
              />
              <PaymentReportLookupField
                label="เพื่อ บ/ช ของสาขา"
                code={filters.branchAccountCode}
                name={filters.branchAccountName}
                onCodeChange={(value) => patchFilters({ branchAccountCode: value, branchAccountName: '' })}
                onLookup={() => setModal('branchAccount', true)}
              />
              <div>
                <label className={labelCls}>จากวันที่</label>
                <DatePicker
                  value={filters.dateFrom}
                  onChange={(value) => patchFilters({ dateFrom: value })}
                />
              </div>
              <PaymentReportLookupField
                label="ชำระค่า"
                code={filters.paidForCode}
                name={filters.paidForName}
                onCodeChange={(value) => patchFilters({ paidForCode: value, paidForName: '' })}
                onLookup={() => setModal('paidFor', true)}
              />
              <PaymentReportLookupField
                label="ชำระโดย"
                code={filters.paidByCode}
                name={filters.paidByName}
                onCodeChange={(value) => patchFilters({ paidByCode: value, paidByName: '' })}
                onLookup={() => setModal('paidBy', true)}
              />
              <PaymentReportLookupField
                label="พนักงานที่บันทึก"
                code={filters.recordedByCode}
                name={filters.recordedByName}
                onCodeChange={(value) => patchFilters({ recordedByCode: value, recordedByName: '' })}
                onLookup={() => setModal('recordedBy', true)}
              />
            </div>

            <label className="flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={filters.onlyOnBehalf}
                onChange={(e) => patchFilters({ onlyOnBehalf: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-primary-500"
              />
              เฉพาะที่รับแทนเท่านั้น
            </label>

            <div className="grid grid-cols-1 gap-3 xl:grid-cols-3">
              <div className="space-y-2 rounded-lg border border-gray-200 p-3">
                <div className="text-xs font-bold text-gray-700">รูปแบบรายงาน</div>
                <CompactSidebarToggle
                  value={filters.reportFormat}
                  options={PAYMENT_RECORD_REPORT_FORMAT_OPTIONS}
                  onChange={(value) => patchFilters({ reportFormat: value })}
                />
              </div>
              <div className="space-y-2 rounded-lg border border-gray-200 p-3">
                <div className="text-xs font-bold text-gray-700">จาก วันที่</div>
                <CompactSidebarToggle
                  value={filters.dateType}
                  options={PAYMENT_AFTER_CURRENT_DATE_TYPE_OPTIONS}
                  onChange={(value) => patchFilters({ dateType: value })}
                />
              </div>
              <div className="space-y-2 rounded-lg border border-gray-200 p-3 xl:col-span-1">
                <div className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <TbSortAscending size={14} className="text-gray-400" />
                  เรียงลำดับข้อมูลตาม
                </div>
                <CompactSidebarToggle
                  value={filters.sortBy}
                  options={PAYMENT_AFTER_CURRENT_SORT_OPTIONS}
                  onChange={(value) => patchFilters({ sortBy: value })}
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
              options={PAYMENT_REPORT_PRINTER_OPTIONS}
              onChange={(value) => patchFilters({ printer: value })}
            />
          </div>
        }
      />

      {lookupModal('branch', 'เลือกสาขา', [
        { key: 'branch_code', label: 'รหัส' },
        { key: 'branch_name', label: 'ชื่อสาขา' },
      ], branches, (row) => {
        patchFilters({
          branchCode: String(row.branch_code ?? ''),
          branchName: String(row.branch_name ?? ''),
        });
      })}

      {lookupModal('branchAccount', 'เลือก บ/ช ของสาขา', [
        { key: 'code', label: 'รหัส' },
        { key: 'name', label: 'ชื่อบัญชี' },
      ], [] as ReportCodeNameRow[], (row) => {
        patchFilters({
          branchAccountCode: String(row.code ?? ''),
          branchAccountName: String(row.name ?? ''),
        });
      })}

      {lookupModal('paidBy', 'เลือกชำระโดย', [
        { key: 'code', label: 'รหัส' },
        { key: 'name', label: 'รายการ' },
      ], [] as ReportCodeNameRow[], (row) => {
        patchFilters({
          paidByCode: String(row.code ?? ''),
          paidByName: String(row.name ?? ''),
        });
      })}

      {lookupModal('paidFor', 'เลือกชำระค่า', [
        { key: 'code', label: 'รหัส' },
        { key: 'name', label: 'รายการ' },
      ], [] as ReportCodeNameRow[], (row) => {
        patchFilters({
          paidForCode: String(row.code ?? ''),
          paidForName: String(row.name ?? ''),
        });
      })}

      {lookupModal('recordedBy', 'เลือกพนักงานที่บันทึก', [
        { key: 'code', label: 'รหัส' },
        { key: 'name', label: 'ชื่อพนักงาน' },
      ], [] as ReportCodeNameRow[], (row) => {
        patchFilters({
          recordedByCode: String(row.code ?? ''),
          recordedByName: String(row.name ?? ''),
        });
      })}
    </>
  );
};

export default PaymentAfterCurrentDateReport;
