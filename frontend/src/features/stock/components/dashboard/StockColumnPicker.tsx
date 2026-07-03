import { ColumnVisibilitySelector } from '@/components';
import { STOCK_COLUMN_PICKER_BUTTON_CLASS } from './stockTableConstants';

interface StockColumnPickerProps {
  columns: { key?: string; header: React.ReactNode }[];
  visibleKeys: string[];
  onChange: (keys: string[]) => void;
  layout?: 'list' | 'triple';
  buttonClassName?: string;
}

/** Column visibility picker styled for stock history toolbars */
export function StockColumnPicker({
  columns,
  visibleKeys,
  onChange,
  layout = 'triple',
  buttonClassName = STOCK_COLUMN_PICKER_BUTTON_CLASS,
}: StockColumnPickerProps) {
  return (
    <ColumnVisibilitySelector
      layout={layout}
      columns={columns}
      visibleKeys={visibleKeys}
      onChange={onChange}
      buttonClassName={buttonClassName}
    />
  );
}
