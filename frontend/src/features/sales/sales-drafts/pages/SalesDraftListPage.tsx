import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TbFileText, TbTrash, TbFiles, TbClockHour4, TbCategory, TbSearch } from 'react-icons/tb';
import { Button, ColumnVisibilitySelector } from '@/components';
import { MetricCard } from '@/components/dashboard/DashboardMetrics';
import DashboardMainTable from '@/components/data-display/DashboardMainTable';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import { useStockTableColumns, type StockTableColumnDef } from '@/regionAPI/hooks';
import { useLocalStorageState, useRememberPreference } from '@/regionAPI/shared/useLocalStorageState';
import {
  useDraftStorage,
  formatDraftOwnerName,
  DRAFT_STATUS_PENDING,
  DRAFT_STATUS_CANCELLED,
} from '@/regionAPI/shared/useDraftStorage';
import ConfirmSubmitModal from '@/components/modals/ConfirmSubmitModal';
import { useAuth } from '@/regionAPI/auth/useAuth';
import {
  CREDIT_REQUEST_DRAFT_STORAGE_KEY,
  type CreditRequestDraftPayload,
} from '@/regionAPI/sl/sl_sales_installment/hooks/useCreditRequestForm';
import {
  INSTALLMENT_CONTRACT_DRAFT_STORAGE_KEY,
  type InstallmentContractDraftPayload,
} from '@/regionAPI/sl/sl_sales_installment/hooks/useInstallmentContractForm';
import {
  SALES_AGENT_DRAFT_STORAGE_KEY,
  type SalesAgentDraftPayload,
} from '@/regionAPI/sl/sl_sales_agent/hooks/useSalesAgent';
import {
  SALES_ORDER_DRAFT_STORAGE_KEY,
  type SalesOrderDraftPayload,
} from '@/regionAPI/sl/sl_sales_order/hooks/useSalesOrder';
import {
  QUOTATION_DRAFT_STORAGE_KEY,
  type QuotationDraftPayload,
} from '@/features/sales/quotation/components/QuotationForm';
import {
  SALES_EDIT_INSTALLMENT_DRAFT_STORAGE_KEY,
  type SalesEditInstallmentDraftPayload,
} from '@/features/sales/sales-installment/pages/SalesEditInstallmentPage';
import {
  SALES_FINANCE_DRAFT_STORAGE_KEY,
  type SalesFinanceDraftPayload,
} from '@/regionAPI/sl/sl_sales_finance/hooks/useSalesFinanceForm';
import {
  FINANCE_SALES_DRAFT_STORAGE_KEY,
  type FinanceSalesDraftPayload,
} from '@/regionAPI/sl/sl_finance_sales/hooks/useFinanceSalesForm';
import {
  CASH_SALES_DRAFT_STORAGE_KEY,
  type CashSalesDraftPayload,
} from '@/regionAPI/sl/sl_cash_sales/hooks/useCashSalesForm';
import {
  WHOLESALE_COST_ADJUSTMENT_DRAFT_STORAGE_KEY,
  type WholesaleCostAdjustmentDraftPayload,
} from '@/features/sales/sales-tools/wholesale/pages/WholesaleCostAdjustment';
import {
  PURCHASE_REQUEST_DRAFT_STORAGE_KEY,
  type PurchaseRequestDraftPayload,
} from '@/features/sales/purchase-request/components/PurchaseRequestForm';
import {
  SALES_BOOKING_DRAFT_STORAGE_KEY,
  type SalesBookingDraftPayload,
} from '@/regionAPI/sl/sl_sales_booking/queries';
import {
  MOVE_DATA_RECORD_DRAFT_STORAGE_KEY,
  type MoveDataRecordDraftPayload,
} from '@/features/sales/sales-transfer/pages/MoveDataRecordPage';
import {
  PRICE_EVALUATION_REQUEST_DRAFT_STORAGE_KEY,
  type PriceEvaluationRequestDraftPayload,
} from '@/regionAPI/sl/sl_sales_valuation/hooks/useValuationRequestForm';
import {
  PRICE_EVALUATION_RECORD_DRAFT_STORAGE_KEY,
  type PriceEvaluationRecordDraftPayload,
} from '@/regionAPI/sl/sl_sales_valuation/hooks/useValuationRecordForm';
import {
  DEPOSIT_RECEIPT_DRAFT_STORAGE_KEY,
  type DepositReceiptDraftPayload,
} from '@/regionAPI/sl/sl_sales_deposit_receipt/hooks/useDepositReceiptForm';
import {
  BOOKING_REFUND_DRAFT_STORAGE_KEY,
  type BookingRefundDraftPayload,
} from '@/regionAPI/sl/sl_sales_booking_refund/hooks/useBookingRefundForm';
import {
  MONTHLY_INCOME_RECORD_DRAFT_STORAGE_KEY,
  type MonthlyIncomeRecordDraftPayload,
} from '@/regionAPI/sl/sl_sales_income_contract/hooks/useIncomeContract';

