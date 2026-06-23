import { useState, type CSSProperties } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { LuLayoutGrid as LayoutGrid } from 'react-icons/lu';
import { buttonStyle, inputStyle } from '../../pages/builderStyles';

const TABLE_PICKER_MAX_ROWS = 10;
const TABLE_PICKER_MAX_COLUMNS = 12;

interface TableGridPickerProps {
  onInsertTable: (rows: number, columns: number) => void;
  onPreviewChange?: (rows: number, columns: number) => void;
  onPreviewEnd?: () => void;
}

const menuItemStyle: CSSProperties = {
  ...buttonStyle,
  width: '100%',
  justifyContent: 'flex-start',
  textAlign: 'left',
};

const gridCellStyle: CSSProperties = {
  width: 20,
  height: 18,
  borderStyle: 'solid',
  borderWidth: 1,
  borderColor: '#bdc3c7',
  background: '#ffffff',
  cursor: 'pointer',
  padding: 0,
  margin: 0,
  transition: 'background 0.1s ease',
};

const gridCellStyleHovered: CSSProperties = {
  ...gridCellStyle,
  background: '#2196f3',
  borderColor: '#1976d2',
};

const sizeLabelStyle: CSSProperties = {
  fontSize: 12,
  fontWeight: 500,
  color: '#334155',
  textAlign: 'center',
  marginTop: 8,
  minHeight: 18,
};

const TableGridPicker = ({
  onInsertTable,
  onPreviewChange,
  onPreviewEnd,
}: TableGridPickerProps) => {
  const [rowsInput, setRowsInput] = useState('4');
  const [columnsInput, setColumnsInput] = useState('4');
  const [pickerRows, setPickerRows] = useState(0);
  const [pickerColumns, setPickerColumns] = useState(0);
  const [open, setOpen] = useState(false);

  const insertTable = (rows: number, columns: number) => {
    const safeRows = Math.max(1, Math.round(rows));
    const safeColumns = Math.max(1, Math.round(columns));
    onInsertTable(safeRows, safeColumns);
    setRowsInput(String(safeRows));
    setColumnsInput(String(safeColumns));
    setOpen(false);
    resetPicker();
  };

  const resetPicker = () => {
    setPickerRows(0);
    setPickerColumns(0);
    onPreviewEnd?.();
  };

  const handlePickerHover = (row: number, col: number) => {
    setPickerRows(row);
    setPickerColumns(col);
    onPreviewChange?.(row, col);
  };

  const handlePickerLeave = () => {
    resetPicker();
  };

  const insertFromInputs = () => {
    const rows = Number(rowsInput);
    const columns = Number(columnsInput);
    if (!Number.isFinite(rows) || !Number.isFinite(columns)) {
      return;
    }
    insertTable(rows, columns);
  };

  const insertQuickPreset = (rows: number, columns: number) => {
    insertTable(rows, columns);
  };

  const currentSizeLabel = pickerRows > 0 && pickerColumns > 0
    ? `${pickerRows} × ${pickerColumns} Table`
    : 'Select table size';

  return (
    <DropdownMenu.Root open={open} onOpenChange={(nextOpen) => {
      setOpen(nextOpen);
      if (!nextOpen) {
        resetPicker();
      }
    }}>
      <DropdownMenu.Trigger asChild>
        <button
          style={{ ...buttonStyle, minHeight: 36, minWidth: 140, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
          title="Insert Table (Word-style grid picker with live preview)"
          type="button"
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <LayoutGrid size={14} />
            Table
          </span>
          <span style={{ fontSize: 10 }}>▼</span>
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          style={{
            width: 340,
            border: '1px solid #aeb8c8',
            background: '#ffffff',
            borderRadius: 8,
            boxShadow: '0 12px 28px rgba(15, 23, 42, 0.2)',
            padding: 12,
            display: 'grid',
            gap: 12,
            zIndex: 1400,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 600, color: '#1f2a37', paddingBottom: 4, borderBottom: '1px solid #e2e8f0' }}>
            Insert Table
          </div>

          {/* Word-style Grid Picker with Live Preview */}
          <div
            style={{
              border: '1px solid #d2dbe8',
              background: '#fafbfe',
              padding: 10,
              borderRadius: 6,
            }}
            onMouseLeave={handlePickerLeave}
          >
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${TABLE_PICKER_MAX_COLUMNS}, 20px)`, gap: 1 }}>
              {Array.from({ length: TABLE_PICKER_MAX_ROWS * TABLE_PICKER_MAX_COLUMNS }).map((_, index) => {
                const row = Math.floor(index / TABLE_PICKER_MAX_COLUMNS) + 1;
                const col = (index % TABLE_PICKER_MAX_COLUMNS) + 1;
                const isActive = row <= pickerRows && col <= pickerColumns;

                return (
                  <button
                    key={`table-picker-${row}-${col}`}
                    type="button"
                    onMouseEnter={() => handlePickerHover(row, col)}
                    onClick={() => insertTable(row, col)}
                    style={isActive ? gridCellStyleHovered : gridCellStyle}
                    title={`${row} × ${col} table`}
                  />
                );
              })}
            </div>
            <div style={sizeLabelStyle}>
              {currentSizeLabel}
            </div>
          </div>

          {/* Quick Table Presets */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6 }}>
              Quick Presets
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <button
                type="button"
                style={menuItemStyle}
                onClick={() => insertQuickPreset(3, 3)}
              >
                3 × 3 Small
              </button>
              <button
                type="button"
                style={menuItemStyle}
                onClick={() => insertQuickPreset(4, 4)}
              >
                4 × 4 Medium
              </button>
              <button
                type="button"
                style={menuItemStyle}
                onClick={() => insertQuickPreset(5, 6)}
              >
                5 × 6 Wide
              </button>
              <button
                type="button"
                style={menuItemStyle}
                onClick={() => insertQuickPreset(8, 4)}
              >
                8 × 4 Tall
              </button>
            </div>
          </div>

          {/* Manual Entry */}
          <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6 }}>
              Custom Size
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                style={{ ...inputStyle, width: 70, padding: '4px 8px', fontSize: 11 }}
                type="number"
                min={1}
                max={50}
                value={rowsInput}
                onChange={(event) => setRowsInput(event.target.value)}
                placeholder="Rows"
                title="Number of rows"
              />
              <span style={{ fontSize: 12, color: '#526075' }}>×</span>
              <input
                style={{ ...inputStyle, width: 70, padding: '4px 8px', fontSize: 11 }}
                type="number"
                min={1}
                max={50}
                value={columnsInput}
                onChange={(event) => setColumnsInput(event.target.value)}
                placeholder="Cols"
                title="Number of columns"
              />
              <button
                style={{ ...buttonStyle, padding: '4px 12px', fontSize: 11 }}
                type="button"
                onClick={insertFromInputs}
              >
                Insert
              </button>
            </div>
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};

export default TableGridPicker;
