import { useState } from 'react';
import type { ReportElement, ReportTableElement, ReportTableRowType } from '@/regionAPI/report-builder/types/schema';
import { TEXT_FONT_OPTIONS } from '../../pages/builderOptions';
import { activeButtonStyle, buttonStyle, inputStyle } from '../../pages/builderStyles';
import BorderPresetToolbar from '../table/BorderPresetToolbar';
import TextStyleCheckboxes from '../table/TextStyleCheckboxes';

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

  // --- MS Word Office Ribbon Styles ---
  const ribbonContainerStyle = {
    display: 'flex',
    flexDirection: 'column' as const,
    width: '100%',
    maxWidth: isFull ? '100%' : 920,
    background: '#f3f2f1', // สีพื้นหลังแถบเครื่องมือของ Office
    border: '1px solid #d2d0ce',
    borderRadius: 4,
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, sans-serif',
    padding: '4px 8px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
  };

  const ribbonRowStyle = {
    display: 'flex',
    flexWrap: 'wrap' as const,
    alignItems: 'center',
    gap: 12,
    padding: '6px 0',
  };

  const sectionGroupStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    height: '100%',
  };

  const sectionLabelStyle = {
    fontSize: 10,
    color: '#605e5c',
    textAlign: 'center' as const,
    marginTop: 2,
    display: 'block',
    userSelect: 'none' as const,
  };

  const dividerStyle = {
    width: 1,
    height: 28,
    background: '#ced4da',
    margin: '0 4px',
    alignSelf: 'center',
  };

  const wordInputStyle = {
    ...inputStyle,
    background: '#ffffff',
    border: '1px solid #a19f9d',
    borderRadius: 2,
    height: 24,
    fontSize: 12,
    padding: '2px 6px',
    color: '#323130',
    outline: 'none',
  };

  const wordButtonStyle = {
    ...buttonStyle,
    background: '#ffffff',
    border: '1px solid #8a8886',
    borderRadius: 2,
    height: 24,
    padding: '0 8px',
    fontSize: 11,
    color: '#323130',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  };

  const wordActiveButtonStyle = {
    ...activeButtonStyle,
    ...wordButtonStyle,
    background: '#c8d8f0', // สีเวลาเลือกฟังก์ชันใน Word
    borderColor: '#2b579a', // สีน้ำเงินสไตล์เอกลักษณ์ของ Word
    color: '#2b579a',
    fontWeight: 600,
  };

  const inlineLabelStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    fontSize: 11,
    color: '#323130',
  };

  return (
    <div style={ribbonContainerStyle}>
      {/* ส่วนที่ 1: Text & Font Formatting (ริบบอนแถวบน) */}
      <div style={{ ...ribbonRowStyle, borderBottom: '1px solid #e1dfdd', paddingBottom: 8 }}>
        
        {/* กลุ่ม Font */}
        <div>
          <div style={sectionGroupStyle}>
            <select
              style={{ ...wordInputStyle, width: 140 }}
              value={selectedElement.fontFamily}
              onChange={(event) => updateSelectedElement({ fontFamily: event.target.value })}
              title="Font Family"
            >
              {TEXT_FONT_OPTIONS.map((font) => (
                <option key={font} value={font}>{font}</option>
              ))}
            </select>

            <input
              style={{ ...wordInputStyle, width: 55 }}
              type="number"
              min={1}
              value={selectedElement.fontSize}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (Number.isFinite(value)) {
                  updateSelectedElement({ fontSize: Math.max(1, value) });
                }
              }}
              title="Font Size"
            />

            <select
              style={{ ...wordInputStyle, width: 75 }}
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
          </div>
          <span style={sectionLabelStyle}>Font</span>
        </div>

        <div style={dividerStyle} />

        {/* กลุ่ม TextStyle & Color */}
        <div>
          <div style={sectionGroupStyle}>
            <TextStyleCheckboxes
              bold={selectedElement.bold}
              italic={selectedElement.italic}
              underline={selectedElement.underline}
              onBoldChange={(checked) => updateSelectedElement({ bold: checked })}
              onItalicChange={(checked) => updateSelectedElement({ italic: checked })}
              onUnderlineChange={(checked) => updateSelectedElement({ underline: checked })}
            />

            <label style={{ ...inlineLabelStyle, marginLeft: 6 }}>
              <span title="Font Color" style={{ borderBottom: `3px solid ${selectedElement.color || '#000'}`, paddingBottom: 1, fontWeight: 'bold' }}>A</span>
              <input
                style={{ width: 22, height: 20, border: 'none', padding: 0, background: 'transparent', cursor: 'pointer' }}
                type="color"
                value={selectedElement.color}
                onChange={(event) => updateSelectedElement({ color: event.target.value })}
              />
            </label>
          </div>
          <span style={sectionLabelStyle}>Format</span>
        </div>

        <div style={dividerStyle} />

        {/* กลุ่ม Quick Presets */}
        <div>
          <div style={sectionGroupStyle}>
            <button
              type="button"
              style={{ ...wordButtonStyle, color: '#2b579a', fontWeight: 'bold', borderColor: '#2b579a' }}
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
              📄 Apply Invoice Style
            </button>
            <label style={{ ...inlineLabelStyle, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={selectedElement.repeatHeaderOnPrint ?? true}
                onChange={(event) => updateSelectedElement({ repeatHeaderOnPrint: event.target.checked })}
              />
              Repeat Header
            </label>
          </div>
          <span style={sectionLabelStyle}>Table Styles</span>
        </div>
      </div>

      {/* ส่วนที่ 2: Table Tools (ริบบอนแถวล่าง - Layout & Cells) */}
      <div style={ribbonRowStyle}>
        
        {/* กลุ่ม Table Structure */}
        <div>
          <div style={sectionGroupStyle}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <label style={inlineLabelStyle}>
                Rows: 
                <input
                  style={{ ...wordInputStyle, width: 45 }}
                  type="number"
                  min={1}
                  value={selectedElement.rows}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    if (Number.isFinite(value)) {
                      updateSelectedTableRows(value);
                    }
                  }}
                />
              </label>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <label style={inlineLabelStyle}>
                Cols: 
                <input
                  style={{ ...wordInputStyle, width: 45 }}
                  type="number"
                  min={1}
                  value={selectedElement.columns}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    if (Number.isFinite(value)) {
                      updateSelectedTableColumns(value);
                    }
                  }}
                />
              </label>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginLeft: 4 }}>
              <button style={{ ...wordButtonStyle, height: 18, fontSize: 10 }} onClick={() => resizeSelectedTableByStructure(selectedElement.rows + 1, selectedElement.columns)}>+ Row</button>
              <button style={{ ...wordButtonStyle, height: 18, fontSize: 10 }} onClick={() => resizeSelectedTableByStructure(selectedElement.rows, selectedElement.columns + 1)}>+ Col</button>
            </div>
          </div>
          <span style={sectionLabelStyle}>Rows & Columns</span>
        </div>

        <div style={dividerStyle} />

        {/* กลุ่ม Merge Cells */}
        <div>
          <div style={sectionGroupStyle}>
            <button style={wordActiveButtonStyle} onClick={requestTableMerge} title="Merge selected cells">⊞ Merge Cells</button>
            <button style={wordButtonStyle} onClick={requestTableUnmerge} title="Unmerge selected cells">⊪ Split Cells</button>
          </div>
          <span style={sectionLabelStyle}>Merge</span>
        </div>

        <div style={dividerStyle} />

        {/* กลุ่ม Borders & Shading */}
        <div>
          <div style={sectionGroupStyle}>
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
              style={{ ...wordInputStyle, width: 110 }}
              value={selectedElement.borderLineStyle ?? 'solid'}
              onChange={(event) => updateSelectedElement({ borderLineStyle: event.target.value as 'solid' | 'dashed' | 'dotted' })}
            >
              <option value="solid">─ Solid Line</option>
              <option value="dashed">--- Dashed</option>
              <option value="dotted">... Dotted</option>
            </select>

            <label style={{ ...inlineLabelStyle, marginLeft: 4 }}>
              🎨 Shading
              <input
                style={{ width: 22, height: 20, border: '1px solid #a19f9d', padding: 0, background: 'transparent', cursor: 'pointer' }}
                type="color"
                value={tableCellFillInput}
                onChange={(event) => {
                  const color = event.target.value;
                  setTableCellFillInput(color);
                  window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-fill', { detail: color }));
                }}
              />
            </label>
          </div>
          <span style={sectionLabelStyle}>Borders & Shading</span>
        </div>

        <div style={dividerStyle} />

        {/* กลุ่ม Alignment ในช่องตาราง */}
        <div>
          <div style={sectionGroupStyle}>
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
            />

            <select
              style={{ ...wordInputStyle, width: 85 }}
              value={tableCellTextAlignInput}
              onChange={(event) => {
                const align = event.target.value as 'left' | 'center' | 'right';
                setTableCellTextAlignInput(align);
                window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-text-align', { detail: align }));
              }}
            >
              <option value="left">Align Left</option>
              <option value="center">Center</option>
              <option value="right">Align Right</option>
            </select>

            <select
              style={{ ...wordInputStyle, width: 85 }}
              value={tableCellVerticalAlignInput}
              onChange={(event) => {
                const align = event.target.value as 'top' | 'middle' | 'bottom';
                setTableCellVerticalAlignInput(align);
                window.dispatchEvent(new CustomEvent('report-builder-set-table-cell-vertical-align', { detail: align }));
              }}
            >
              <option value="top">Top</option>
              <option value="middle">Center Vert</option>
              <option value="bottom">Bottom</option>
            </select>
          </div>
          <span style={sectionLabelStyle}>Alignment</span>
        </div>

      </div>
    </div>
  );
};

export default SelectionTableControls;