interface DraftModuleSource {
  moduleLabel: string;
  resumeRoute: string;
  drafts: { id: string; draftName: string; savedAt: string; ownerName?: string; status?: string }[];
  deleteDraft: (id: string) => void;
}

interface DraftRow {
  id: string;
  draftName: string;
  savedAt: string;
  ownerName?: string;
  status?: string;
  moduleLabel: string;
  resumeRoute: string;
  deleteDraft: (id: string) => void;
}

const MODULE_BADGE_COLORS = [
  'bg-primary-50 text-primary-600 border-primary-100',
  'bg-blue-50 text-blue-600 border-blue-100',
  'bg-emerald-50 text-emerald-600 border-emerald-100',
  'bg-amber-50 text-amber-600 border-amber-100',
  'bg-violet-50 text-violet-600 border-violet-100',
  'bg-rose-50 text-rose-600 border-rose-100',
  'bg-cyan-50 text-cyan-600 border-cyan-100',
  'bg-lime-50 text-lime-600 border-lime-100',
  'bg-orange-50 text-orange-600 border-orange-100',
  'bg-indigo-50 text-indigo-600 border-indigo-100',
  'bg-teal-50 text-teal-600 border-teal-100',
  'bg-fuchsia-50 text-fuchsia-600 border-fuchsia-100',
  'bg-sky-50 text-sky-600 border-sky-100',
  'bg-yellow-50 text-yellow-600 border-yellow-100',
  'bg-purple-50 text-purple-600 border-purple-100',
  'bg-green-50 text-green-600 border-green-100',
  'bg-red-50 text-red-600 border-red-100',
];

const ALL_COLUMN_KEYS = ['savedAt', 'moduleLabel', 'draftName', 'ownerName', 'status', 'tools'];
const DEFAULT_VISIBLE_KEYS = ['savedAt', 'moduleLabel', 'draftName', 'ownerName', 'status', 'tools'];

