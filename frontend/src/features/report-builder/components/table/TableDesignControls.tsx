import { useState, type CSSProperties } from 'react';
import type { ReportTableElement, ReportTableRowType } from '@/regionAPI/report-builder/types/schema';
import { activeButtonStyle, buttonStyle, inputStyle } from '../../pages/builderStyles';
import BorderPresetToolbar from './BorderPresetToolbar';
import TextStyleCheckboxes from './TextStyleCheckboxes';

interface TableDesignControlsProps {
  selectedElement: ReportTableElement;
  fontSizeOptions: number[];
  updateSelectedElement: (patch: Partial<ReportTableElement>) => void;
  updateSelectedTableRows: (value: number) => void;
  updateSelectedTableColumns: (value: number) => void;
  resizeSelectedTableByStructure: (nextRows: number, nextColumns: number) => void;
}

const sectionStyle: CSSProperties = {
  border: '1px solid #d7e0eb',
  borderRadius: 6,
  padding: '8px 10px',
  background: '#f8fafc',
  marginTop: 8,
};

const sectionHeaderStyle: CSSProperties = {
  cursor: 'pointer',
  fontSize: 12,
  fontWeight: 600,
  color: '#334155',
  marginBottom: 8,
  userSelect: 'none',
};

const groupLabelStyle: CSSProperties = {
  fontSize: 11,
  color: '#526075',
  fontWeight: 500,
  marginBottom: 4,
};

