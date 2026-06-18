import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { TbX, TbPrinter } from 'react-icons/tb';
import { FaMotorcycle } from 'react-icons/fa6';
import type { SalesTransaction } from '../types';
import { mockTransaction } from '../mocks/mockTransactions';
import {
  TransactionDataSection,
  VehicleDataSection,
  PremiumsDataSection,
  FinancialDataSection,
  CRMDataSection,
} from './TransactionDetailSections';

interface SalesTransactionDetailModalProps {
  transactionId: string | null;
  onClose: () => void;
}

export const SalesTransactionDetailModal: React.FC<SalesTransactionDetailModalProps> = ({
  transactionId,
  onClose,
}) => {
  const [transaction, setTransaction] = useState<SalesTransaction | null>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (transactionId) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [transactionId, onClose]);

  // Fetch transaction data
  useEffect(() => {
    if (transactionId) {
      // In a real app, fetch from API
      setTransaction(mockTransaction);
    } else {
      setTransaction(null);
    }
  }, [transactionId]);

  if (!transactionId || !transaction) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4 sm:p-6 md:p-8">
      <div 
        className="bg-slate-50 w-full max-w-5xl max-h-full rounded-[2rem] shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 md:px-8 md:py-6 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-primary-50 text-primary-600 rounded-xl">
              <FaMotorcycle size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800 tracking-tight">รายละเอียดธุรกรรมการขาย</h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-sm font-medium text-slate-500">เลขที่เอกสาร:</span>
                <span className="text-sm font-bold text-primary-600">{transaction.invoice_no}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="p-2.5 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
              title="พิมพ์เอกสาร"
            >
              <TbPrinter size={22} />
            </button>
            <div className="w-px h-6 bg-slate-200 mx-1"></div>
            <button
              onClick={onClose}
              className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
            >
              <TbX size={24} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar flex-1">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 md:p-8 shadow-sm">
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
    </div>,
    document.body
  );
};