const SalesDraftListPage = () => {
  const navigate = useNavigate();
  const { account } = useAuth();
  const currentUserName = formatDraftOwnerName(account);
  const [deleteTarget, setDeleteTarget] = useState<DraftRow | null>(null);

  const creditRequest = useDraftStorage<CreditRequestDraftPayload>(CREDIT_REQUEST_DRAFT_STORAGE_KEY);
  const installmentContract = useDraftStorage<InstallmentContractDraftPayload>(INSTALLMENT_CONTRACT_DRAFT_STORAGE_KEY);
  const salesAgent = useDraftStorage<SalesAgentDraftPayload>(SALES_AGENT_DRAFT_STORAGE_KEY);
  const salesOrder = useDraftStorage<SalesOrderDraftPayload>(SALES_ORDER_DRAFT_STORAGE_KEY);
  const quotation = useDraftStorage<QuotationDraftPayload>(QUOTATION_DRAFT_STORAGE_KEY);
  const editInstallment = useDraftStorage<SalesEditInstallmentDraftPayload>(SALES_EDIT_INSTALLMENT_DRAFT_STORAGE_KEY);
  const salesFinance = useDraftStorage<SalesFinanceDraftPayload>(SALES_FINANCE_DRAFT_STORAGE_KEY);
  const financeSales = useDraftStorage<FinanceSalesDraftPayload>(FINANCE_SALES_DRAFT_STORAGE_KEY);
  const cashSales = useDraftStorage<CashSalesDraftPayload>(CASH_SALES_DRAFT_STORAGE_KEY);
  const wholesaleCostAdjustment = useDraftStorage<WholesaleCostAdjustmentDraftPayload>(WHOLESALE_COST_ADJUSTMENT_DRAFT_STORAGE_KEY);
  const purchaseRequest = useDraftStorage<PurchaseRequestDraftPayload>(PURCHASE_REQUEST_DRAFT_STORAGE_KEY);
  const salesBooking = useDraftStorage<SalesBookingDraftPayload>(SALES_BOOKING_DRAFT_STORAGE_KEY);
  const moveDataRecord = useDraftStorage<MoveDataRecordDraftPayload>(MOVE_DATA_RECORD_DRAFT_STORAGE_KEY);
  const priceEvaluationRequest = useDraftStorage<PriceEvaluationRequestDraftPayload>(PRICE_EVALUATION_REQUEST_DRAFT_STORAGE_KEY);
  const priceEvaluationRecord = useDraftStorage<PriceEvaluationRecordDraftPayload>(PRICE_EVALUATION_RECORD_DRAFT_STORAGE_KEY);
  const depositReceipt = useDraftStorage<DepositReceiptDraftPayload>(DEPOSIT_RECEIPT_DRAFT_STORAGE_KEY);
  const bookingRefund = useDraftStorage<BookingRefundDraftPayload>(BOOKING_REFUND_DRAFT_STORAGE_KEY);
  const monthlyIncomeRecord = useDraftStorage<MonthlyIncomeRecordDraftPayload>(MONTHLY_INCOME_RECORD_DRAFT_STORAGE_KEY);

  const sources: DraftModuleSource[] = [
    {
      moduleLabel: 'ใบคำขอสินเชื่อ',
      resumeRoute: '/sales/installment/credit-request',
      drafts: creditRequest.drafts,
      deleteDraft: creditRequest.deleteDraft,
    },
    {
      moduleLabel: 'สัญญาเช่าซื้อ',
      resumeRoute: '/sales/installment/contract',
      drafts: installmentContract.drafts,
      deleteDraft: installmentContract.deleteDraft,
    },
    {
      moduleLabel: 'ขายส่งเอเย่นต์',
      resumeRoute: '/sales/agents',
      drafts: salesAgent.drafts,
      deleteDraft: salesAgent.deleteDraft,
    },
    {
      moduleLabel: 'ขายสด',
      resumeRoute: '/sales/order',
      drafts: salesOrder.drafts,
      deleteDraft: salesOrder.deleteDraft,
    },
    {
      moduleLabel: 'ใบเสนอราคา',
      resumeRoute: '/sales/quotation',
      drafts: quotation.drafts,
      deleteDraft: quotation.deleteDraft,
    },
    {
      moduleLabel: 'แก้ไขสัญญาเช่าซื้อ',
      resumeRoute: '/sales/edit-installment',
      drafts: editInstallment.drafts,
      deleteDraft: editInstallment.deleteDraft,
    },
    {
      moduleLabel: 'ขายส่งไฟแนนซ์',
      resumeRoute: '/sales/finance',
      drafts: salesFinance.drafts,
      deleteDraft: salesFinance.deleteDraft,
    },
    {
      moduleLabel: 'ใบคำขอจัดไฟแนนซ์',
      resumeRoute: '/sales/installment/finance-request',
      drafts: financeSales.drafts,
      deleteDraft: financeSales.deleteDraft,
    },
    {
      moduleLabel: 'ใบคำขอซื้อสด',
      resumeRoute: '/sales/installment/cash-request',
      drafts: cashSales.drafts,
      deleteDraft: cashSales.deleteDraft,
    },
    {
      moduleLabel: 'แก้ไขต้นทุนขายส่ง',
      resumeRoute: '/sales/tools/wholesale-cost-adjustment',
      drafts: wholesaleCostAdjustment.drafts,
      deleteDraft: wholesaleCostAdjustment.deleteDraft,
    },
    {
      moduleLabel: 'ใบคำขอซื้อ',
      resumeRoute: '/sales/purchase-request',
      drafts: purchaseRequest.drafts,
      deleteDraft: purchaseRequest.deleteDraft,
    },
    {
      moduleLabel: 'ใบจอง',
      resumeRoute: '/sales/booking',
      drafts: salesBooking.drafts,
      deleteDraft: salesBooking.deleteDraft,
    },
    {
      moduleLabel: 'ย้ายข้อมูล',
      resumeRoute: '/sales/sales-transfer/moved-system-data',
      drafts: moveDataRecord.drafts,
      deleteDraft: moveDataRecord.deleteDraft,
    },
    {
      moduleLabel: 'ขอประเมินราคารถ',
      resumeRoute: '/sales/valuation-request',
      drafts: priceEvaluationRequest.drafts,
      deleteDraft: priceEvaluationRequest.deleteDraft,
    },
    {
      moduleLabel: 'ผลประเมินราคารถ',
      resumeRoute: '/sales/valuation-record',
      drafts: priceEvaluationRecord.drafts,
      deleteDraft: priceEvaluationRecord.deleteDraft,
    },
    {
      moduleLabel: 'รับเงินมัดจำ',
      resumeRoute: '/sales/deposit-receipt',
      drafts: depositReceipt.drafts,
      deleteDraft: depositReceipt.deleteDraft,
    },
    {
      moduleLabel: 'คืนเงินมัดจำ',
      resumeRoute: '/sales/booking-refund/record',
      drafts: bookingRefund.drafts,
      deleteDraft: bookingRefund.deleteDraft,
    },
    {
      moduleLabel: 'สรุปรายได้ประจำเดือน',
      resumeRoute: '/sales/mrr',
      drafts: monthlyIncomeRecord.drafts,
      deleteDraft: monthlyIncomeRecord.deleteDraft,
    },
  ];

  const moduleBadgeColor = (moduleLabel: string) => {
    const idx = sources.findIndex((s) => s.moduleLabel === moduleLabel);
    return MODULE_BADGE_COLORS[idx % MODULE_BADGE_COLORS.length];
  };

  const allRows: DraftRow[] = sources
    .flatMap((source) =>
      source.drafts
        .filter((draft) => draft.status !== DRAFT_STATUS_CANCELLED)
        .map((draft) => ({
          moduleLabel: source.moduleLabel,
          resumeRoute: source.resumeRoute,
          deleteDraft: source.deleteDraft,
          ...draft,
        })),
    )
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));

  const rememberPreferences = useRememberPreference('sales.drafts.remember');

  const [searchTerm, setSearchTerm] = useLocalStorageState('sales.drafts.searchTerm', '', {
    enabled: rememberPreferences.enabled,
  });
  const [moduleFilters, setModuleFilters] = useLocalStorageState<string[]>('sales.drafts.moduleFilters', [], {
    enabled: rememberPreferences.enabled,
  });
  const [ownerScope, setOwnerScope] = useLocalStorageState<'mine' | 'all'>('sales.drafts.ownerScope', 'mine', {
    enabled: rememberPreferences.enabled,
  });

  const moduleOptions = useMemo(
    () => sources.filter((s) => s.drafts.length > 0).map((s) => s.moduleLabel),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allRows],
  );

  const filteredRows = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return allRows.filter((row) => {
      const matchesSearch =
        !term ||
        row.draftName.toLowerCase().includes(term) ||
        row.moduleLabel.toLowerCase().includes(term) ||
        (row.ownerName || '').toLowerCase().includes(term);
      const matchesModule = moduleFilters.length === 0 || moduleFilters.includes(row.moduleLabel);
      const matchesOwner = ownerScope === 'all' || row.ownerName === currentUserName;
      return matchesSearch && matchesModule && matchesOwner;
    });
  }, [allRows, searchTerm, moduleFilters, ownerScope, currentUserName]);

  const stats = useMemo(() => {
    if (allRows.length === 0) {
      return { total: 0, topModule: '-', topModuleCount: 0, oldest: null as string | null };
    }
    const countByModule = new Map<string, number>();
    allRows.forEach((row) => {
      countByModule.set(row.moduleLabel, (countByModule.get(row.moduleLabel) || 0) + 1);
    });
    const [topModule, topModuleCount] = Array.from(countByModule.entries()).sort((a, b) => b[1] - a[1])[0]!;
    const oldest = allRows.reduce((min, row) => (row.savedAt < min ? row.savedAt : min), allRows[0]!.savedAt);
    return { total: allRows.length, topModule, topModuleCount, oldest };
  }, [allRows]);

  const columnDefs: StockTableColumnDef<DraftRow>[] = [
    {
      key: 'savedAt',
      header: 'วันที่บันทึกร่าง',
      align: 'center',
      render: (row) => (
        <BodyText as="span" className="text-sm font-medium text-gray-950 tabular-nums whitespace-nowrap">
          {new Date(row.savedAt).toLocaleString('th-TH')}
        </BodyText>
      ),
    },
    {
      key: 'moduleLabel',
      header: 'ประเภทฟอร์ม',
      align: 'center',
      render: (row) => (
        <span className={`inline-flex px-2.5 py-1 rounded-md text-xs font-bold border whitespace-nowrap ${moduleBadgeColor(row.moduleLabel)}`}>
          {row.moduleLabel}
        </span>
      ),
    },
    {
      key: 'draftName',
      header: 'สรุปข้อมูล',
      align: 'center',
      render: (row) => (
        <BodyText as="span" className="text-sm font-medium text-gray-800">
          {row.draftName}
        </BodyText>
      ),
    },
    {
      key: 'ownerName',
      header: 'ผู้บันทึก',
      align: 'center',
      render: (row) => (
        <BodyText as="span" className="text-sm text-gray-600 whitespace-nowrap">
          {row.ownerName || '-'}
        </BodyText>
      ),
    },
    {
      key: 'status',
      header: 'สถานะ',
      align: 'center',
      render: (row) => (
        <span className="inline-flex px-2.5 py-1 rounded-md text-xs font-bold border whitespace-nowrap bg-amber-50 text-amber-600 border-amber-100">
          {row.status || DRAFT_STATUS_PENDING}
        </span>
      ),
    },
    {
      key: 'tools',
      header: 'การกระทำ',
      align: 'center',
      render: (row) => (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="dark"
            onClick={() => navigate(`${row.resumeRoute}?draftId=${encodeURIComponent(row.id)}`)}
          >
            ทำต่อ
          </Button>
          <Button
            variant="danger"
            icon={TbTrash}
            title="ลบฉบับร่าง"
            aria-label="ลบฉบับร่าง"
            onClick={() => setDeleteTarget(row)}
          />
        </div>
      ),
    },
  ];

  const { visibleColumns, handleColumnOrderChange, columnPickerProps } = useStockTableColumns(columnDefs, {
    allKeys: ALL_COLUMN_KEYS,
    defaultVisibleKeys: DEFAULT_VISIBLE_KEYS,
    pinnedKeys: ['tools'],
    storageKey: 'sales.drafts.columns',
    persistenceEnabled: rememberPreferences.enabled,
  });

  return (
    <div className="space-y-4 p-6 md:p-8 relative min-h-0 bg-white">
      <header className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div className="shrink-0 min-w-0">
          <SectionTitle as="h1" className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <TbFileText className="text-primary-500" />
            ฉบับร่าง — งานขาย
          </SectionTitle>
          <BodyText as="p" className="mt-1 text-sm text-gray-500">
            {filteredRows.length.toLocaleString('th-TH')} รายการ
          </BodyText>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:justify-end min-w-0">
          <div className="flex bg-slate-50 p-1 rounded-lg border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => setOwnerScope('mine')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                ownerScope === 'mine'
                  ? 'bg-white text-primary-600 shadow-sm border border-slate-100'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              ของฉัน
            </button>
            <button
              type="button"
              onClick={() => setOwnerScope('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                ownerScope === 'all'
                  ? 'bg-white text-primary-600 shadow-sm border border-slate-100'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              ทั้งหมด
            </button>
          </div>

          <div className="relative w-[240px]">
            <TbSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="ค้นหาชื่อร่าง, ประเภทฟอร์ม, เจ้าของ..."
              className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:border-primary-500 outline-none transition-all placeholder:text-slate-400 font-medium text-gray-800"
            />
          </div>

          <div className="relative">
            <details className="group">
              <summary className="list-none cursor-pointer inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-bold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition h-[38px]">
                ประเภทฟอร์ม {moduleFilters.length > 0 ? `(${moduleFilters.length})` : ''}
              </summary>
              <div className="absolute right-0 mt-2 w-64 max-h-72 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg z-20 p-3 space-y-1.5">
                {moduleOptions.length === 0 ? (
                  <BodyText className="text-xs text-slate-400 italic px-1">ยังไม่มีข้อมูล</BodyText>
                ) : (
                  moduleOptions.map((opt) => {
                    const checked = moduleFilters.includes(opt);
                    return (
                      <label key={opt} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer px-1 py-0.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setModuleFilters(
                              checked ? moduleFilters.filter((m) => m !== opt) : [...moduleFilters, opt],
                            )
                          }
                        />
                        {opt}
                      </label>
                    );
                  })
                )}
              </div>
            </details>
          </div>

          <ColumnVisibilitySelector
            {...columnPickerProps}
            rememberOptions={{
              enabled: rememberPreferences.enabled,
              onChange: rememberPreferences.setEnabled,
              label: 'จำค่าตัวกรอง/คอลัมน์ของหน้านี้',
            }}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          icon={<TbFiles size={20} />}
          title="ฉบับร่างทั้งหมด"
          value={`${stats.total} รายการ`}
          trend="บันทึกในเครื่องนี้"
          trendUp
        />
        <MetricCard
          icon={<TbCategory size={20} />}
          title="ประเภทที่พบบ่อยสุด"
          value={stats.topModule}
          trend={stats.total > 0 ? `${stats.topModuleCount} รายการ` : 'ยังไม่มีข้อมูล'}
          trendUp
        />
        <MetricCard
          icon={<TbClockHour4 size={20} />}
          title="ค้างงานสุด"
          value={stats.oldest ? new Date(stats.oldest).toLocaleDateString('th-TH') : '-'}
          trend="ยังไม่ถูกกลับมาทำต่อ"
          trendUp={false}
        />
      </div>

      <DashboardMainTable
        title="รายการฉบับร่าง"
        subtitle={`${filteredRows.length} รายการ`}
        icon={TbFileText}
        columns={visibleColumns}
        data={filteredRows}
        isWhiteHeader
        enableColumnReorder
        onColumnOrderChange={handleColumnOrderChange}
        emptyMessage="ยังไม่มีฉบับร่างที่บันทึกไว้"
      />

      {deleteTarget && (
        <ConfirmSubmitModal
          isOpen
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => {
            deleteTarget.deleteDraft(deleteTarget.id);
            setDeleteTarget(null);
          }}
          data={{
            ประเภทฟอร์ม: deleteTarget.moduleLabel,
            สรุปข้อมูล: deleteTarget.draftName,
            วันที่บันทึกร่าง: new Date(deleteTarget.savedAt).toLocaleString('th-TH'),
            ผู้บันทึก: deleteTarget.ownerName || '-',
          }}
          title="ยืนยันการลบฉบับร่าง"
          description="กรุณาตรวจสอบข้อมูลก่อนยืนยันลบ — ลบแล้วรายการนี้จะหายไปจากลิสต์และกู้คืนไม่ได้"
          confirmLabel="ยืนยันการลบ"
          confirmIcon={TbTrash}
          danger
        />
      )}
    </div>
  );
};

export default SalesDraftListPage;