const TableDesignControls = ({
  selectedElement,
  fontSizeOptions,
  updateSelectedElement,
  updateSelectedTableRows,
  updateSelectedTableColumns,
  resizeSelectedTableByStructure,
}: TableDesignControlsProps) => {
  // Cell formatting state
  const [cellFillInput, setCellFillInput] = useState('#f67000');
  const [cellBoldInput, setCellBoldInput] = useState(false);
  const [cellItalicInput, setCellItalicInput] = useState(false);
  const [cellUnderlineInput, setCellUnderlineInput] = useState(false);
  const [textAlignInput, setTextAlignInput] = useState<'left' | 'center' | 'right'>('left');
  const [verticalAlignInput, setVerticalAlignInput] = useState<'top' | 'middle' | 'bottom'>('middle');

  // Custom event dispatchers for cell operations
  const requestTableMerge = () => {
    window.dispatchEvent(new CustomEvent('report-builder-merge-table-selection'));
  };

  const requestTableUnmerge = () => {
    window.dispatchEvent(new CustomEvent('report-builder-unmerge-table-selection'));
  };

  const requestSetCellBold = (checked: boolean) => {
    window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-bold', { detail: checked }));
  };

  const requestSetCellItalic = (checked: boolean) => {
    window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-italic', { detail: checked }));
  };

  const requestSetCellUnderline = (checked: boolean) => {
    window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-underline', { detail: checked }));
  };

  const requestSetCellFill = (color: string) => {
    window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-fill', { detail: color }));
  };

  const requestSetTextAlign = (align: 'left' | 'center' | 'right') => {
    window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-text-align', { detail: align }));
  };

  const requestSetVerticalAlign = (align: 'top' | 'middle' | 'bottom') => {
    window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-vertical-align', { detail: align }));
  };

  // AutoFit to Contents handler
  const handleAutoFitContents = () => {
    window.dispatchEvent(new CustomEvent('report-builder-autofit-table-contents'));
    updateSelectedElement({ autoFitMode: 'contents' });
  };

  // Apply invoice preset
  const applyInvoicePreset = () => {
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
      stickyHeaderRows: 1,
    });
  };

  // Sort table data by column
  const handleSortColumn = (direction: 'asc' | 'desc') => {
    window.dispatchEvent(new CustomEvent('report-builder-sort-table-column', { detail: { direction, keepHeader: true } }));
  };

  // 9-Direction Alignment Grid Component
  const AlignmentGrid = () => {
    const alignments = [
      { label: '↖', h: 'left', v: 'top' },
      { label: '↑', h: 'center', v: 'top' },
      { label: '↗', h: 'right', v: 'top' },
      { label: '←', h: 'left', v: 'middle' },
      { label: '•', h: 'center', v: 'middle' },
      { label: '→', h: 'right', v: 'middle' },
      { label: '↙', h: 'left', v: 'bottom' },
      { label: '↓', h: 'center', v: 'bottom' },
      { label: '↘', h: 'right', v: 'bottom' },
    ];

    const gridButtonStyle: CSSProperties = {
      width: 28,
      height: 28,
      padding: 0,
      fontSize: 14,
      border: '1px solid #c4ccd8',
      background: '#ffffff',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    };

    const gridButtonActive: CSSProperties = {
      ...gridButtonStyle,
      background: '#2196f3',
      border: '1px solid #1976d2',
      color: '#ffffff',
    };

    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 28px)', gap: 2 }}>
        {alignments.map((align) => {
          const isActive = textAlignInput === align.h && verticalAlignInput === align.v;
          return (
            <button
              key={`${align.h}-${align.v}`}
              type="button"
              style={isActive ? gridButtonActive : gridButtonStyle}
              onClick={() => {
                setTextAlignInput(align.h as 'left' | 'center' | 'right');
                setVerticalAlignInput(align.v as 'top' | 'middle' | 'bottom');
                requestSetTextAlign(align.h as 'left' | 'center' | 'right');
                requestSetVerticalAlign(align.v as 'top' | 'middle' | 'bottom');
              }}
              title={`${align.v.toUpperCase()} - ${align.h.toUpperCase()}`}
            >
              {align.label}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 8, width: '100%' }}>
      {/* Font & Size Controls */}
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        <select
          style={{ ...inputStyle, width: 120, padding: '4px 6px', fontSize: 11 }}
          value={selectedElement.fontFamily}
          onChange={(event) => updateSelectedElement({ fontFamily: event.target.value })}
          title="Font Family"
        >
          <option value="Tahoma">Tahoma</option>
          <option value="Arial">Arial</option>
          <option value="Calibri">Calibri</option>
          <option value="Times New Roman">Times New Roman</option>
          <option value="Courier New">Courier New</option>
          <option value="Segoe UI">Segoe UI</option>
          <option value="TH Sarabun New">TH Sarabun New</option>
        </select>
        <input
          style={{ ...inputStyle, width: 60, padding: '4px 6px', fontSize: 11 }}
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
        <select
          style={{ ...inputStyle, width: 70, padding: '4px 6px', fontSize: 11 }}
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
            <option key={size} value={size}>{size} pt</option>
          ))}
        </select>
      </div>

      {/* Text Style Checkboxes */}
      <TextStyleCheckboxes
        bold={selectedElement.bold}
        italic={selectedElement.italic}
        underline={selectedElement.underline}
        onBoldChange={(checked) => updateSelectedElement({ bold: checked })}
        onItalicChange={(checked) => updateSelectedElement({ italic: checked })}
        onUnderlineChange={(checked) => updateSelectedElement({ underline: checked })}
      />

      {/* Color Pickers */}
      <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#526075' }}>
          Text
          <input
            style={{ width: 24, height: 22, border: '1px solid #c4ccd8', padding: 0, background: 'transparent' }}
            type="color"
            value={selectedElement.color}
            onChange={(event) => updateSelectedElement({ color: event.target.value })}
            title="Text Color"
          />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#526075' }}>
          Header
          <input
            style={{ width: 24, height: 22, border: '1px solid #c4ccd8', padding: 0, background: 'transparent' }}
            type="color"
            value={selectedElement.headerFill}
            onChange={(event) => updateSelectedElement({ headerFill: event.target.value })}
            title="Header Fill Color"
          />
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#526075' }}>
          Cell
          <input
            style={{ width: 24, height: 22, border: '1px solid #c4ccd8', padding: 0, background: 'transparent' }}
            type="color"
            value={selectedElement.cellFill}
            onChange={(event) => updateSelectedElement({ cellFill: event.target.value })}
            title="Cell Fill Color"
          />
        </label>
      </div>

      {/* Table Design Section */}
      <details open style={sectionStyle}>
        <summary style={sectionHeaderStyle}>🎨 Table Design</summary>
        <div style={{ display: 'grid', gap: 8 }}>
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
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <select
              style={{ ...inputStyle, flex: 1, padding: '4px 6px', fontSize: 11 }}
              value={selectedElement.borderLineStyle ?? 'solid'}
              onChange={(event) => updateSelectedElement({ borderLineStyle: event.target.value as any })}
            >
              <option value="solid">Solid Line</option>
              <option value="dashed">Dashed (เส้นปะ)</option>
              <option value="dotted">Dotted (ไข่ปลา)</option>
            </select>
            <input
              style={{ ...inputStyle, width: 50, padding: '4px 6px', fontSize: 11 }}
              type="number"
              min={0}
              max={10}
              value={selectedElement.strokeWidth}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (Number.isFinite(value)) {
                  updateSelectedElement({ strokeWidth: Math.max(0, value) });
                }
              }}
              title="Border Width"
            />
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#445267' }}>
              <input
                type="checkbox"
                checked={selectedElement.repeatHeaderOnPrint ?? true}
                onChange={(event) => updateSelectedElement({ repeatHeaderOnPrint: event.target.checked })}
              />
              Repeat header rows on print
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#445267' }}>
              <input
                type="checkbox"
                checked={selectedElement.showHeader ?? false}
                onChange={(event) => updateSelectedElement({ showHeader: event.target.checked })}
              />
              Show header row
            </label>
          </div>
          <button
            type="button"
            style={{ ...buttonStyle, width: '100%', textAlign: 'left' }}
            onClick={applyInvoicePreset}
          >
            📄 Apply Invoice Preset
          </button>
        </div>
      </details>

      {/* Table Structure Section */}
      <details open style={sectionStyle}>
        <summary style={sectionHeaderStyle}>📐 Table Structure</summary>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <input
              style={{ ...inputStyle, width: 60, padding: '4px 6px', fontSize: 11 }}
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
            />
            <span style={{ fontSize: 11, color: '#526075' }}>Rows</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <input
              style={{ ...inputStyle, width: 60, padding: '4px 6px', fontSize: 11 }}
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
            />
            <span style={{ fontSize: 11, color: '#526075' }}>Cols</span>
          </div>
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
          <button
            style={buttonStyle}
            onClick={handleAutoFitContents}
            title="AutoFit column widths to content"
          >
            AutoFit
          </button>
        </div>
      </details>

      {/* Table Cell Section */}
      <details open style={sectionStyle}>
        <summary style={sectionHeaderStyle}>🔲 Table Cell Operations</summary>
        <div style={{ marginTop: 8 }}>
          <div style={groupLabelStyle}>Merge & Split Cells</div>
          <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
            <button style={activeButtonStyle} onClick={requestTableMerge} title="Merge selected cells">
              Merge Cells
            </button>
            <button style={buttonStyle} onClick={requestTableUnmerge} title="Unmerge selected cell">
              Split Cell
            </button>
          </div>

          <div style={groupLabelStyle}>Cell Fill Color</div>
          <div style={{ display: 'flex', gap: 4, marginBottom: 8, alignItems: 'center' }}>
            <input
              style={{ width: 32, height: 28, border: '1px solid #c4ccd8', padding: 0, cursor: 'pointer' }}
              type="color"
              value={cellFillInput}
              onChange={(event) => {
                const color = event.target.value;
                setCellFillInput(color);
                requestSetCellFill(color);
              }}
              title="Selected Cell Fill Color"
            />
            <button
              style={{ ...buttonStyle, padding: '2px 8px', fontSize: 10 }}
              onClick={() => {
                setCellFillInput('#ffffff');
                requestSetCellFill('#ffffff');
              }}
            >
              Clear
            </button>
          </div>

          <div style={groupLabelStyle}>Cell Text Style</div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 8, alignItems: 'center' }}>
            <TextStyleCheckboxes
              bold={cellBoldInput}
              italic={cellItalicInput}
              underline={cellUnderlineInput}
              onBoldChange={(checked) => {
                setCellBoldInput(checked);
                requestSetCellBold(checked);
              }}
              onItalicChange={(checked) => {
                setCellItalicInput(checked);
                requestSetCellItalic(checked);
              }}
              onUnderlineChange={(checked) => {
                setCellUnderlineInput(checked);
                requestSetCellUnderline(checked);
              }}
            />
          </div>

          <div style={groupLabelStyle}>9-Direction Alignment</div>
          <div style={{ marginBottom: 8 }}>
            <AlignmentGrid />
          </div>

          <div style={groupLabelStyle}>Sort & Data</div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <button
              style={buttonStyle}
              onClick={() => handleSortColumn('asc')}
              title="Sort selected column A→Z"
            >
              Sort A→Z
            </button>
            <button
              style={buttonStyle}
              onClick={() => handleSortColumn('desc')}
              title="Sort selected column Z→A"
            >
              Sort Z→A
            </button>
          </div>
        </div>
      </details>

      {/* Formulas Section - Future Enhancement */}
      <details style={sectionStyle}>
        <summary style={sectionHeaderStyle}>📊 Formulas (Coming Soon)</summary>
        <div style={{ marginTop: 8, fontSize: 11, color: '#64748b' }}>
          <div style={{ marginBottom: 4 }}>Supported formulas:</div>
          <div style={{ fontFamily: 'monospace', marginLeft: 8 }}>
            <div>=SUM(ABOVE)</div>
            <div>=SUM(LEFT)</div>
            <div>=AVERAGE(ABOVE)</div>
            <div>=COUNT(ABOVE)</div>
          </div>
        </div>
      </details>
    </div>
  );
};

export default TableDesignControls;
