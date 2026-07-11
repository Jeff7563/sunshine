import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbCash, TbSortAscending } from 'react-icons/tb';
import DatePicker from '@/components/forms/DatePicker';
import { LookupModal } from '@/components';
import { ReportPageTemplate } from '@/features/sales/sales-report/components/ReportPageTemplate';
import { SidebarToggle } from '@/features/sales/components/ReportUI';
import { CompactSidebarToggle } from '../components/CompactSidebarToggle';
import { useSetupBranch } from '@/regionAPI/og/og_branch/useSetupBranch';
import { PaymentReportLookupField } from '../components/PaymentReportLookupField';
import {
  MOCK_PAYMENT_REPORT_ROWS,
  PAYMENT_DATE_CRITERIA_OPTIONS,
  PAYMENT_REPORT_FORMAT_OPTIONS,
  PAYMENT_REPORT_PRINTER_OPTIONS,
  PAYMENT_REPORT_SORT_OPTIONS,
  PAYMENT_SYSTEM_SUMMARY_OPTIONS,
  PAYMENT_TYPE_FILTER_OPTIONS,
} from '../constants';
import type { PaymentByReceiptDateFilters, PaymentByReceiptDateRow } from '../types';

type LookupKey =
  | 'branch'
  | 'branchAccount'
  | 'paidBy'
  | 'paidFor'
  | 'recordedBy'
  | 'customerGroup'
  | 'financeCompany'
  | 'collector';

const EMPTY_FILTERS = (): PaymentByReceiptDateFilters => {
  const today = new Date().toISOString().split('T')[0] ?? '';
  return {
    branchCode: '',
    branchName: '',
    branchAccountCode: '',
    branchAccountName: '',
    dateFrom: today,
    dateTo: today,
    paidByCode: '',
    paidByName: '',
    paidForCode: '',
    paidForName: '',
    recordedByCode: '',
    recordedByName: '',
    customerGroupCode: '',
    customerGroupName: '',
    financeCompanyCode: '',
    financeCompanyName: '',
    collectorCode: '',
    collectorName: '',
    showFinanceCustomerName: false,
    onlyOnBehalf: false,
    reportFormat: 'one_line',
    dateCriteria: 'receipt_date',
    printer: 'dot_matrix',
    sortBy: 'temp_receipt',
    systemSummary: 'all',
    paymentType: 'all',
  };
};

const PaymentByReceiptDateReport = () => {
  const navigate = useNavigate();
  const { items: branches } = useSetupBranch();
  const [filters, setFilters] = useState<PaymentByReceiptDateFilters>(EMPTY_FILTERS);
  const [processedData, setProcessedData] = useState<PaymentByReceiptDateRow[]>([]);
  const [modals, setModals] = useState<Record<LookupKey, boolean>>({
    branch: false,
    branchAccount: false,
    paidBy: false,
    paidFor: false,
    recordedBy: false,
    customerGroup: false,
    financeCompany: false,
    collector: false,
  });

  const setModal = (key: LookupKey, open: boolean) =>
    setModals((prev) => ({ ...prev, [key]: open }));

  const patchFilters = (patch: Partial<PaymentByReceiptDateFilters>) =>
    setFilters((prev) => ({ ...prev, ...patch }));

  const columns = useMemo(
    () => [
      {
        header: '#',
        width: '60px',
        align: 'center' as const,
        render: (_: PaymentByReceiptDateRow, idx: number) => (
          <span className="text-gray-400 font-bold">{idx + 1}</span>
        ),
      },
      { header: 'สาขา', key: 'branch', render: (row: PaymentByReceiptDateRow) => row.branch },
      { header: 'ใบรับชั่วคราว', key: 'receiptNo', render: (row: PaymentByReceiptDateRow) => row.receiptNo },
      { header: 'วันที่ใบรับ', key: 'receiptDate', render: (row: PaymentByReceiptDateRow) => row.receiptDate },
      { header: 'วันที่รับจริง', key: 'payDate', render: (row: PaymentByReceiptDateRow) => row.payDate },
      { header: 'เลขที่สัญญา', key: 'contractNo', render: (row: PaymentByReceiptDateRow) => row.contractNo },
      { header: 'ลูกค้า', key: 'customerName', render: (row: PaymentByReceiptDateRow) => row.customerName },
      { header: 'ชำระโดย', key: 'paidBy', render: (row: PaymentByReceiptDateRow) => row.paidBy },
      { header: 'ชำระค่า', key: 'paidFor', render: (row: PaymentByReceiptDateRow) => row.paidFor },
      {
        header: 'จำนวนเงิน',
        key: 'amount',
        align: 'right' as const,
        render: (row: PaymentByReceiptDateRow) =>
          row.amount.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      },
      { header: 'ประเภท', key: 'paymentType', render: (row: PaymentByReceiptDateRow) => row.paymentType },
      { header: 'ผู้บันทึก', key: 'recordedBy', render: (row: PaymentByReceiptDateRow) => row.recordedBy },
    ],
    [],
  );

  const filterRows = () => {
    let rows = [...MOCK_PAYMENT_REPORT_ROWS] as PaymentByReceiptDateRow[];

    if (filters.branchCode) {
      rows = rows.filter((row) => row.branch.startsWith(filters.branchCode));
    }
    if (filters.paymentType !== 'all') {
      const typeLabel = filters.paymentType === 'cash' ? 'สด' : 'เครดิต';
      rows = rows.filter((row) => row.paymentType === typeLabel);
    }

    const dateKey = filters.dateCriteria === 'receipt_date' ? 'receiptDate' : 'payDate';
    if (filters.dateFrom) {
      rows = rows.filter((row) => row[dateKey] >= filters.dateFrom);
    }
    if (filters.dateTo) {
      rows = rows.filter((row) => row[dateKey] <= filters.dateTo);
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
        { label: 'พิมพ์รายงาน', onClick: () => navigate('/finance/reports/payment/by-receipt-date') },
        { label: 'รับชำระตามวันที่รับเงิน', active: true },
      ]}
      tableTitle="รายงานการรับชำระเงินตามวันที่รับเงิน"
      processedData={processedData}
      columns={columns}
      onProcess={handleProcess}
      hideDefaultFilters
      customFilters={
        <div className="space-y-6">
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
              label="กลุ่มลูกค้า"
              code={filters.customerGroupCode}
              name={filters.customerGroupName}
              onCodeChange={(value) => patchFilters({ customerGroupCode: value, customerGroupName: '' })}
              onLookup={() => setModal('customerGroup', true)}
            />
            <PaymentReportLookupField
              label="บริษัทไฟแนนซ์"
              code={filters.financeCompanyCode}
              name={filters.financeCompanyName}
              onCodeChange={(value) => patchFilters({ financeCompanyCode: value, financeCompanyName: '' })}
              onLookup={() => setModal('financeCompany', true)}
            />
            <PaymentReportLookupField
              label="รหัสพนักงานเก็บเงิน"
              code={filters.collectorCode}
              name={filters.collectorName}
              onCodeChange={(value) => patchFilters({ collectorCode: value, collectorName: '' })}
              onLookup={() => setModal('collector', true)}
            />
          </div>

          <div className="flex flex-wrap gap-4 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={filters.showFinanceCustomerName}
                onChange={(e) => patchFilters({ showFinanceCustomerName: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-primary-500"
              />
              แสดงชื่อลูกค้าแทน กรณีขายไฟแนนซ์
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={filters.onlyOnBehalf}
                onChange={(e) => patchFilters({ onlyOnBehalf: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300 text-primary-500"
              />
              เฉพาะที่รับแทนเท่านั้น
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
            <div className="space-y-2 rounded-lg border border-gray-200 p-3">
              <div className="text-xs font-bold text-gray-700">รูปแบบรายงาน</div>
              <CompactSidebarToggle
                value={filters.reportFormat}
                options={PAYMENT_REPORT_FORMAT_OPTIONS}
                onChange={(value) => patchFilters({ reportFormat: value })}
              />
            </div>
            <div className="space-y-2 rounded-lg border border-gray-200 p-3">
              <div className="text-xs font-bold text-gray-700">เงื่อนไขวันที่</div>
              <CompactSidebarToggle
                value={filters.dateCriteria}
                options={PAYMENT_DATE_CRITERIA_OPTIONS}
                onChange={(value) => patchFilters({ dateCriteria: value })}
              />
            </div>
            <div className="space-y-2 rounded-lg border border-gray-200 p-3">
              <div className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <TbSortAscending size={14} className="text-gray-400" />
                เรียงลำดับข้อมูลตาม
              </div>
              <CompactSidebarToggle
                value={filters.sortBy}
                options={PAYMENT_REPORT_SORT_OPTIONS}
                onChange={(value) => patchFilters({ sortBy: value })}
              />
            </div>
            <div className="space-y-2 rounded-lg border border-gray-200 p-3">
              <div className="text-xs font-bold text-gray-700">สรุปรายรับจากระบบต่างๆ</div>
              <CompactSidebarToggle
                value={filters.systemSummary}
                options={PAYMENT_SYSTEM_SUMMARY_OPTIONS}
                onChange={(value) => patchFilters({ systemSummary: value })}
              />
            </div>
          </div>
        </div>
      }
      rightPanelContent={
        <div className="space-y-8 mt-2">
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">เครื่องพิมพ์</div>
            <SidebarToggle
              value={filters.printer}
              options={PAYMENT_REPORT_PRINTER_OPTIONS}
              onChange={(value) => patchFilters({ printer: value })}
            />
          </div>
          <div className="space-y-3">
            <div className="text-sm font-bold text-gray-700 ml-1">ประเภทการชำระ</div>
            <SidebarToggle
              value={filters.paymentType}
              options={PAYMENT_TYPE_FILTER_OPTIONS}
              onChange={(value) => patchFilters({ paymentType: value })}
            />
          </div>
        </div>
      }
    />
      <LookupModal
        open={modals.branch}
        title="เลือกสาขา"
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
        open={modals.branchAccount}
        title="เลือก บ/ช ของสาขา"
        columns={[
          { key: 'code', label: 'รหัส' },
          { key: 'name', label: 'ชื่อบัญชี' },
        ]}
        data={[]}
        onClose={() => setModal('branchAccount', false)}
        onSelect={(row) => {
          patchFilters({
            branchAccountCode: String(row.code ?? ''),
            branchAccountName: String(row.name ?? ''),
          });
          setModal('branchAccount', false);
        }}
      />
      <LookupModal
        open={modals.paidBy}
        title="เลือกชำระโดย"
        columns={[
          { key: 'code', label: 'รหัส' },
          { key: 'name', label: 'รายการ' },
        ]}
        data={[]}
        onClose={() => setModal('paidBy', false)}
        onSelect={(row) => {
          patchFilters({
            paidByCode: String(row.code ?? ''),
            paidByName: String(row.name ?? ''),
          });
          setModal('paidBy', false);
        }}
      />
      <LookupModal
        open={modals.paidFor}
        title="เลือกชำระค่า"
        columns={[
          { key: 'code', label: 'รหัส' },
          { key: 'name', label: 'รายการ' },
        ]}
        data={[]}
        onClose={() => setModal('paidFor', false)}
        onSelect={(row) => {
          patchFilters({
            paidForCode: String(row.code ?? ''),
            paidForName: String(row.name ?? ''),
          });
          setModal('paidFor', false);
        }}
      />
      <LookupModal
        open={modals.recordedBy}
        title="เลือกพนักงานที่บันทึก"
        columns={[
          { key: 'code', label: 'รหัส' },
          { key: 'name', label: 'ชื่อพนักงาน' },
        ]}
        data={[]}
        onClose={() => setModal('recordedBy', false)}
        onSelect={(row) => {
          patchFilters({
            recordedByCode: String(row.code ?? ''),
            recordedByName: String(row.name ?? ''),
          });
          setModal('recordedBy', false);
        }}
      />
      <LookupModal
        open={modals.customerGroup}
        title="เลือกกลุ่มลูกค้า"
        columns={[
          { key: 'code', label: 'รหัส' },
          { key: 'name', label: 'กลุ่มลูกค้า' },
        ]}
        data={[]}
        onClose={() => setModal('customerGroup', false)}
        onSelect={(row) => {
          patchFilters({
            customerGroupCode: String(row.code ?? ''),
            customerGroupName: String(row.name ?? ''),
          });
          setModal('customerGroup', false);
        }}
      />
      <LookupModal
        open={modals.financeCompany}
        title="เลือกบริษัทไฟแนนซ์"
        columns={[
          { key: 'code', label: 'รหัส' },
          { key: 'name', label: 'บริษัทไฟแนนซ์' },
        ]}
        data={[]}
        onClose={() => setModal('financeCompany', false)}
        onSelect={(row) => {
          patchFilters({
            financeCompanyCode: String(row.code ?? ''),
            financeCompanyName: String(row.name ?? ''),
          });
          setModal('financeCompany', false);
        }}
      />
      <LookupModal
        open={modals.collector}
        title="เลือกพนักงานเก็บเงิน"
        columns={[
          { key: 'code', label: 'รหัส' },
          { key: 'name', label: 'ชื่อพนักงาน' },
        ]}
        data={[]}
        onClose={() => setModal('collector', false)}
        onSelect={(row) => {
          patchFilters({
            collectorCode: String(row.code ?? ''),
            collectorName: String(row.name ?? ''),
          });
          setModal('collector', false);
        }}
      />
    </>
  );
};

export default PaymentByReceiptDateReport;
