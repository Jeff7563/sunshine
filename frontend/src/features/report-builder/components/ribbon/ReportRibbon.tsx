import { Suspense, lazy, useEffect, useState, type ReactNode } from 'react';
import {
  LuAlignCenter as AlignCenter,
  LuAlignLeft as AlignLeft,
  LuAlignRight as AlignRight,
  LuCalendarDays as CalendarDays,
  LuCopy as Copy,
  LuClock3 as Clock3,
  LuDatabase as Database,
  LuEye as Eye,
  LuFileOutput as FileOutput,
  LuFilePlus2 as FilePlus2,
  LuHash as Hash,
  LuImages as Images,
  LuLayers as Layers,
  LuLayoutGrid as LayoutGrid,
  LuMagnet as Magnet,
  LuPlus as Plus,
  LuPrinter as Printer,
  LuRedo2 as Redo2,
  LuRotateCcw as RotateCcw,
  LuSquare as Square,
  LuTrash2 as Trash2,
  LuType as Type,
  LuUndo2 as Undo2,
} from 'react-icons/lu';
import type { ReportElement, ReportLayer, ReportPageFormat, ReportPageOrientation, ReportPageSettings, ReportTableElement, ReportTextElement, ReportTextListType } from '@/regionAPI/report-builder/types/schema';
import {
  buttonStyle,
  iconButtonStyle,
  panelStyle,
  ribbonGroupStyle,
  inputStyle,
} from '../../pages/builderStyles';
import { PAGE_FORMAT_OPTIONS } from '../../pages/builderOptions';
import type { NumericEditableField, RibbonAction } from '../../pages/builderTypes';
import * as Tabs from '@radix-ui/react-tabs';
import RibbonIconButton, { ribbonIconGridStyle, type RibbonDensity } from './RibbonIconButton';
import SelectionTextControls from '../selection/SelectionTextControls';
import { useReportBuilderStore } from '@/regionAPI/report-builder/pageHooks/store/useReportBuilderStore';



const ImageLibraryModal = lazy(() => import('../media/ImageLibraryModal'));
const SelectionTableControls = lazy(() => import('../selection/SelectionTableControls'));
const TableGridPicker = lazy(() => import('../table/TableGridPicker'));
const TableCellFormulaBar = lazy(() => import('../table/TableCellFormulaBar'));


const FONT_SIZE_OPTIONS = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 48, 72];

type ViewMode = 'design' | 'preview' | 'data';
type RibbonMenuTab = 'home' | 'edit' | 'insert'| 'export' | 'view' | 'table-design';

interface ReportRibbonProps {
  settings: ReportPageSettings;
  widthCm: string;
  heightCm: string;
  layers: ReportLayer[];
  setPageLayout: (format: Exclude<ReportPageFormat, 'Custom'>, orientation: ReportPageOrientation) => void;
  patchNumber: (field: NumericEditableField, value: string) => void;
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
  insertCheckbox: () => void;
  insertCheckboxChecked: () => void;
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
  // Table preview handlers for Word-style grid picker
  onTablePreviewChange?: (rows: number, columns: number) => void;
  onTablePreviewEnd?: () => void;
}

const ReportRibbon = ({
  settings,
  widthCm,
  heightCm,
  layers,
  setPageLayout,
  patchNumber,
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
  insertCheckbox,
  insertCheckboxChecked,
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
  onTablePreviewChange,
  onTablePreviewEnd,
}: ReportRibbonProps) => {
  const [showImageLibrary, setShowImageLibrary] = useState(false);
  const [activeMenuTab, setActiveMenuTab] = useState<RibbonMenuTab>('home');
  const ribbonDensity: RibbonDensity = 'comfy';

  useEffect(() => {
    if (activeMenuTab === 'table-design' && selectedElement?.type !== 'table') {
      setActiveMenuTab('home');
    }
  }, [activeMenuTab, selectedElement]);

  useEffect(() => {
    if (!showImageLibrary) {
      return;
    }

    void reloadImageLibrary();
  }, [showImageLibrary, reloadImageLibrary]);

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


   //จัดกลุ่มของปุ่มในเมนู edit ให้เป็นแถวเดียวกัน
  const renderSingleRibbonActionRow = (actions: RibbonAction[]) => (
    <div
      style={{
        ...ribbonGroupStyle,
        flexWrap: 'nowrap',
      }}
    >
      <div
        style={{
          ...ribbonIconGridStyle,
          flexWrap: 'nowrap',
        }}
      >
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

  const renderWordGroup = (key: string, content: ReactNode) => (
    <div
      key={key}
      style={{
        minWidth: 170,
        padding: 0,
      }}
    >
      <div style={{ padding: 8 }}>{content}</div>
    </div>
  );

  const historyActions: RibbonAction[] = [
    { key: 'undo', title: 'Undo', label: 'Undo', icon: <Undo2 size={16} />, onClick: undo, disabled: !canUndo },
    { key: 'redo', title: 'Redo', label: 'Redo', icon: <Redo2 size={16} />, onClick: redo, disabled: !canRedo },
  ];
  const selectionActions: RibbonAction[] = [
    { key: 'duplicate', title: 'Duplicate', label: 'Copy', icon: <Copy size={16} />, onClick: duplicateSelectedElement, disabled: !selectedElement },
    { key: 'delete', title: 'Delete', label: 'Delete', icon: <Trash2 size={16} />, onClick: removeSelectedElement, disabled: !selectedElement },
  ];
  const layoutActions1: RibbonAction[] = [
    { key: 'add-page', title: 'Add page', label: 'Page', icon: <FilePlus2 size={16} />, onClick: addPage },
    { key: 'duplicate-page', title: 'Duplicate page', label: 'Copy', icon: <Copy size={16} />, onClick: () => duplicatePage() },
    { key: 'add-layer', title: 'Add layer', label: 'Layer', icon: <Layers size={16} />, onClick: addLayer },
  ];
  const layoutActions2: RibbonAction[] = [
    { key: 'align-left', title: 'Align left', label: 'Left', icon: <AlignLeft size={16} />, onClick: () => alignElementsInSelectedLayer('left') },
    { key: 'align-center', title: 'Align center', label: 'Center', icon: <AlignCenter size={16} />, onClick: () => alignElementsInSelectedLayer('center') },
    { key: 'align-right', title: 'Align right', label: 'Right', icon: <AlignRight size={16} />, onClick: () => alignElementsInSelectedLayer('right') },
  ];
  const outputActions: RibbonAction[] = [
    { key: 'print', title: 'Print', label: 'Print', icon: <Printer size={16} />, onClick: handlePrint },
    { key: 'export', title: 'Export PDF', label: isExportingPdf ? 'Wait' : 'Export', icon: <FileOutput size={16} />, onClick: handleExportPdf, disabled: isExportingPdf },
    { key: 'reset', title: 'Reset document', label: 'Reset', icon: <RotateCcw size={16} />, onClick: resetDocument },
  ];

  const insertActions: RibbonAction[] = [
    { key: 'add-rect', title: 'Add rectangle', label: 'Rect', icon: <Square size={16} />, onClick: addRect },
    { key: 'add-text', title: 'Add text', label: 'Text', icon: <Type size={16} />, onClick: () => addText() },
    { key: 'add-checkbox', title: 'Insert checkbox', label: 'Checkbox', icon: <span style={{ fontSize: 12, lineHeight: 1 }}>[ ]</span>, onClick: insertCheckbox },
    { key: 'add-checkbox-checked', title: 'Insert checked checkbox', label: 'Checked', icon: <span style={{ fontSize: 12, lineHeight: 1 }}>[x]</span>, onClick: insertCheckboxChecked },
    { key: 'add-date', title: 'Insert auto current date', label: 'Date', icon: <CalendarDays size={16} />, onClick: insertCurrentDate },
    { key: 'add-time', title: 'Insert auto current time', label: 'Time', icon: <Clock3 size={16} />, onClick: insertCurrentTime },
    { key: 'open-image-library', title: 'Open image library', label: 'Library', icon: <Images size={16} />, onClick: () => setShowImageLibrary((prev) => !prev), active: showImageLibrary },
    { key: 'page-number', title: 'Insert page number', label: 'Page#', icon: <Hash size={16} />, onClick: insertPageNumber },
    { key: 'toggle-snap', title: snapToGrid ? 'Turn snap off' : 'Turn snap on', label: 'Snap', icon: <Magnet size={16} />, onClick: () => setSnapToGrid(!snapToGrid), active: snapToGrid },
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

  const documentGroupContent = (
    <div style={{ display: 'grid', gridTemplateColumns: 'auto auto auto', gap: 12, alignItems: 'center', height: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 11, color: '#526075' }}>Format</span>
        <select
          style={{ ...inputStyle, width: 100, padding: '4px 6px', fontSize: 11 }}
          value={settings.format}
          onChange={(event) => {
            const next = event.target.value as ReportPageFormat;
            if (next !== 'Custom') {
              setPageLayout(next, settings.orientation);
            }
          }}
        >
          {PAGE_FORMAT_OPTIONS.map((format) => (
            <option key={format} value={format}>{format}</option>
          ))}
          <option value="Custom">Custom</option>
        </select>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 11, color: '#526075' }}>Orientation</span>
        <select
          style={{ ...inputStyle, width: 90, padding: '4px 6px', fontSize: 11 }}
          value={settings.orientation}
          onChange={(event) => {
            const next = event.target.value as ReportPageOrientation;
            if (settings.format !== 'Custom') {
              setPageLayout(settings.format, next);
            }
          }}
        >
          <option value="portrait">Portrait</option>
          <option value="landscape">Landscape</option>
        </select>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 11, color: '#526075' }}>Size</span>
        <span style={{ fontSize: 11, color: '#334155' }}>
          {widthCm} × {heightCm} cm
        </span>
      </div>
    </div>
  );

  const clipboardGroupContent = (
    <div style={{ display: 'grid', gap: 6 }}>
      {renderRibbonActionRow(historyActions)}
      {renderRibbonActionRow(selectionActions)}
    </div>
  );

  const insertGroupContent = (
    <div style={{ display: 'grid', gap: 6 }}>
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
        <div style={{ marginTop: 8 }}>
          <Suspense fallback={<div style={{ fontSize: 11, color: '#526075', padding: '4px 0' }}>Loading table tools...</div>}>
            <TableGridPicker
              onInsertTable={(rows: number, columns: number) => addTable(rows, columns)}
              onPreviewChange={onTablePreviewChange}
              onPreviewEnd={onTablePreviewEnd}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );

  const outputGroupContent = <div style={{ display: 'grid', gap: 6 }}>{renderRibbonActionRow(outputActions)}</div>;
  const layoutGroupContent = renderSingleRibbonActionRow([...layoutActions1, ...layoutActions2]);
  const viewGroupContent = renderSingleRibbonActionRow(viewActionRows.flat());

  const tabStyle = (tab: RibbonMenuTab): React.CSSProperties => ({
    ...buttonStyle,
    border: 'none',
    borderRadius: 0,
    borderBottom: activeMenuTab === tab ? '2px solid #2563eb' : '2px solid transparent',
    background: 'transparent',
    boxShadow: 'none',
  });

  const isTableDesignMode = activeMenuTab === 'table-design';
  const pages = useReportBuilderStore((state) => state.pages);

  return (
    <section style={{ ...panelStyle, marginBottom: 10, padding: 0 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          borderBottom: '1px solid #d4dbe6',
          background: '#eef3fa',
          padding: '8px 12px',
        }}
      >
        <div>
          <strong style={{ display: 'block', fontSize: 13, color: '#1f2a37' }}>ERP Report Builder</strong>
          {/* <span style={{ fontSize: 11, color: '#526075' }}>Word-style segmented navbar</span> */}
        </div>
        <span style={{ fontSize: 11, color: '#445268' }}>
          {selectedElement ? `${selectedElement.type.toUpperCase()} selected` : 'No selection'}
        </span>
        <div style={{ fontSize: 12, color: '#445268' }}>{pages.length} pages | {layers.length} layers</div>
      </div>

      <Tabs.Root value={activeMenuTab} onValueChange={(value) => setActiveMenuTab(value as RibbonMenuTab)}>
        <Tabs.List
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            borderBottom: '1px solid #d4dbe6',
            padding: '0 8px',
            background: '#f7f9fc',
            overflowX: 'auto',
          }}
        >
          <Tabs.Trigger value="home" style={tabStyle('home')}>Home</Tabs.Trigger>
          <Tabs.Trigger value="edit" style={tabStyle('edit')}>Edit</Tabs.Trigger>
          <Tabs.Trigger value="insert" style={tabStyle('insert')}>Insert</Tabs.Trigger>
          <Tabs.Trigger value="export" style={tabStyle('export')}>Export</Tabs.Trigger>
          <Tabs.Trigger value="view" style={tabStyle('view')}>View</Tabs.Trigger>
          {selectedElement?.type === 'table' ? (
            <Tabs.Trigger value="table-design" style={tabStyle('table-design')}>Table Design</Tabs.Trigger>
          ) : null}
        </Tabs.List>

        <div
          style={{
            display: 'flex',
            flexWrap: activeMenuTab === 'home' || isTableDesignMode ? 'wrap' : 'nowrap',
            gap: 4,
            padding: '8px 10px',
            alignItems: 'flex-start',
            overflowX: 'auto',
          }}
        >
          {activeMenuTab === 'home' ? renderWordGroup('document', documentGroupContent) : null}
          {activeMenuTab === 'home' ? renderWordGroup('clipboard', clipboardGroupContent) : null}
          {activeMenuTab === 'edit' ? renderWordGroup('layout', layoutGroupContent) : null}
          {activeMenuTab === 'export' ? renderWordGroup('output', outputGroupContent) : null}
          {activeMenuTab === 'insert' ? renderWordGroup('insert', insertGroupContent) : null}
          {activeMenuTab === 'home' ? renderWordGroup('insert', insertGroupContent) : null}
          {activeMenuTab === 'view' ? renderWordGroup('view', viewGroupContent) : null}

          {(activeMenuTab === 'home' || activeMenuTab === 'table-design') && selectedElement ? renderWordGroup('selection', (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', minWidth: isTableDesignMode ? 760 : 280 }}>
              {!isTableDesignMode ? (
                <>
                  <span style={{ fontSize: 11, color: '#526075' }}>Selection</span>
                  <span
                    style={{
                      fontSize: 11,
                      color: '#334155',
                      background: '#edf2f7',
                      border: '1px solid #d7e0eb',
                      borderRadius: 999,
                      padding: '2px 8px',
                    }}
                  >
                    {selectedElement.type.toUpperCase()} selected
                  </span>
                  <button style={iconButtonStyle} onClick={duplicateSelectedElement} title="Duplicate" aria-label="Duplicate"><Copy size={14} /></button>
                  <button style={iconButtonStyle} onClick={removeSelectedElement} title="Delete" aria-label="Delete"><Trash2 size={14} /></button>
                  <button style={iconButtonStyle} onClick={resetSelected} title="Reset" aria-label="Reset"><RotateCcw size={14} /></button>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, paddingLeft: 6, borderLeft: '1px solid #d4dbe6' }}>
                    <span style={{ fontSize: 11, color: '#526075' }}>X</span>
                    <input style={{ ...inputStyle, width: 44, padding: '2px 4px', fontSize: 11 }} type="number" value={selectedElement.x} onChange={(e) => patchNumber('x', e.target.value)} />
                    <span style={{ fontSize: 11, color: '#526075' }}>Y</span>
                    <input style={{ ...inputStyle, width: 44, padding: '2px 4px', fontSize: 11 }} type="number" value={selectedElement.y} onChange={(e) => patchNumber('y', e.target.value)} />
                    <span style={{ fontSize: 11, color: '#526075' }}>W</span>
                    <input style={{ ...inputStyle, width: 44, padding: '2px 4px', fontSize:   11 }} type="number" value={selectedElement.width} onChange={(e) => patchNumber('width', e.target.value)} />
                    <span style={{ fontSize: 11, color: '#526075' }}>H</span>
                    <input style={{ ...inputStyle, width: 44, padding: '2px 4px', fontSize: 11 }} type="number" value={selectedElement.height} onChange={(e) => patchNumber('height', e.target.value)} />
                    <span style={{ fontSize: 11, color: '#526075' }}>Rot</span>
                    <input style={{ ...inputStyle, width: 44, padding: '2px 4px', fontSize: 11 }} type="number" value={selectedElement.rotation} onChange={(e) => patchNumber('rotation', e.target.value)} />
                    <select style={{ ...inputStyle, width: 80, padding: '2px 4px', fontSize: 11 }} value={selectedElement.layerId} onChange={(e) => updateSelectedElement({ layerId: e.target.value })}>
                      {layers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                  </div>
                </>
              ) : null}

              {selectedElement.type === 'text' ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 6, borderLeft: '1px solid #d4dbe6' }}>
                  <SelectionTextControls
                    selectedElement={selectedElement as ReportTextElement}
                    fontSizeOptions={FONT_SIZE_OPTIONS}
                    updateSelectedElement={updateSelectedElement}
                    setTextListType={setTextListType}
                    nudgeTextIndent={nudgeTextIndent}
                    nudgeTextLineHeight={nudgeTextLineHeight}
                    sortSelectedTextLines={sortSelectedTextLines}
                  />
                </div>
              ) : null}

              {selectedElement.type === 'rect' ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, paddingLeft: 6, borderLeft: '1px solid #d4dbe6' }}>
                  <span style={{ fontSize: 11, color: '#526075' }}>Fill</span>
                  <input style={{ width: 24, height: 24, padding: 0 }} type="color" value={selectedElement.fill} onChange={(e) => updateSelectedElement({ fill: e.target.value })} />
                  <span style={{ fontSize: 11, color: '#526075' }}>Stroke</span>
                  <input style={{ width: 24, height: 24, padding: 0 }} type="color" value={selectedElement.stroke} onChange={(e) => updateSelectedElement({ stroke: e.target.value })} />
                  <span style={{ fontSize: 11, color: '#526075' }}>Width</span>
                  <input style={{ ...inputStyle, width: 44, padding: '2px 4px', fontSize: 11 }} type="number" value={selectedElement.strokeWidth} onChange={(e) => patchNumber('strokeWidth', e.target.value)} />
                </div>
              ) : null}

              {selectedElement.type === 'image' ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, paddingLeft: 6, borderLeft: '1px solid #d4dbe6' }}>
                  <span style={{ fontSize: 11, color: '#526075' }}>Src</span>
                  <input style={{ ...inputStyle, width: 120, padding: '2px 4px', fontSize: 11 }} type="text" value={selectedElement.src} onChange={(e) => updateSelectedElement({ src: e.target.value })} placeholder="URL" />
                  <span style={{ fontSize: 11, color: '#526075' }}>Fit</span>
                  <select style={{ ...inputStyle, width: 70, padding: '2px 4px', fontSize: 11 }} value={selectedElement.fit} onChange={(e) => updateSelectedElement({ fit: e.target.value as any })}>
                    <option value="cover">cover</option>
                    <option value="contain">contain</option>
                    <option value="fill">fill</option>
                  </select>
                </div>
              ) : null}

              {selectedElement.type === 'table' ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, paddingLeft: 6, borderLeft: isTableDesignMode ? 'none' : '1px solid #d4dbe6' }}>
                  {!isTableDesignMode ? (
                    <Suspense fallback={<div style={{ fontSize: 11, color: '#526075', padding: '4px 0' }}>Loading formula bar...</div>}>
                      <TableCellFormulaBar />
                    </Suspense>
                  ) : (
                    <Suspense fallback={<div style={{ fontSize: 11, color: '#526075', padding: '4px 0' }}>Loading table controls...</div>}>
                      <SelectionTableControls
                        selectedElement={selectedElement as ReportTableElement}
                        fontSizeOptions={FONT_SIZE_OPTIONS}
                        updateSelectedElement={updateSelectedElement}
                        updateSelectedTableRows={updateSelectedTableRows}
                        updateSelectedTableColumns={updateSelectedTableColumns}
                        resizeSelectedTableByStructure={resizeSelectedTableByStructure}
                        layoutMode={isTableDesignMode ? 'full' : 'compact'}
                      />
                    </Suspense>
                  )}
                </div>
              ) : null}
            </div>
          )) : null}
        </div>
      </Tabs.Root>

      {showImageLibrary ? (
        <Suspense fallback={null}>
          <ImageLibraryModal
            open={showImageLibrary}
            imageLibrary={imageLibrary}
            imageLibraryLoading={imageLibraryLoading}
            imageLibraryError={imageLibraryError}
            imageLibraryUploading={imageLibraryUploading}
            imageLibraryUploadError={imageLibraryUploadError}
            onClose={() => setShowImageLibrary(false)}
            onRefresh={reloadImageLibrary}
            onUploadImage={uploadImageToLibrary}
            onInsertImage={addImageFromLibrary}
          />
        </Suspense>
      ) : null}
    </section>
  );
};

export default ReportRibbon;
