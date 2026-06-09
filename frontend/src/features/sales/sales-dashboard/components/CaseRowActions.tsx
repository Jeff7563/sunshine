import Button from '@/components/forms/Button';
import type { SalesDashboardCase } from '../types';

interface CaseRowActionsProps {
  item: SalesDashboardCase;
  onEdit: (item: SalesDashboardCase) => void;
  onCancel: (item: SalesDashboardCase) => void;
}

export const CaseRowActions = ({ item, onEdit, onCancel }: CaseRowActionsProps) => {
  return (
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
        onClick={(e) => { e.stopPropagation(); onCancel(item); }}
        aria-label={`ยกเลิกเคส ${item.contractNo}`}
        className="px-2.5"
      >
        ยกเลิก
      </Button>
    </div>
  );
};
