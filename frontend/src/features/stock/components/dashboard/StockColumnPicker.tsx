import { ColumnVisibilitySelector } from '@/components';
import { STOCK_COLUMN_PICKER_BUTTON_CLASS } from './stockTableConstants';

interface StockColumnPickerProps {
  columns: { key?: string; header: React.ReactNode }[];
  visibleKeys: string[];
  onChange: (keys: string[]) => void;
  layout?: 'list' | 'triple';
  buttonClassName?: string;
  rememberOptions?: {
    enabled: boolean;
    onChange: (next: boolean) => void;
    label?: string;
    description?: string;
  };
}

/** Column visibility picker styled for stock history toolbars */
export function StockColumnPicker({
  columns,
  visibleKeys,
  onChange,
  layout = 'triple',
  buttonClassName = STOCK_COLUMN_PICKER_BUTTON_CLASS,
  rememberOptions,
}: StockColumnPickerProps) {
  return (
    <ColumnVisibilitySelector
      layout={layout}
      columns={columns}
      visibleKeys={visibleKeys}
      onChange={onChange}
      buttonClassName={buttonClassName}
      rememberOptions={rememberOptions}
    />
  );
}
