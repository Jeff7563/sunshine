import { useState } from 'react';
import Button from '@/components/forms/Button';
import VoidModal from '../modals/VoidModal';
import type { SalesDashboardCase } from '@/regionAPI/sl/pageHooks/sales-dashboard/types';

interface CaseRowActionsProps {
  item: SalesDashboardCase;
  onEdit: (item: SalesDashboardCase) => void;
  onCancel: (item: SalesDashboardCase, remark?: string) => void;
}

export const CaseRowActions = ({ item, onEdit, onCancel }: CaseRowActionsProps) => {
  const [isVoidModalOpen, setIsVoidModalOpen] = useState(false);

  return (
    <>
      <div className="flex flex-nowrap gap-1.5 justify-end items-center">
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => { e.stopPropagation(); onEdit(item); }}
          aria-label={`แก้ไขเคส ${item.contractNo}`}
          className="px-2.5"
        >
          แก้ไข
        </Button>
        <Button
          size="sm"
          variant="danger"
          onClick={(e) => { e.stopPropagation(); setIsVoidModalOpen(true); }}
          aria-label={`ยกเลิกเคส ${item.contractNo}`}
          className="px-2.5"
        >
          ยกเลิก
        </Button>
      </div>

      <VoidModal
        open={isVoidModalOpen}
        onClose={() => setIsVoidModalOpen(false)}
        onConfirm={(remark) => {
          setIsVoidModalOpen(false);
          onCancel(item, remark);
        }}
        docNo={item.invoiceNo || item.contractNo || String(item.id)}
        docType={item.documentType || 'รายการขาย'}
        requestedBy={(item as any).salesperson_code || 'ไม่ระบุ'}
      />
    </>
  );
};
