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
  MOCK_PAYMENT_RECORD_ROWS,
  PAYMENT_RECORD_REPORT_FORMAT_OPTIONS,
  PAYMENT_RECORD_SORT_COLUMNS,
  PAYMENT_REPORT_PRINTER_OPTIONS,
} from '../constants';
import type { PaymentByRecordDateFilters, PaymentByRecordDateRow } from '../types';

type LookupKey =
  | 'branch'
  | 'branchAccount'
  | 'paidBy'
  | 'paidFor'
  | 'recordedBy'
  | 'customerGroup'
  | 'collector';

type ReportCodeNameRow = {
  code?: string | number;
  name?: string;
};

const EMPTY_FILTERS = (): PaymentByRecordDateFilters => {
  const today = new Date().toISOString().split('T')[0] ?? '';
  return {
    branchCode: '',
    branchName: '',
    branchAccountCode: '',
    branchAccountName: '',
    recordDateFrom: today,
    recordDateTo: today,
    paidByCode: '',
    paidByName: '',
    paidForCode: '',
    paidForName: '',
    recordedByCode: '',
    recordedByName: '',
    customerGroupCode: '',
    customerGroupName: '',
    collectorCode: '',
    collectorName: '',
    onlyOnBehalf: false,
    reportFormat: 'all_items',
    printer: 'dot_matrix',
    sortBy: 'date_receipt_no',
  };
};

