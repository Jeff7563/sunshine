import { PageTitle } from '@/components';
import { useNavigate } from 'react-router-dom';
import { TbArrowLeft, TbRefresh } from 'react-icons/tb';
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
    <div className="flex flex-col h-full bg-slate-50 relative overflow-hidden">
      {/* ── Sticky Header Section ────────────────────────────────────────────── */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 px-8 py-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/sales/transaction')}
              className="p-2 -ml-2 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-full transition-colors"
              title="กลับไปรายการธุรกรรม"
            >
              <TbArrowLeft size={24} />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary-50 rounded-lg border border-primary-100 text-primary-500 shadow-sm">
                <FaMotorcycle size={22} />
              </div>
              <div>
                <PageTitle className="text-xl font-bold text-gray-900">รายละเอียดธุรกรรมการขาย</PageTitle>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm font-medium text-gray-500">เลขที่เอกสาร:</span>
                  <span className="text-sm font-bold text-primary-600">{transaction.invoice_no}</span>
                </div>
              </div>
            </div>
          </div>

          <button 
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 rounded-xl font-medium shadow-sm transition-all active:scale-95"
          >
            <TbRefresh className="w-5 h-5" />
            รีเฟรชข้อมูล
          </button>
        </div>
      </div>

      {/* ── Scrollable Content ─────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-20">
          <div className="space-y-6">
            <TransactionDataSection transaction={transaction} />
            <VehicleDataSection vehicle={transaction.vehicle} />
            <PremiumsDataSection premiums={transaction.premiums} />
          </div>

          <div className="space-y-6">
            <FinancialDataSection 
              financial={transaction.financial} 
              downPayments={transaction.downPayments} 
              invoice={transaction.invoice} 
            />
            <CRMDataSection crm={transaction.crm} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesTransactionDetailPage;