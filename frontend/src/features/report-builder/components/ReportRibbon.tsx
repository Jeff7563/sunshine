import { useRef, useState } from 'react';
import {
  LuAlignCenter as AlignCenter,
  LuAlignJustify as AlignJustify,
  LuAlignLeft as AlignLeft,
  LuAlignRight as AlignRight,
  LuArrowDownAZ as ArrowDownAZ,
  LuCalendarDays as CalendarDays,
  LuCopy as Copy,
  LuClock3 as Clock3,
  LuDatabase as Database,
  LuEye as Eye,
  LuFileOutput as FileOutput,
  LuFilePlus2 as FilePlus2,
  LuHash as Hash,
  LuImages as Images,
  LuImagePlus as ImagePlus,
  LuIndentDecrease as IndentDecrease,
  LuIndentIncrease as IndentIncrease,
  LuLayers as Layers,
  LuLayoutGrid as LayoutGrid,
  LuList as List,
  LuListOrdered as ListOrdered,
  LuMagnet as Magnet,
  LuPilcrow as Pilcrow,
  LuPlus as Plus,
  LuPrinter as Printer,
  LuRedo2 as Redo2,
  LuRotateCcw as RotateCcw,
  LuSquare as Square,
  LuTrash2 as Trash2,
  LuType as Type,
  LuUndo2 as Undo2,
} from 'react-icons/lu';
import type { ReportElement, ReportTextListType } from '../types/schema';
import { TEXT_FONT_OPTIONS } from '../pages/builderOptions';
import {
  activeButtonStyle,
  buttonStyle,
  iconButtonStyle,
  inputStyle,
  panelStyle,
  ribbonGroupStyle,
  ribbonTabActiveStyle,
  ribbonTabStyle,
} from '../pages/builderStyles';
import type { RibbonAction } from '../pages/builderTypes';
import RibbonIconButton, { ribbonIconGridStyle, type RibbonDensity } from './RibbonIconButton';
import TextStyleCheckboxes from './TextStyleCheckboxes';

type RibbonTab = 'home' | 'insert' | 'layout' | 'view' | 'context';
type ViewMode = 'design' | 'preview' | 'data';

interface ReportRibbonProps {
  selectedElement: ReportElement | null;
  snapToGrid: boolean;
  dataStatus: 'idle' | 'loading' | 'ready' | 'error';
  guidesPanelOpen: boolean;
  isExportingPdf: boolean;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  addRect: () => void;
  addText: (initialText?: string) => void;
  addTable: (rows?: number, columns?: number) => void;
  imageLibrary: Array<{
    id: number;
    fileName: string;
    mimeType: string;
    fileSize: number;
    previewUrl: string;
  }>;
  imageLibraryLoading: boolean;
  imageLibraryError: string | null;
  imageLibraryUploading: boolean;
  imageLibraryUploadError: string | null;
  reloadImageLibrary: () => void;
  uploadImageToLibrary: (file: File) => void | Promise<void>;
  addImageFromLibrary: (src: string) => void;
  insertPageNumber: () => void;
  insertCurrentDate: () => void;
  insertCurrentTime: () => void;
  duplicateSelectedElement: () => void;
  removeSelectedElement: () => void;
  resetSelected: () => void;
  handlePrint: () => void;
  handleExportPdf: () => void | Promise<void>;
  resetDocument: () => void;
  addPage: () => void;
  duplicatePage: (pageId?: string) => void;
  addLayer: () => void;
  setSnapToGrid: (value: boolean) => void;
  alignElementsInSelectedLayer: (mode: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => void;
  setViewMode: (mode: ViewMode) => void;
  viewMode: ViewMode;
  loadViewData: () => void | Promise<void>;
  setGuidesPanelOpen: (updater: (current: boolean) => boolean) => void;
  updateSelectedElement: (patch: Partial<ReportElement>) => void;
  setTextListType: (listType: ReportTextListType) => void;
  nudgeTextIndent: (delta: number) => void;
  nudgeTextLineHeight: (delta: number) => void;
  sortSelectedTextLines: () => void;
  updateSelectedTableRows: (value: number) => void;
  updateSelectedTableColumns: (value: number) => void;
  resizeSelectedTableByStructure: (nextRows: number, nextColumns: number) => void;
}

const ReportRibbon = ({
  selectedElement,
  snapToGrid,
  dataStatus,
  guidesPanelOpen,
  isExportingPdf,
  canUndo,
  canRedo,
  undo,
  redo,
  addRect,
  addText,
  addTable,
  imageLibrary,
  imageLibraryLoading,
  imageLibraryError,
  imageLibraryUploading,
  imageLibraryUploadError,
  reloadImageLibrary,
  uploadImageToLibrary,
  addImageFromLibrary,
  insertPageNumber,
  insertCurrentDate,
  insertCurrentTime,
  duplicateSelectedElement,
  removeSelectedElement,
  resetSelected,
  handlePrint,
  handleExportPdf,
  resetDocument,
  addPage,
  duplicatePage,
  addLayer,
  setSnapToGrid,
  alignElementsInSelectedLayer,
  setViewMode,
  viewMode,
  loadViewData,
  setGuidesPanelOpen,
  updateSelectedElement,
  setTextListType,
  nudgeTextIndent,
  nudgeTextLineHeight,
  sortSelectedTextLines,
  updateSelectedTableRows,
  updateSelectedTableColumns,
  resizeSelectedTableByStructure,
}: ReportRibbonProps) => {
  const [activeRibbonTab, setActiveRibbonTab] = useState<RibbonTab>('home');
  const [tableRowsInput, setTableRowsInput] = useState('4');
  const [tableColumnsInput, setTableColumnsInput] = useState('4');
  const [tableCellFillInput, setTableCellFillInput] = useState('#fff6b8');
  const [tableCellBoldInput, setTableCellBoldInput] = useState(false);
  const [tableCellItalicInput, setTableCellItalicInput] = useState(false);
  const [tableCellUnderlineInput, setTableCellUnderlineInput] = useState(false);
  const [tableCellTextAlignInput, setTableCellTextAlignInput] = useState<'left' | 'center' | 'right'>('left');
  const [tableCellVerticalAlignInput, setTableCellVerticalAlignInput] = useState<'top' | 'middle' | 'bottom'>('middle');
  const [showImageLibrary, setShowImageLibrary] = useState(false);
  const modalFileInputRef = useRef<HTMLInputElement | null>(null);
  const ribbonDensity: RibbonDensity = 'compact';

  const addTableFromPicker = () => {
    const rows = Number(tableRowsInput);
    const columns = Number(tableColumnsInput);
    if (!Number.isFinite(rows) || !Number.isFinite(columns)) {
      return;
    }
    addTable(Math.max(1, Math.round(rows)), Math.max(1, Math.round(columns)));
  };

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

  const renderRibbonActionRow = (actions: RibbonAction[]) => (
    <div style={ribbonGroupStyle}>
      <div style={ribbonIconGridStyle}>
        {actions.map((action) => (
          <RibbonIconButton
            key={action.key}
            title={action.title}
            label={action.label}
            icon={action.icon}
            onClick={action.onClick}
            disabled={action.disabled}
            active={action.active}
            density={ribbonDensity}
          />
        ))}
      </div>
    </div>
  );

  const homeActionRows: RibbonAction[][] = [
    [
      { key: 'undo', title: 'Undo', label: 'Undo', icon: <Undo2 size={16} />, onClick: undo, disabled: !canUndo },
      { key: 'redo', title: 'Redo', label: 'Redo', icon: <Redo2 size={16} />, onClick: redo, disabled: !canRedo },
    ],
    [
      { key: 'quick-text', title: 'Add text', label: 'Text', icon: <Type size={16} />, onClick: () => addText() },
      { key: 'quick-date', title: 'Insert auto current date', label: 'Date', icon: <CalendarDays size={16} />, onClick: insertCurrentDate },
      { key: 'quick-time', title: 'Insert auto current time', label: 'Time', icon: <Clock3 size={16} />, onClick: insertCurrentTime },
    ],
    [
      { key: 'duplicate', title: 'Duplicate', label: 'Copy', icon: <Copy size={16} />, onClick: duplicateSelectedElement, disabled: !selectedElement },
      { key: 'delete', title: 'Delete', label: 'Delete', icon: <Trash2 size={16} />, onClick: removeSelectedElement, disabled: !selectedElement },
    ],
    [
      { key: 'print', title: 'Print', label: 'Print', icon: <Printer size={16} />, onClick: handlePrint },
      { key: 'export', title: 'Export PDF', label: isExportingPdf ? 'Wait' : 'Export', icon: <FileOutput size={16} />, onClick: handleExportPdf, disabled: isExportingPdf },
      { key: 'reset', title: 'Reset document', label: 'Reset', icon: <RotateCcw size={16} />, onClick: resetDocument },
    ],
  ];

  const insertActions: RibbonAction[] = [
    { key: 'add-rect', title: 'Add rectangle', label: 'Rect', icon: <Square size={16} />, onClick: addRect },
    { key: 'add-text', title: 'Add text', label: 'Text', icon: <Type size={16} />, onClick: () => addText() },
    { key: 'add-date', title: 'Insert auto current date', label: 'Date', icon: <CalendarDays size={16} />, onClick: insertCurrentDate },
    { key: 'add-time', title: 'Insert auto current time', label: 'Time', icon: <Clock3 size={16} />, onClick: insertCurrentTime },
    { key: 'add-table', title: 'Add table 4x4', label: 'Table', icon: <LayoutGrid size={16} />, onClick: () => addTable(4, 4) },
    { key: 'open-image-library', title: 'Open image library', label: 'Library', icon: <Images size={16} />, onClick: () => setShowImageLibrary((prev) => !prev), active: showImageLibrary },
    { key: 'page-number', title: 'Insert page number', label: 'Page#', icon: <Hash size={16} />, onClick: insertPageNumber },
    { key: 'toggle-snap', title: snapToGrid ? 'Turn snap off' : 'Turn snap on', label: 'Snap', icon: <Magnet size={16} />, onClick: () => setSnapToGrid(!snapToGrid), active: snapToGrid },
  ];

  const layoutActionRows: RibbonAction[][] = [
    [
      { key: 'add-page', title: 'Add page', label: 'Page', icon: <FilePlus2 size={16} />, onClick: addPage },
      { key: 'duplicate-page', title: 'Duplicate page', label: 'Copy', icon: <Copy size={16} />, onClick: () => duplicatePage() },
      { key: 'add-layer', title: 'Add layer', label: 'Layer', icon: <Layers size={16} />, onClick: addLayer },
    ],
    [
      { key: 'align-left', title: 'Align left', label: 'Left', icon: <AlignLeft size={16} />, onClick: () => alignElementsInSelectedLayer('left') },
      { key: 'align-center', title: 'Align center', label: 'Center', icon: <AlignCenter size={16} />, onClick: () => alignElementsInSelectedLayer('center') },
      { key: 'align-right', title: 'Align right', label: 'Right', icon: <AlignRight size={16} />, onClick: () => alignElementsInSelectedLayer('right') },
    ],
  ];

  const viewActionRows: RibbonAction[][] = [
    [
      { key: 'mode-design', title: 'Design mode', label: 'Design', icon: <LayoutGrid size={16} />, onClick: () => setViewMode('design'), active: viewMode === 'design' },
      { key: 'mode-preview', title: 'Preview mode', label: 'Preview', icon: <Eye size={16} />, onClick: () => setViewMode('preview'), active: viewMode === 'preview' },
      {
        key: 'mode-data',
        title: 'Data mode',
        label: 'Data',
        icon: <Database size={16} />,
        onClick: async () => {
          setViewMode('data');
          if (dataStatus === 'idle') {
            await loadViewData();
          }
        },
        active: viewMode === 'data',
      },
    ],
    [
      {
        key: 'toggle-guides-panel',
        title: guidesPanelOpen ? 'Hide guides panel' : 'Show guides panel',
        label: 'Guides',
        icon: <Plus size={16} />,
        onClick: () => setGuidesPanelOpen((prev) => !prev),
        active: guidesPanelOpen,
      },
    ],
  ];

  const contextActionRows: RibbonAction[][] = [
    [
      { key: 'ctx-duplicate', title: 'Duplicate', label: 'Copy', icon: <Copy size={16} />, onClick: duplicateSelectedElement, disabled: !selectedElement },
      { key: 'ctx-delete', title: 'Delete', label: 'Delete', icon: <Trash2 size={16} />, onClick: removeSelectedElement, disabled: !selectedElement },
    ],
  ];

  if (selectedElement?.type === 'text' || selectedElement?.type === 'table') {
    contextActionRows.push([
      { key: 'ctx-font-inc', title: 'Increase font size', label: 'A+', icon: <Type size={16} />, onClick: () => updateSelectedElement({ fontSize: Math.max(1, selectedElement.fontSize + 1) }) },
      { key: 'ctx-font-dec', title: 'Decrease font size', label: 'A-', icon: <Type size={16} />, onClick: () => updateSelectedElement({ fontSize: Math.max(1, selectedElement.fontSize - 1) }) },
    ]);
  }

  if (selectedElement?.type === 'rect') {
    contextActionRows.push([
      { key: 'ctx-rect-wider', title: 'Wider', label: 'W+', icon: <Square size={16} />, onClick: () => updateSelectedElement({ width: selectedElement.width + 10 }) },
      { key: 'ctx-rect-taller', title: 'Taller', label: 'H+', icon: <Square size={16} />, onClick: () => updateSelectedElement({ height: selectedElement.height + 10 }) },
    ]);
  }

  if (selectedElement?.type === 'image') {
    contextActionRows.push([
      { key: 'ctx-image-cover', title: 'Set fit cover', label: 'Cover', icon: <ImagePlus size={16} />, onClick: () => updateSelectedElement({ fit: 'cover' }) },
      { key: 'ctx-image-contain', title: 'Set fit contain', label: 'Contain', icon: <ImagePlus size={16} />, onClick: () => updateSelectedElement({ fit: 'contain' }) },
      { key: 'ctx-image-fill', title: 'Set fit fill', label: 'Fill', icon: <ImagePlus size={16} />, onClick: () => updateSelectedElement({ fit: 'fill' }) },
    ]);
  }

  return (
    <section style={{ ...panelStyle, marginBottom: 10, padding: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid #d4dbe6', background: '#f7f9fc', padding: '4px 6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <button style={activeRibbonTab === 'home' ? ribbonTabActiveStyle : ribbonTabStyle} onClick={() => setActiveRibbonTab('home')}>Home</button>
          <button style={activeRibbonTab === 'insert' ? ribbonTabActiveStyle : ribbonTabStyle} onClick={() => setActiveRibbonTab('insert')}>Insert</button>
          <button style={activeRibbonTab === 'layout' ? ribbonTabActiveStyle : ribbonTabStyle} onClick={() => setActiveRibbonTab('layout')}>Layout</button>
          <button style={activeRibbonTab === 'view' ? ribbonTabActiveStyle : ribbonTabStyle} onClick={() => setActiveRibbonTab('view')}>View</button>
          <button
            style={activeRibbonTab === 'context' ? ribbonTabActiveStyle : ribbonTabStyle}
            onClick={() => setActiveRibbonTab('context')}
            disabled={!selectedElement}
            title={selectedElement ? `Context tools for ${selectedElement.type}` : 'Select element to use context tools'}
          >
            Context
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: 8 }}>
        {activeRibbonTab === 'home' ? (
          <>{homeActionRows.map((row, index) => <div key={`home-row-${index}`}>{renderRibbonActionRow(row)}</div>)}</>
        ) : null}

        {activeRibbonTab === 'insert' ? (
          <div style={ribbonGroupStyle}>
            <div style={ribbonIconGridStyle}>
              {insertActions.map((action) => (
                <RibbonIconButton
                  key={action.key}
                  title={action.title}
                  label={action.label}
                  icon={action.icon}
                  onClick={action.onClick}
                  disabled={action.disabled}
                  active={action.active}
                  density={ribbonDensity}
                />
              ))}
            </div>
            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 11, color: '#526075' }}>Table size</span>
              <input
                style={{ ...inputStyle, width: 64, padding: '4px 6px', fontSize: 11 }}
                type="number"
                min={1}
                value={tableRowsInput}
                onChange={(event) => setTableRowsInput(event.target.value)}
                placeholder="Rows"
                title="Rows"
              />
              <span style={{ fontSize: 11, color: '#526075' }}>x</span>
              <input
                style={{ ...inputStyle, width: 64, padding: '4px 6px', fontSize: 11 }}
                type="number"
                min={1}
                value={tableColumnsInput}
                onChange={(event) => setTableColumnsInput(event.target.value)}
                placeholder="Cols"
                title="Columns"
              />
              <button style={activeButtonStyle} onClick={addTableFromPicker}>Create Table</button>
            </div>
          </div>
        ) : null}

        {activeRibbonTab === 'layout' ? (
          <>{layoutActionRows.map((row, index) => <div key={`layout-row-${index}`}>{renderRibbonActionRow(row)}</div>)}</>
        ) : null}

        {activeRibbonTab === 'view' ? (
          <>{viewActionRows.map((row, index) => <div key={`view-row-${index}`}>{renderRibbonActionRow(row)}</div>)}</>
        ) : null}

        {activeRibbonTab === 'context' ? (
          <>
            <div style={ribbonGroupStyle}>
              <div style={{ fontSize: 12, color: '#526075' }}>
                {selectedElement ? `${selectedElement.type.toUpperCase()} ${selectedElement.id.slice(0, 8)}` : 'No selection'}
              </div>
            </div>
            {contextActionRows.map((row, index) => <div key={`ctx-row-${index}`}>{renderRibbonActionRow(row)}</div>)}
          </>
        ) : null}

        <div style={ribbonGroupStyle}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, color: '#526075' }}>Selection</span>
            <button style={iconButtonStyle} onClick={duplicateSelectedElement} disabled={!selectedElement} title="Duplicate" aria-label="Duplicate"><Copy size={14} /></button>
            <button style={iconButtonStyle} onClick={removeSelectedElement} disabled={!selectedElement} title="Delete" aria-label="Delete"><Trash2 size={14} /></button>
            <button style={iconButtonStyle} onClick={resetSelected} disabled={!selectedElement} title="Reset" aria-label="Reset"><RotateCcw size={14} /></button>
            {selectedElement?.type === 'text' ? (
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
                <TextStyleCheckboxes
                  bold={selectedElement.bold}
                  italic={selectedElement.italic}
                  underline={selectedElement.underline}
                  onBoldChange={(checked) => updateSelectedElement({ bold: checked })}
                  onItalicChange={(checked) => updateSelectedElement({ italic: checked })}
                  onUnderlineChange={(checked) => updateSelectedElement({ underline: checked })}
                />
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
                <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#526075' }}>
                  Color
                  <input
                    style={{ width: 28, height: 22, border: '1px solid #c4ccd8', padding: 0, background: 'transparent' }}
                    type="color"
                    value={selectedElement.color}
                    onChange={(event) => updateSelectedElement({ color: event.target.value })}
                  />
                </label>
              </>
            ) : null}

            {selectedElement?.type === 'table' ? (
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
              </>
            ) : null}
          </div>
        </div>
      </div>

      {showImageLibrary ? (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            zIndex: 1300,
          }}
          onClick={() => setShowImageLibrary(false)}
        >
          <div
            style={{
              width: 'min(980px, 100%)',
              maxHeight: '85vh',
              overflow: 'hidden',
              background: '#ffffff',
              border: '1px solid #c4ccd8',
              boxShadow: '0 16px 44px rgba(15, 23, 42, 0.24)',
              display: 'grid',
              gridTemplateRows: 'auto 1fr',
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, padding: '10px 12px', borderBottom: '1px solid #d4dbe6' }}>
              <strong style={{ fontSize: 14, color: '#1f2a37' }}>คลังภาพ</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button style={buttonStyle} onClick={reloadImageLibrary}>Refresh</button>
                <button style={activeButtonStyle} onClick={() => setShowImageLibrary(false)}>Close</button>
              </div>
            </div>

            <div style={{ padding: 12, overflow: 'auto' }}>
              <div style={{ marginBottom: 10, display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  style={buttonStyle}
                  onClick={() => modalFileInputRef.current?.click()}
                  disabled={imageLibraryUploading}
                >
                  {imageLibraryUploading ? 'Uploading...' : 'Upload Image'}
                </button>
                <input
                  ref={modalFileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      void uploadImageToLibrary(file);
                    }
                    event.currentTarget.value = '';
                  }}
                />
              </div>

              {imageLibraryLoading ? <p style={{ margin: 0, fontSize: 13, color: '#526075' }}>กำลังโหลดรูปจาก backend...</p> : null}
              {imageLibraryError ? <p style={{ margin: '4px 0 0', fontSize: 13, color: '#8f1e1e' }}>{imageLibraryError}</p> : null}
              {imageLibraryUploadError ? <p style={{ margin: '4px 0 0', fontSize: 13, color: '#8f1e1e' }}>{imageLibraryUploadError}</p> : null}
              {!imageLibraryLoading && !imageLibraryError && imageLibrary.length === 0 ? (
                <p style={{ margin: 0, fontSize: 13, color: '#526075' }}>ยังไม่มีรูปในคลังภาพ</p>
              ) : null}

              <div style={{ marginTop: 8, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
                {imageLibrary.map((image) => (
                  <div key={image.id} style={{ border: '1px solid #c4ccd8', background: '#ffffff', padding: 6 }}>
                    <img
                      src={image.previewUrl}
                      alt={image.fileName}
                      loading="lazy"
                      style={{ width: '100%', height: 88, objectFit: 'cover', border: '1px solid #d4dbe6', background: '#f3f6fb' }}
                    />
                    <div style={{ marginTop: 5, fontSize: 11, color: '#526075', wordBreak: 'break-word' }}>{image.fileName}</div>
                    <div style={{ marginTop: 2, fontSize: 10, color: '#708096' }}>{image.mimeType} | {Math.max(0.1, image.fileSize / 1024).toFixed(1)} KB</div>
                    <button
                      style={{ ...buttonStyle, width: '100%', marginTop: 6, padding: '5px 6px', fontSize: 11 }}
                      onClick={() => {
                        addImageFromLibrary(image.previewUrl);
                        setShowImageLibrary(false);
                      }}
                    >
                      แทรกรูป
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default ReportRibbon;
