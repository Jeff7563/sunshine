import { useNavigate } from 'react-router-dom';
import { TbFileText, TbTrash } from 'react-icons/tb';
import PageHeader from '@/components/layout/PageHeader';
import { Button } from '@/components';
import { useDraftStorage } from '@/regionAPI/shared/useDraftStorage';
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
  drafts: { id: string; draftName: string; savedAt: string }[];
  deleteDraft: (id: string) => void;
}

const SalesDraftListPage = () => {
  const navigate = useNavigate();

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

  const rows = sources
    .flatMap((source) =>
      source.drafts.map((draft) => ({
        moduleLabel: source.moduleLabel,
        resumeRoute: source.resumeRoute,
        deleteDraft: source.deleteDraft,
        ...draft,
      })),
    )
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt));

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      <PageHeader icon={TbFileText} title="ฉบับร่าง — งานขาย" />

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 py-16 text-center text-gray-500">
          ยังไม่มีฉบับร่างที่บันทึกไว้
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 divide-y divide-gray-100 bg-white">
          {rows.map((row) => (
            <div key={`${row.resumeRoute}-${row.id}`} className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-gray-400">{row.moduleLabel}</div>
                <div className="truncate font-medium text-gray-800">{row.draftName}</div>
                <div className="text-xs text-gray-400">
                  บันทึกเมื่อ {new Date(row.savedAt).toLocaleString('th-TH')}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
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
                  onClick={() => row.deleteDraft(row.id)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SalesDraftListPage;
