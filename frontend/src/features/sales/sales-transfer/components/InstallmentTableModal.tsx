import React from 'react';
import { TbX, TbTable } from 'react-icons/tb';
import Button from '@/components/forms/Button';
import DashboardMainTable, { ColumnDefinition } from '@/components/data-display/DashboardMainTable';

interface InstallmentTableModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallmentTableModal: React.FC<InstallmentTableModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  // Data array
  const mockInstallments: any[] = [];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-6xl bg-white rounded-2xl shadow-xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Content (Table) */}
        <div className="flex-1 overflow-auto bg-white">
          <DashboardMainTable
            title="ตารางสัญญา"
            containerClassName="bg-white w-full h-full flex flex-col"
            headerActions={
              <button 
                onClick={onClose}
                className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
                title="Close"
              >
                <TbX size={20} />
              </button>
            }
            icon={TbTable}
            columns={[
              { header: 'งวดที่', key: 'period', align: 'center', sortable: true },
              { header: 'วันดิว', key: 'dueDate', sortable: true },
              { header: 'ค่างวดรวม', key: 'totalAmount', align: 'right', sortable: true },
              { header: '%Vat', key: 'vatPercent', align: 'right', sortable: true },
              { header: 'มูลค่างวดนี้', key: 'amount', align: 'right', sortable: true },
              { header: 'ภาษีงวดนี้', key: 'vat', align: 'right', sortable: true },
              { header: 'ชำระแล้ว', key: 'paidAmount', align: 'right', sortable: true },
              { header: 'วันที่ชำระ', key: 'paidDate', sortable: true },
              { header: 'เลขที่ใบกำกับ', key: 'invoiceNo', sortable: true },
              { header: 'วันที่ใบกำกับ', key: 'invoiceDate', sortable: true },
            ]}
            data={mockInstallments}
          />
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};
