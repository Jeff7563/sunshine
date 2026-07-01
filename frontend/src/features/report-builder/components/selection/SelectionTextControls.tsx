import {
  LuAlignJustify as AlignJustify,
  LuArrowDownAZ as ArrowDownAZ,
  LuIndentDecrease as IndentDecrease,
  LuIndentIncrease as IndentIncrease,
  LuList as List,
  LuListOrdered as ListOrdered,
  LuPilcrow as Pilcrow,
} from 'react-icons/lu';
import type { ReportElement, ReportTextElement, ReportTextListType } from '@/regionAPI/report-builder/types/schema';
import { activeButtonStyle, iconButtonStyle, inputStyle } from '../../pages/builderStyles';
import { TEXT_FONT_OPTIONS } from '../../pages/builderOptions';
import TextStyleCheckboxes from '../table/TextStyleCheckboxes';

interface SelectionTextControlsProps {
  selectedElement: ReportTextElement;
  fontSizeOptions: number[];
  updateSelectedElement: (patch: Partial<ReportElement>) => void;
  setTextListType: (listType: ReportTextListType) => void;
  nudgeTextIndent: (delta: number) => void;
  nudgeTextLineHeight: (delta: number) => void;
  sortSelectedTextLines: () => void;
}

const SelectionTextControls = ({
  selectedElement,
  fontSizeOptions,
  updateSelectedElement,
  setTextListType,
  nudgeTextIndent,
  nudgeTextLineHeight,
  sortSelectedTextLines,
}: SelectionTextControlsProps) => (
  <>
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
    <select
      style={{ ...inputStyle, width: 92, padding: '4px 6px', fontSize: 11 }}
      value={selectedElement.textAlign ?? 'left'}
      onChange={(event) => updateSelectedElement({ textAlign: event.target.value as 'left' | 'center' | 'right' | 'justify' })}
    >
      <option value="left">Left</option>
      <option value="center">Center</option>
      <option value="right">Right</option>
      <option value="justify">Justify</option>
    </select>
    <select
      style={{ ...inputStyle, width: 92, padding: '4px 6px', fontSize: 11 }}
      value={selectedElement.verticalAlign ?? 'top'}
      onChange={(event) => updateSelectedElement({ verticalAlign: event.target.value as 'top' | 'middle' | 'bottom' })}
    >
      <option value="top">Top</option>
      <option value="middle">Middle</option>
      <option value="bottom">Bottom</option>
    </select>
    <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#526075' }}>
      Color
      <input
        style={{ width: 28, height: 22, border: '1px solid #c4ccd8', padding: 0, background: 'transparent' }}
        type="color"
        value={selectedElement.color}
        onChange={(event) => updateSelectedElement({ color: event.target.value })}
      />
    </label>
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', padding: '4px 6px', border: '1px solid #d7e0eb', background: '#f8fafc' }}>
      <button
        style={(selectedElement.listType ?? 'none') === 'bullet' ? activeButtonStyle : iconButtonStyle}
        onClick={() => setTextListType((selectedElement.listType ?? 'none') === 'bullet' ? 'none' : 'bullet')}
        title="Bulleted List"
        aria-label="Bulleted List"
      >
        <List size={14} />
      </button>
      <button
        style={(selectedElement.listType ?? 'none') === 'number' ? activeButtonStyle : iconButtonStyle}
        onClick={() => setTextListType((selectedElement.listType ?? 'none') === 'number' ? 'none' : 'number')}
        title="Numbered List"
        aria-label="Numbered List"
      >
        <ListOrdered size={14} />
      </button>
      <button
        style={(selectedElement.listType ?? 'none') === 'check-unchecked' ? activeButtonStyle : iconButtonStyle}
        onClick={() => setTextListType((selectedElement.listType ?? 'none') === 'check-unchecked' ? 'none' : 'check-unchecked')}
        title="Checklist Unchecked"
        aria-label="Checklist Unchecked"
      >
        <span style={{ fontSize: 11, lineHeight: 1 }}>[ ]</span>
      </button>
      <button
        style={((selectedElement.listType ?? 'none') === 'check-checked' || (selectedElement.listType ?? 'none') === 'check') ? activeButtonStyle : iconButtonStyle}
        onClick={() => setTextListType(((selectedElement.listType ?? 'none') === 'check-checked' || (selectedElement.listType ?? 'none') === 'check') ? 'none' : 'check-checked')}
        title="Checklist Checked"
        aria-label="Checklist Checked"
      >
        <span style={{ fontSize: 11, lineHeight: 1 }}>[x]</span>
      </button>
      <button style={iconButtonStyle} onClick={() => nudgeTextIndent(-1)} title="Decrease Indent" aria-label="Decrease Indent">
        <IndentDecrease size={14} />
      </button>
      <button style={iconButtonStyle} onClick={() => nudgeTextIndent(1)} title="Increase Indent" aria-label="Increase Indent">
        <IndentIncrease size={14} />
      </button>
      <button style={iconButtonStyle} onClick={() => nudgeTextLineHeight(-0.1)} title="Line Spacing Down" aria-label="Line Spacing Down">
        <AlignJustify size={14} />
      </button>
      <button style={iconButtonStyle} onClick={() => nudgeTextLineHeight(0.1)} title="Line Spacing Up" aria-label="Line Spacing Up">
        <AlignJustify size={14} />
      </button>
      <button style={iconButtonStyle} onClick={sortSelectedTextLines} title="Sort Lines" aria-label="Sort Lines">
        <ArrowDownAZ size={14} />
      </button>
      <button
        style={selectedElement.showParagraphMarks ? activeButtonStyle : iconButtonStyle}
        onClick={() => updateSelectedElement({ showParagraphMarks: !(selectedElement.showParagraphMarks ?? false) })}
        title="Paragraph Marks"
        aria-label="Paragraph Marks"
      >
        <Pilcrow size={14} />
      </button>
      <input
        style={{ ...inputStyle, width: 64, padding: '4px 6px', fontSize: 11 }}
        type="number"
        value={selectedElement.padding ?? 0}
        onChange={(event) => {
          const value = Number(event.target.value);
          if (Number.isFinite(value)) {
            updateSelectedElement({ padding: value });
          }
        }}
        placeholder="Pad"
        title="Padding"
      />
      <input
        style={{ ...inputStyle, width: 64, padding: '4px 6px', fontSize: 11 }}
        type="number"
        step="0.1"
        value={selectedElement.lineHeight ?? 1.3}
        onChange={(event) => {
          const value = Number(event.target.value);
          if (Number.isFinite(value)) {
            updateSelectedElement({ lineHeight: value });
          }
        }}
        placeholder="Line"
        title="Line Height"
      />
      <input
        style={{ ...inputStyle, width: 64, padding: '4px 6px', fontSize: 11 }}
        type="number"
        step="0.1"
        value={selectedElement.letterSpacing ?? 0}
        onChange={(event) => {
          const value = Number(event.target.value);
          if (Number.isFinite(value)) {
            updateSelectedElement({ letterSpacing: value });
          }
        }}
        placeholder="Track"
        title="Letter Spacing"
      />
    </div>
  </>
);

export default SelectionTextControls;