const PaymentByRecordDateReport = () => {
  const navigate = useNavigate();
  const { items: branches } = useSetupBranch();
  const [filters, setFilters] = useState<PaymentByRecordDateFilters>(EMPTY_FILTERS);
  const [processedData, setProcessedData] = useState<PaymentByRecordDateRow[]>([]);
  const [modals, setModals] = useState<Record<LookupKey, boolean>>({
    branch: false,
    branchAccount: false,
    paidBy: false,
    paidFor: false,
    recordedBy: false,
    customerGroup: false,
    collector: false,
  });

  const setModal = (key: LookupKey, open: boolean) =>
    setModals((prev) => ({ ...prev, [key]: open }));

  const patchFilters = (patch: Partial<PaymentByRecordDateFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  const columns = useMemo(
    () => [
      {
        header: '#',
        width: '60px',
        align: 'center' as const,
        render: (_: PaymentByRecordDateRow, idx: number) => (
          <span className="text-gray-400 font-bold">{idx + 1}</span>
        ),
      },
      { header: 'สาขา', key: 'branch', render: (row: PaymentByRecordDateRow) => row.branch },
      { header: 'วันที่บันทึก', key: 'recordDate', render: (row: PaymentByRecordDateRow) => row.recordDate },
      { header: 'เลขที่ใบรับเงิน', key: 'receiptNo', render: (row: PaymentByRecordDateRow) => row.receiptNo },
      { header: 'เลขที่อ้างอิง', key: 'referenceNo', render: (row: PaymentByRecordDateRow) => row.referenceNo },
      { header: 'เลขที่สัญญา', key: 'contractNo', render: (row: PaymentByRecordDateRow) => row.contractNo },
      { header: 'ลูกค้า', key: 'customerName', render: (row: PaymentByRecordDateRow) => row.customerName },
      { header: 'ชำระโดย', key: 'paidBy', render: (row: PaymentByRecordDateRow) => row.paidBy },
      { header: 'ชำระค่า', key: 'paidFor', render: (row: PaymentByRecordDateRow) => row.paidFor },
      {
        header: 'จำนวนเงิน',
        key: 'amount',
        align: 'right' as const,
        render: (row: PaymentByRecordDateRow) =>
          row.amount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      },
      { header: 'ผู้บันทึก', key: 'recordedBy', render: (row: PaymentByRecordDateRow) => row.recordedBy },
      { header: 'สาขาที่รับ', key: 'receivingBranch', render: (row: PaymentByRecordDateRow) => row.receivingBranch },
    ],
    [],
  );

  const filterRows = () => {
    let rows = [...MOCK_PAYMENT_RECORD_ROWS];

    if (filters.branchCode) {
      rows = rows.filter((row) => row.branch.startsWith(filters.branchCode));
    }
    if (filters.recordDateFrom) {
      rows = rows.filter((row) => row.recordDate >= filters.recordDateFrom);
    }
    if (filters.recordDateTo) {
      rows = rows.filter((row) => row.recordDate <= filters.recordDateTo);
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
    columns: { key: string; label: string }[],
    data: T[],
    onSelect: (row: T) => void,
  ) => (
    <LookupModal
      open={modals[key]}
      title={title}
      columns={columns}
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
        title="รายงานการรับชำระเงินตามวันที่บันทึก"
        icon={TbCash}
        breadcrumbs={[
          { label: 'ระบบการเงิน', onClick: () => navigate('/finance') },
          { label: 'พิมพ์รายงาน', onClick: () => navigate('/finance/reports/payment/by-record-date') },
          { label: 'การรับชำระเงินตามวันที่บันทึก', active: true },
        ]}
        tableTitle="รายงานการรับชำระเงินตามวันที่บันทึก"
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
                <label className={labelCls}>จากวันที่บันทึก</label>
                <DatePicker
                  value={filters.recordDateFrom}
                  onChange={(value) => patchFilters({ recordDateFrom: value })}
                />
              </div>
              <div>
                <label className={labelCls}>ถึงวันที่</label>
                <DatePicker
                  value={filters.recordDateTo}
                  onChange={(value) => patchFilters({ recordDateTo: value })}
                />
              </div>
              <PaymentReportLookupField
                label="ชำระโดย"
                code={filters.paidByCode}
                name={filters.paidByName}
                onCodeChange={(value) => patchFilters({ paidByCode: value, paidByName: '' })}
                onLookup={() => setModal('paidBy', true)}
              />
              <PaymentReportLookupField
                label="ชำระค่า"
                code={filters.paidForCode}
                name={filters.paidForName}
                onCodeChange={(value) => patchFilters({ paidForCode: value, paidForName: '' })}
                onLookup={() => setModal('paidFor', true)}
              />
              <PaymentReportLookupField
                label="พนักงานที่บันทึก"
                code={filters.recordedByCode}
                name={filters.recordedByName}
                onCodeChange={(value) => patchFilters({ recordedByCode: value, recordedByName: '' })}
                onLookup={() => setModal('recordedBy', true)}
              />
              <PaymentReportLookupField
                label="รหัสพนักงานเก็บเงิน"
                code={filters.collectorCode}
                name={filters.collectorName}
                onCodeChange={(value) => patchFilters({ collectorCode: value, collectorName: '' })}
                onLookup={() => setModal('collector', true)}
              />
              <PaymentReportLookupField
                label="กลุ่มลูกค้า"
                code={filters.customerGroupCode}
                name={filters.customerGroupName}
                onCodeChange={(value) => patchFilters({ customerGroupCode: value, customerGroupName: '' })}
                onLookup={() => setModal('customerGroup', true)}
              />
              <div className="flex items-end">
                <label className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-700 w-full min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={filters.onlyOnBehalf}
                    onChange={(e) => patchFilters({ onlyOnBehalf: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-primary-500"
                  />
                  เฉพาะที่รับแทนเท่านั้น
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              <div className="space-y-2 rounded-lg border border-gray-200 p-3">
                <div className="text-xs font-bold text-gray-700">รูปแบบรายงาน</div>
                <CompactSidebarToggle
                  value={filters.reportFormat}
                  options={PAYMENT_RECORD_REPORT_FORMAT_OPTIONS}
                  onChange={(value) => patchFilters({ reportFormat: value })}
                />
              </div>
              <div className="space-y-2 rounded-lg border border-gray-200 p-3">
                <div className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <TbSortAscending size={14} className="text-gray-400" />
                  เรียงลำดับข้อมูลตาม
                </div>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                  {PAYMENT_RECORD_SORT_COLUMNS.map((columnOptions, index) => (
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

      {lookupModal('customerGroup', 'เลือกกลุ่มลูกค้า', [
        { key: 'code', label: 'รหัส' },
        { key: 'name', label: 'กลุ่มลูกค้า' },
      ], [] as ReportCodeNameRow[], (row) => {
        patchFilters({
          customerGroupCode: String(row.code ?? ''),
          customerGroupName: String(row.name ?? ''),
        });
      })}

      {lookupModal('collector', 'เลือกพนักงานเก็บเงิน', [
        { key: 'code', label: 'รหัส' },
        { key: 'name', label: 'ชื่อพนักงาน' },
      ], [] as ReportCodeNameRow[], (row) => {
        patchFilters({
          collectorCode: String(row.code ?? ''),
          collectorName: String(row.name ?? ''),
        });
      })}
    </>
  );
};

export default PaymentByRecordDateReport;
