import { useState, useEffect, type CSSProperties } from 'react';

const inputStyle: CSSProperties = {
  border: '1px solid #c4ccd8',
  borderRadius: 4,
  padding: '4px 8px',
  fontSize: 12,
  background: '#ffffff',
  outline: 'none',
  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
};

const inputStyleFocus: CSSProperties = {
  ...inputStyle,
  border: '1px solid #2f80ed',
  boxShadow: '0 0 0 2px rgba(47, 128, 237, 0.1)',
};

interface TableCellFormulaBarProps {
  disabled?: boolean;
}

interface ActiveCellInfo {
  elementId: string;
  row: number;
  col: number;
  value: string;
}

/**
 * Excel-style Formula Bar for table cells.
 * Provides two-way data binding between the toolbar input and the active cell.
 */
const TableCellFormulaBar = ({ disabled = false }: TableCellFormulaBarProps) => {
  const [activeCell, setActiveCell] = useState<ActiveCellInfo | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  // Listen for cell selection events from the canvas
  useEffect(() => {
    const handleCellSelect = (event: Event) => {
      const detail = (event as CustomEvent<{
        elementId: string;
        row: number;
        col: number;
        value: string;
      }>).detail;

      setActiveCell({
        elementId: detail.elementId,
        row: detail.row,
        col: detail.col,
        value: detail.value,
      });
      setInputValue(detail.value);
    };

    const handleCellEdit = (event: Event) => {
      const detail = (event as CustomEvent<{
        elementId: string;
        row: number;
        col: number;
        value: string;
      }>).detail;

      // Only process if this is for the currently active cell
      if (activeCell?.elementId === detail.elementId && activeCell?.row === detail.row && activeCell?.col === detail.col) {
        setActiveCell({
          elementId: detail.elementId,
          row: detail.row,
          col: detail.col,
          value: detail.value,
        });
        // Always update input when editing in cell (real-time sync)
        setInputValue(detail.value);
      }
    };

    const handleCellBlur = (event: Event) => {
      // When inline cell editor closes, sync the final value
      const detail = (event as CustomEvent<{
        elementId: string;
        row: number;
        col: number;
        value: string;
      }>).detail;

      setActiveCell({
        elementId: detail.elementId,
        row: detail.row,
        col: detail.col,
        value: detail.value,
      });
      setInputValue(detail.value);
    };

    const handleTableDeselect = () => {
      setActiveCell(null);
      setInputValue('');
    };

    window.addEventListener('report-builder-cell-selected', handleCellSelect);
    window.addEventListener('report-builder-cell-editing', handleCellEdit);
    window.addEventListener('report-builder-cell-blur', handleCellBlur);
    window.addEventListener('report-builder-table-deselected', handleTableDeselect);

    return () => {
      window.removeEventListener('report-builder-cell-selected', handleCellSelect);
      window.removeEventListener('report-builder-cell-editing', handleCellEdit);
      window.removeEventListener('report-builder-cell-blur', handleCellBlur);
      window.removeEventListener('report-builder-table-deselected', handleTableDeselect);
    };
  }, [isFocused, activeCell]);

  // Update cell value when input changes
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value;
    setInputValue(newValue);

    // Update local activeCell state to keep in sync
    if (activeCell) {
      setActiveCell({
        ...activeCell,
        value: newValue,
      });
    }

    // Dispatch update event to the canvas
    if (activeCell) {
      window.dispatchEvent(new CustomEvent('report-builder-cell-value-update', {
        detail: {
          elementId: activeCell.elementId,
          row: activeCell.row,
          col: activeCell.col,
          value: newValue,
        },
      }));
    }
  };

  // Handle Enter key to commit the value
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.currentTarget.blur();
    }
  };

  // Build cell reference label (e.g., "A1", "B2")
  const cellReference = activeCell
    ? `${String.fromCharCode(65 + activeCell.col)}${activeCell.row + 1}`
    : '';

  const displayStyle = isFocused ? inputStyleFocus : inputStyle;

  if (!activeCell && !disabled) {
    return null;
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        background: disabled ? '#f7f9fc' : 'transparent',
        padding: disabled ? '4px 8px' : 0,
        borderRadius: 4,
      }}
    >
      {/* Cell Reference (like Excel) */}
      {activeCell ? (
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: '#64748b',
            minWidth: 32,
            textAlign: 'center',
            fontFamily: 'Consolas, Monaco, monospace',
          }}
        >
          {cellReference}
        </span>
      ) : null}

      {/* Formula Bar Input */}
      <input
        type="text"
        disabled={disabled || !activeCell}
        value={inputValue}
        onChange={handleInputChange}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onKeyDown={handleKeyDown}
        placeholder={activeCell ? 'Cell value...' : 'Select a cell...'}
        style={{
          ...displayStyle,
          width: 180,
          height: 26,
          cursor: disabled ? 'not-allowed' : 'text',
        }}
        title="Edit the active cell's value (Press Enter to commit)"
      />
    </div>
  );
};

export default TableCellFormulaBar;
