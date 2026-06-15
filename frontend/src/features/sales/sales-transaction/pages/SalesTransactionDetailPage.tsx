import { PageTitle } from '@/components';
import { useNavigate } from 'react-router-dom';
import { TbArrowLeft } from 'react-icons/tb';
import { FaMotorcycle } from 'react-icons/fa6';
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
    <div className="space-y-6 p-8">
      {/* ── Header Section ──────────────────────────────────────────────────── */}
      <section className="space-y-4">
        {/* Back Button */}
        <button
          onClick={() => navigate('/sales/transaction')}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 hover:text-primary-600 transition-colors"
        >
          <TbArrowLeft size={18} />
          <span>กลับไปรายการธุรกรรม</span>
        </button>

        {/* Page Title */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-50 rounded-lg border border-primary-100 text-primary-500 shadow-sm">
            <FaMotorcycle size={22} />
          </div>
          <div>
            <PageTitle className="text-2xl font-bold text-gray-900">รายละเอียดธุรกรรมการขาย</PageTitle>
            <p className="text-sm text-gray-500 mt-1">Sales Transaction Detail</p>
          </div>
        </div>

        {/* Transaction ID Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-50 border border-primary-200 rounded-lg">
          <span className="text-sm font-medium text-gray-600">เลขที่เอกสาร:</span>
          <span className="text-lg font-bold text-primary-600">{transaction.invoice_no}</span>
        </div>
      </section>

      {/* ── Detail Sections Grid ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          <TransactionDataSection transaction={transaction} />
          <VehicleDataSection transaction={transaction} />
          <PremiumsDataSection transaction={transaction} />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <FinancialDataSection transaction={transaction} />
          <CRMDataSection transaction={transaction} />
        </div>
      </div>
    </div>
  );
};

export default SalesTransactionDetailPage;
