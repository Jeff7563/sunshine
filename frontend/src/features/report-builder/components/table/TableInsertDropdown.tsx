import { useState, type CSSProperties } from 'react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { LuLayoutGrid as LayoutGrid } from 'react-icons/lu';
import { activeButtonStyle, buttonStyle, inputStyle } from '../../pages/builderStyles';

const TABLE_PICKER_MAX_ROWS = 8;
const TABLE_PICKER_MAX_COLUMNS = 10;

interface TableInsertDropdownProps {
  onInsertTable: (rows: number, columns: number) => void;
}

const menuItemStyle: CSSProperties = {
  ...buttonStyle,
  width: '100%',
  justifyContent: 'flex-start',
};

const TableInsertDropdown = ({ onInsertTable }: TableInsertDropdownProps) => {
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
    setPickerRows(0);
    setPickerColumns(0);
  };

  const insertFromInputs = () => {
    const rows = Number(rowsInput);
    const columns = Number(columnsInput);
    if (!Number.isFinite(rows) || !Number.isFinite(columns)) {
      return;
    }
    insertTable(rows, columns);
  };

  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen}>
      <DropdownMenu.Trigger asChild>
        <button
          style={{ ...buttonStyle, minHeight: 36, minWidth: 130, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
          title="Insert Table"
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
            width: 296,
            border: '1px solid #aeb8c8',
            background: '#ffffff',
            boxShadow: '0 12px 28px rgba(15, 23, 42, 0.2)',
            padding: 8,
            display: 'grid',
            gap: 8,
            zIndex: 1400,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 600, color: '#1f2a37' }}>Insert Table</div>
          <div style={{ border: '1px solid #d2dbe8', background: '#fafbfe', padding: 6 }}>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${TABLE_PICKER_MAX_COLUMNS}, 1fr)`, gap: 3 }}>
              {Array.from({ length: TABLE_PICKER_MAX_ROWS * TABLE_PICKER_MAX_COLUMNS }).map((_, index) => {
                const row = Math.floor(index / TABLE_PICKER_MAX_COLUMNS) + 1;
                const column = (index % TABLE_PICKER_MAX_COLUMNS) + 1;
                const active = row <= pickerRows && column <= pickerColumns;

                return (
                  <button
                    key={`table-picker-${row}-${column}`}
                    type="button"
                    onMouseEnter={() => {
                      setPickerRows(row);
                      setPickerColumns(column);
                    }}
                    onFocus={() => {
                      setPickerRows(row);
                      setPickerColumns(column);
                    }}
                    onClick={() => insertTable(row, column)}
                    style={{
                      width: 23,
                      height: 22,
                      border: '1px solid #8f99aa',
                      background: active ? '#d9e6fb' : '#f7f7f7',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                    title={`${row} x ${column}`}
                  />
                );
              })}
            </div>
          </div>
          <div style={{ fontSize: 11, color: '#37485f' }}>
            {pickerRows > 0 && pickerColumns > 0 ? `${pickerRows} x ${pickerColumns} Table` : 'Select table size'}
          </div>

          <div style={{ borderTop: '1px solid #dde3ee', paddingTop: 8, display: 'grid', gap: 6 }}>
            <DropdownMenu.Item asChild>
              <button type="button" style={menuItemStyle} onClick={insertFromInputs}>Insert Table...</button>
            </DropdownMenu.Item>
            <DropdownMenu.Item asChild>
              <button type="button" style={menuItemStyle} onClick={() => insertTable(2, 2)}>Draw Table</button>
            </DropdownMenu.Item>
            <DropdownMenu.Item asChild>
              <button type="button" style={menuItemStyle} onClick={() => insertTable(8, 6)}>Excel Spreadsheet</button>
            </DropdownMenu.Item>
            <DropdownMenu.Sub>
              <DropdownMenu.SubTrigger asChild>
                <button type="button" style={{ ...menuItemStyle, justifyContent: 'space-between' }}>
                  Quick Tables
                  <span style={{ fontSize: 10 }}>▶</span>
                </button>
              </DropdownMenu.SubTrigger>
              <DropdownMenu.Portal>
                <DropdownMenu.SubContent
                  sideOffset={4}
                  alignOffset={-4}
                  style={{
                    minWidth: 180,
                    border: '1px solid #aeb8c8',
                    background: '#ffffff',
                    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.18)',
                    padding: 6,
                    display: 'grid',
                    gap: 4,
                    zIndex: 1450,
                  }}
                >
                  <DropdownMenu.Item asChild>
                    <button type="button" style={menuItemStyle} onClick={() => insertTable(5, 5)}>Classic Grid 5x5</button>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item asChild>
                    <button type="button" style={menuItemStyle} onClick={() => insertTable(4, 7)}>Invoice Wide 4x7</button>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item asChild>
                    <button type="button" style={menuItemStyle} onClick={() => insertTable(10, 4)}>Ledger Tall 10x4</button>
                  </DropdownMenu.Item>
                </DropdownMenu.SubContent>
              </DropdownMenu.Portal>
            </DropdownMenu.Sub>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input
              style={{ ...inputStyle, width: 72, padding: '4px 6px', fontSize: 11 }}
              type="number"
              min={1}
              value={rowsInput}
              onChange={(event) => setRowsInput(event.target.value)}
              placeholder="Rows"
              title="Rows"
            />
            <span style={{ fontSize: 11, color: '#526075' }}>x</span>
            <input
              style={{ ...inputStyle, width: 72, padding: '4px 6px', fontSize: 11 }}
              type="number"
              min={1}
              value={columnsInput}
              onChange={(event) => setColumnsInput(event.target.value)}
              placeholder="Cols"
              title="Columns"
            />
            <button style={activeButtonStyle} type="button" onClick={insertFromInputs}>Create</button>
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};

export default TableInsertDropdown;
