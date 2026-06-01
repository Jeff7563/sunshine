import { useState } from 'react';
import type { ReportElement, ReportTableElement, ReportTableRowType } from '../types/schema';
import { TEXT_FONT_OPTIONS } from '../pages/builderOptions';
import { activeButtonStyle, buttonStyle, inputStyle } from '../pages/builderStyles';
import BorderPresetToolbar from './BorderPresetToolbar';
import TextStyleCheckboxes from './TextStyleCheckboxes';

interface SelectionTableControlsProps {
  selectedElement: ReportTableElement;
  fontSizeOptions: number[];
  updateSelectedElement: (patch: Partial<ReportElement>) => void;
  updateSelectedTableRows: (value: number) => void;
  updateSelectedTableColumns: (value: number) => void;
  resizeSelectedTableByStructure: (nextRows: number, nextColumns: number) => void;
  layoutMode?: 'compact' | 'full';
}

const SelectionTableControls = ({
  selectedElement,
  fontSizeOptions,
  updateSelectedElement,
  updateSelectedTableRows,
  updateSelectedTableColumns,
  resizeSelectedTableByStructure,
  layoutMode = 'compact',
}: SelectionTableControlsProps) => {
  const isFull = layoutMode === 'full';
  const [tableCellFillInput, setTableCellFillInput] = useState('#f67000');
  const [tableCellBoldInput, setTableCellBoldInput] = useState(false);
  const [tableCellItalicInput, setTableCellItalicInput] = useState(false);
  const [tableCellUnderlineInput, setTableCellUnderlineInput] = useState(false);
  const [tableCellTextAlignInput, setTableCellTextAlignInput] = useState<'left' | 'center' | 'right'>('left');
  const [tableCellVerticalAlignInput, setTableCellVerticalAlignInput] = useState<'top' | 'middle' | 'bottom'>('middle');

  const requestTableMerge = () => {
    window.dispatchEvent(new CustomEvent('report-builder-merge-table-selection'));
  };

  const requestTableUnmerge = () => {
    window.dispatchEvent(new CustomEvent('report-builder-unmerge-table-selection'));
  };

  const requestSetTableCellBold = (checked: boolean) => {
    window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-bold', { detail: checked }));
  };

  const requestSetTableCellItalic = (checked: boolean) => {
    window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-italic', { detail: checked }));
  };

  const requestSetTableCellUnderline = (checked: boolean) => {
    window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-underline', { detail: checked }));
  };

  const detailsStyle = {
    width: isFull ? '100%' : 'min(360px, 100%)',
    border: '1px solid #d7e0eb',
    borderRadius: 6,
    padding: '4px 6px',
    background: '#f8fafc',
  } as const;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 6, width: '100%', maxWidth: isFull ? '100%' : 760 }}>
      <select
        style={{ ...inputStyle, width: 132, padding: '4px 6px', fontSize: 11 }}
        value={selectedElement.fontFamily}
        onChange={(event) => updateSelectedElement({ fontFamily: event.target.value })}
        title="Font Family"
      >
        {TEXT_FONT_OPTIONS.map((font) => (
          <option key={font} value={font}>{font}</option>
        ))}
      </select>
      <input
        style={{ ...inputStyle, width: 62, padding: '4px 6px', fontSize: 11 }}
        type="number"
        min={1}
        value={selectedElement.fontSize}
        onChange={(event) => {
          const value = Number(event.target.value);
          if (Number.isFinite(value)) {
            updateSelectedElement({ fontSize: Math.max(1, value) });
          }
        }}
        placeholder="Size"
        title="Font Size"
      />
      <span style={{ fontSize: 11, color: '#526075' }}>Preset</span>
      <select
        style={{ ...inputStyle, width: 92, padding: '4px 6px', fontSize: 11 }}
        value=""
        onChange={(event) => {
          if (event.target.value) {
            const value = Number(event.target.value);
            if (Number.isFinite(value)) {
              updateSelectedElement({ fontSize: Math.max(1, value) });
            }
          }
        }}
        title="Font Size Preset"
      >
        <option value="">Preset</option>
        {fontSizeOptions.map((size) => (
          <option key={size} value={size}>{size}</option>
        ))}
      </select>
      <TextStyleCheckboxes
        bold={selectedElement.bold}
        italic={selectedElement.italic}
        underline={selectedElement.underline}
        onBoldChange={(checked) => updateSelectedElement({ bold: checked })}
        onItalicChange={(checked) => updateSelectedElement({ italic: checked })}
        onUnderlineChange={(checked) => updateSelectedElement({ underline: checked })}
      />
      <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#526075' }}>
        Color
        <input
          style={{ width: 28, height: 22, border: '1px solid #c4ccd8', padding: 0, background: 'transparent' }}
          type="color"
          value={selectedElement.color}
          onChange={(event) => updateSelectedElement({ color: event.target.value })}
        />
      </label>
      <details open={isFull} style={detailsStyle}>
        <summary style={{ cursor: 'pointer', fontSize: 11, color: '#334155' }}>Table Design</summary>
        <div style={{ display: 'grid', gap: 8, marginTop: 6 }}>
          <BorderPresetToolbar
            selectedPreset={selectedElement.borderPreset ?? 'all'}
            onSelect={(preset) => {
              updateSelectedElement({
                borderPreset: preset,
                borderMode: preset === 'all' ? 'full' : 'horizontal',
                strokeWidth: preset === 'none' ? 0 : Math.max(1, selectedElement.strokeWidth),
                strongHorizontalRules: [],
              });
            }}
          />
          <select
            style={inputStyle}
            value={selectedElement.borderLineStyle ?? 'solid'}
            onChange={(event) => updateSelectedElement({ borderLineStyle: event.target.value as 'solid' | 'dashed' | 'dotted' })}
          >
            <option value="solid">Line: Solid</option>
            <option value="dashed">Line: Dashed (เส้นปะ)</option>
            <option value="dotted">Line: Dotted (ไข่ปลา)</option>
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#445267' }}>
            <input
              type="checkbox"
              checked={selectedElement.repeatHeaderOnPrint ?? true}
              onChange={(event) => updateSelectedElement({ repeatHeaderOnPrint: event.target.checked })}
            />
            Repeat header on print
          </label>
          <button
            type="button"
            style={{ ...inputStyle, cursor: 'pointer' }}
            onClick={() => {
              const safeRows = Math.max(1, selectedElement.rows);
              const subtotalRow = Math.max(0, safeRows - 2);
              const totalRow = Math.max(0, safeRows - 1);
              const rowTypes: Record<string, ReportTableRowType> = {
                '0': 'header',
                [String(subtotalRow)]: 'subtotal',
                [String(totalRow)]: 'total',
              };

              updateSelectedElement({
                borderPreset: 'topThickBottom',
                borderMode: 'horizontal',
                showHeader: true,
                rowTypes,
                strongHorizontalRules: [0, subtotalRow, totalRow].filter((value, index, arr) => arr.indexOf(value) === index),
                strongRuleWidth: Math.max(2, selectedElement.strongRuleWidth ?? 2),
                repeatHeaderOnPrint: true,
              });
            }}
          >
            Apply Invoice Preset
          </button>
        </div>
      </details>
      <details open={isFull} style={detailsStyle}>
        <summary style={{ cursor: 'pointer', fontSize: 11, color: '#334155' }}>Table Structure</summary>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
          <input
            style={{ ...inputStyle, width: 70, padding: '4px 6px', fontSize: 11 }}
            type="number"
            min={1}
            value={selectedElement.rows}
            onChange={(event) => {
              const value = Number(event.target.value);
              if (Number.isFinite(value)) {
                updateSelectedTableRows(value);
              }
            }}
            title="Rows"
            placeholder="Rows"
          />
          <input
            style={{ ...inputStyle, width: 70, padding: '4px 6px', fontSize: 11 }}
            type="number"
            min={1}
            value={selectedElement.columns}
            onChange={(event) => {
              const value = Number(event.target.value);
              if (Number.isFinite(value)) {
                updateSelectedTableColumns(value);
              }
            }}
            title="Columns"
            placeholder="Cols"
          />
          <button
            style={buttonStyle}
            onClick={() => resizeSelectedTableByStructure(selectedElement.rows + 1, selectedElement.columns)}
            title="Add Row"
          >
            +Row
          </button>
          <button
            style={buttonStyle}
            onClick={() => resizeSelectedTableByStructure(selectedElement.rows, selectedElement.columns + 1)}
            title="Add Column"
          >
            +Col
          </button>
        </div>
      </details>
      <details open={isFull} style={detailsStyle}>
        <summary style={{ cursor: 'pointer', fontSize: 11, color: '#334155' }}>Table Cell</summary>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
          <button style={activeButtonStyle} onClick={requestTableMerge} title="Merge selected table cells">Merge</button>
          <button style={buttonStyle} onClick={requestTableUnmerge} title="Unmerge selected table cell">Unmerge</button>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#526075' }}>
            Cell
            <input
              style={{ width: 28, height: 22, border: '1px solid #c4ccd8', padding: 0, background: 'transparent' }}
              type="color"
              value={tableCellFillInput}
              onChange={(event) => {
                const color = event.target.value;
                setTableCellFillInput(color);
                window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-fill', { detail: color }));
              }}
              title="Selected Cell Fill Color"
            />
          </label>
          <TextStyleCheckboxes
            bold={tableCellBoldInput}
            italic={tableCellItalicInput}
            underline={tableCellUnderlineInput}
            onBoldChange={(checked) => {
              setTableCellBoldInput(checked);
              requestSetTableCellBold(checked);
            }}
            onItalicChange={(checked) => {
              setTableCellItalicInput(checked);
              requestSetTableCellItalic(checked);
            }}
            onUnderlineChange={(checked) => {
              setTableCellUnderlineInput(checked);
              requestSetTableCellUnderline(checked);
            }}
            containerStyle={{ marginLeft: 4 }}
          />
          <select
            style={{ ...inputStyle, width: 88, padding: '4px 6px', fontSize: 11 }}
            value={tableCellTextAlignInput}
            onChange={(event) => {
              const align = event.target.value as 'left' | 'center' | 'right';
              setTableCellTextAlignInput(align);
              window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-text-align', { detail: align }));
            }}
            title="Horizontal text alignment"
          >
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
          <select
            style={{ ...inputStyle, width: 88, padding: '4px 6px', fontSize: 11 }}
            value={tableCellVerticalAlignInput}
            onChange={(event) => {
              const align = event.target.value as 'top' | 'middle' | 'bottom';
              setTableCellVerticalAlignInput(align);
              window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-vertical-align', { detail: align }));
            }}
            title="Vertical text alignment"
          >
            <option value="top">Top</option>
            <option value="middle">Middle</option>
            <option value="bottom">Bottom</option>
          </select>
        </div>
      </details>
    </div>
  );
};

export default SelectionTableControls;
