import { useNavigate } from 'react-router-dom';
import { TbArrowLeft, TbRefresh } from 'react-icons/tb';
import { FaMotorcycle } from 'react-icons/fa6';
import { SectionTitle, BodyText } from '@/components/data-display/Typography';
import { Alert } from '@/utils/sweetalert';
import { mockTransaction } from '../mocks/mockTransactions';
import type { SalesTransaction } from '../types';
import {
  TransactionDataSection,
  VehicleDataSection,
  PremiumsDataSection,
  FinancialDataSection,
  CRMDataSection,
} from '../components/TransactionDetailSections';

// ─── Detail Page Component ───────────────────────────────────────────────────────────
const SalesTransactionDetailPage = () => {
  const navigate = useNavigate();

  // In real app, fetch transaction by ID from API
  // const transaction = useTransaction(id);
  const transaction: SalesTransaction = mockTransaction;

  // Handle invalid transaction
  if (!transaction || !transaction.id) {
    Alert.error('ไม่พบข้อมูล', 'ไม่พบรายการธุรกรรมการขายนี้');
    navigate('/sales/transaction');
    return null;
  }

  return (
    <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* ── Header Section ────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/sales/transaction')}
              className="p-2 -ml-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors"
              title="กลับไปรายการธุรกรรม"
            >
              <TbArrowLeft size={24} />
            </button>
            <div>
              <SectionTitle as="h1" className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                <BodyText as="span" className="p-1.5 bg-primary-100 text-primary-600 rounded-lg">
                  <FaMotorcycle size={22} />
                </BodyText>
                รายละเอียดธุรกรรมการขาย
              </SectionTitle>
              <div className="flex items-center gap-2 mt-1">
                <BodyText as="span" className="text-sm font-medium text-slate-500">เลขที่เอกสาร:</BodyText>
                <BodyText as="span" className="text-sm font-bold text-primary-600">{transaction.invoice_no}</BodyText>
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <button 
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-gray-700 shadow-sm border border-gray-200 hover:bg-gray-50 transition"
            >
              <TbRefresh className="w-4 h-4" />
              รีเฟรชข้อมูล
            </button>
          </div>
        </div>
      </div>

      {/* ── Scrollable Content ─────────────────────────────────────────────── */}
      <div className="flex flex-col gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-10">
            <div className="space-y-10">
              <TransactionDataSection transaction={transaction} />
              <VehicleDataSection transaction={transaction} />
              <PremiumsDataSection transaction={transaction} />
            </div>

            <div className="space-y-10">
              <FinancialDataSection transaction={transaction} />
              <CRMDataSection transaction={transaction} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesTransactionDetailPage;