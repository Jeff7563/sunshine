import { ColumnVisibilitySelector } from '@/components';
import { TABLE_SHELL_COLUMN_PICKER_BUTTON_CLASS } from './tableShellConstants';

interface ColumnPickerProps {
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

/** Column visibility picker styled for sales table-shell toolbars */
export function ColumnPicker({
  columns,
  visibleKeys,
  onChange,
  layout = 'triple',
  buttonClassName = TABLE_SHELL_COLUMN_PICKER_BUTTON_CLASS,
  rememberOptions,
}: ColumnPickerProps) {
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
