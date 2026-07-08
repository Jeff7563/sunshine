import { useEffect, useRef, useState } from 'react';
import LeftNavigationSidebar from '../components/navigation/LeftNavigationSidebar';
import ReportRibbon from '../components/ribbon/ReportRibbon';
import ReportWorkspacePanel from '../components/canvas/ReportWorkspacePanel';
import ToastNotification from '../components/feedback/ToastNotification';
import { useAuth } from '@/features/auth';
import { useAutoTimeTick } from '@/regionAPI/report-builder/pageHooks/useAutoTimeTick';
import { useDocImageLibrary } from '@/regionAPI/report-builder/pageHooks/useDocImageLibrary';
import { useReportBuilderPageState } from '@/regionAPI/report-builder/pageHooks/useReportBuilderPageState';
import { useReportElementActions } from '@/regionAPI/report-builder/pageHooks/useReportElementActions';
import { useReportOutput } from '@/regionAPI/report-builder/pageHooks/useReportOutput';
import { useReportViewData } from '@/regionAPI/report-builder/pageHooks/useReportViewData';
import { useReportZoom } from '@/regionAPI/report-builder/pageHooks/useReportZoom';
import { useReportBuilderStore } from '@/regionAPI/report-builder/pageHooks/store/useReportBuilderStore';
import { DEFAULT_REPORT_SETTINGS, type ReportDocumentSchema } from '@/regionAPI/report-builder/types/schema';


const ReportBuilderPage = () => {
  const { account, roleCodes } = useAuth();

  const ownerId = String(account?.acc_id ?? account?.ukh_id ?? 'default');
  const ownerType = (() => {
    const roleText = roleCodes.length > 0 ? roleCodes.join('|') : (account?.role ?? 'report_builder');
    return roleText.slice(0, 50);
  })();

  const pages = useReportBuilderStore((state) => state.pages);
  const activePageId = useReportBuilderStore((state) => state.activePageId);
  const selectedElementId = useReportBuilderStore((state) => state.selectedElementId);
  const selectedLayerId = useReportBuilderStore((state) => state.selectedLayerId);
  const gridEnabled = useReportBuilderStore((state) => state.gridEnabled);
  const snapToGrid = useReportBuilderStore((state) => state.snapToGrid);
  const showRulers = useReportBuilderStore((state) => state.showRulers);
  const showGuides = useReportBuilderStore((state) => state.showGuides);
  const gridSize = useReportBuilderStore((state) => state.gridSize);
  const snapThreshold = useReportBuilderStore((state) => state.snapThreshold);
  const past = useReportBuilderStore((state) => state.past);
  const future = useReportBuilderStore((state) => state.future);

  const addPage = useReportBuilderStore((state) => state.addPage);
  const duplicatePage = useReportBuilderStore((state) => state.duplicatePage);
  const removePage = useReportBuilderStore((state) => state.removePage);
  const movePage = useReportBuilderStore((state) => state.movePage);
  const setActivePageId = useReportBuilderStore((state) => state.setActivePageId);

  const addRect = useReportBuilderStore((state) => state.addRect);
  const addText = useReportBuilderStore((state) => state.addText);
  const addImage = useReportBuilderStore((state) => state.addImage);
  const addTable = useReportBuilderStore((state) => state.addTable);
  const undo = useReportBuilderStore((state) => state.undo);
  const redo = useReportBuilderStore((state) => state.redo);
  const resetDocument = useReportBuilderStore((state) => state.resetDocument);
  const setSelectedElementId = useReportBuilderStore((state) => state.setSelectedElementId);
  const setSelectedLayerId = useReportBuilderStore((state) => state.setSelectedLayerId);
  const updateSelectedElement = useReportBuilderStore((state) => state.updateSelectedElement);
  const duplicateSelectedElement = useReportBuilderStore((state) => state.duplicateSelectedElement);
  const removeSelectedElement = useReportBuilderStore((state) => state.removeSelectedElement);
  const addLayer = useReportBuilderStore((state) => state.addLayer);
  const removeLayer = useReportBuilderStore((state) => state.removeLayer);
  const moveLayer = useReportBuilderStore((state) => state.moveLayer);
  const toggleLayerVisibility = useReportBuilderStore((state) => state.toggleLayerVisibility);
  const toggleLayerLock = useReportBuilderStore((state) => state.toggleLayerLock);
  const setPageLayout = useReportBuilderStore((state) => state.setPageLayout);
  const alignElementsInSelectedLayer = useReportBuilderStore((state) => state.alignElementsInSelectedLayer);
  const addGuide = useReportBuilderStore((state) => state.addGuide);
  const removeGuide = useReportBuilderStore((state) => state.removeGuide);
  const generateColumnGuides = useReportBuilderStore((state) => state.generateColumnGuides);
  const clearGuides = useReportBuilderStore((state) => state.clearGuides);
  const setGridEnabled = useReportBuilderStore((state) => state.setGridEnabled);
  const setSnapToGrid = useReportBuilderStore((state) => state.setSnapToGrid);
  const setShowRulers = useReportBuilderStore((state) => state.setShowRulers);
  const setShowGuides = useReportBuilderStore((state) => state.setShowGuides);
  const setGridSize = useReportBuilderStore((state) => state.setGridSize);
  const setSnapThreshold = useReportBuilderStore((state) => state.setSnapThreshold);
  const exportPagesForPdf = useReportBuilderStore((state) => state.exportPagesForPdf);

  const [verticalGuideInput, setVerticalGuideInput] = useState('');
  const [horizontalGuideInput, setHorizontalGuideInput] = useState('');
  const [columnCountInput, setColumnCountInput] = useState('12');
  const [columnMarginInput, setColumnMarginInput] = useState('24');
  const [columnGutterInput, setColumnGutterInput] = useState('12');
  const [guidesPanelOpen, setGuidesPanelOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'design' | 'preview' | 'data'>('design');
  // Table preview state for Word-style grid picker
  const [tablePreview, setTablePreview] = useState<{ rows: number; columns: number } | null>(null);
  const autoTimeTick = useAutoTimeTick();
  const textEditorRef = useRef<HTMLTextAreaElement | null>(null);
  const {
    images: imageLibrary,
    loading: imageLibraryLoading,
    error: imageLibraryError,
    uploading: imageLibraryUploading,
    uploadError: imageLibraryUploadError,
    reload: reloadImageLibrary,
    uploadImageFile,
  } = useDocImageLibrary({ ownerType, ownerId });

  const dataEndpoint = (import.meta.env.VITE_REPORT_DATA_ENDPOINT as string | undefined)
    ?? '/api/report-builder/view-data';
  const { dataColumns, dataError, dataStatus, loadViewData, viewRows } = useReportViewData(dataEndpoint);
  const { applyZoom, designViewportRef, nudgeZoom, zoomPercent, zoomScale } = useReportZoom();

  const {
    activePage,
    activePageIndex,
    elementsInSelectedLayer,
    guides,
    heightCm,
    layers,
    orderedLayers,
    previewHtml,
    selectedElement,
    settings,
    widthCm,
  } = useReportBuilderPageState({
    activePageId,
    autoTimeTick,
    pages,
    selectedElementId,
    selectedLayerId,
  });

  const safeSettings = settings ?? DEFAULT_REPORT_SETTINGS;
  const activeSchema: ReportDocumentSchema = activePage?.schema ?? {
    version: 1,
    settings: safeSettings,
    layers: [],
    elements: [],
    guides: { vertical: [], horizontal: [] },
  };

  const { handleExportPdf, handlePrint, isExportingPdf } = useReportOutput({
    activeSchema,
    exportPagesForPdf,
  });

  useEffect(() => {
    if (selectedElement?.type !== 'text') {
      return;
    }

    const focusEditor = () => {
      const editor = textEditorRef.current;
      if (!editor) {
        return;
      }
      editor.focus();
      const cursor = editor.value.length;
      editor.setSelectionRange(cursor, cursor);
    };

    const onRequestFocus = () => {
      requestAnimationFrame(focusEditor);
    };

    window.addEventListener('report-builder-focus-text-editor', onRequestFocus);
    requestAnimationFrame(focusEditor);

    return () => {
      window.removeEventListener('report-builder-focus-text-editor', onRequestFocus);
    };
  }, [selectedElement?.id, selectedElement?.type]);

  const {
    duplicateElementById,
    insertCheckbox,
    insertCheckboxChecked,
    insertCurrentDate,
    insertCurrentTime,
    insertPageNumber,
    nudgeTextIndent,
    nudgeTextLineHeight,
    patchNumber,
    removeElementById,
    resetSelected,
    resizeSelectedTableByStructure,
    setTextListType,
    sortSelectedTextLines,
    updateSelectedTableColumns,
    updateSelectedTableRows,
  } = useReportElementActions({
    activePageIndex,
    pageCount: pages.length,
    settings: safeSettings,
    selectedElement,
    addText,
    duplicateSelectedElement,
    removeSelectedElement,
    setSelectedElementId,
    updateSelectedElement,
  });

  if (!activePage || !settings || !guides) {
    return null;
  }

  const applyColumnGuides = () => {
    const columns = Number(columnCountInput);
    const margin = Number(columnMarginInput);
    const gutter = Number(columnGutterInput);
    if (!Number.isFinite(columns) || !Number.isFinite(margin) || !Number.isFinite(gutter)) {
      window.alert('Columns, margin, and gutter must be numbers');
      return;
    }
    generateColumnGuides(columns, margin, gutter);
  };

  const addImageFromLibrary = (src: string) => {
    if (!src) {
      return;
    }
    addImage(src);
  };

  // Table preview handlers for Word-style grid picker
  const handleTablePreviewChange = (rows: number, columns: number) => {
    setTablePreview({ rows, columns });
  };

  const handleTablePreviewEnd = () => {
    setTablePreview(null);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#edf2f8', padding: 10, fontFamily: 'Segoe UI, Tahoma, sans-serif' }}>
      {/* Toast Notification System */}
      <ToastNotification position="top-center" />

      {/* <div style={{ marginBottom: 10, ...panelStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <strong style={{ fontSize: 14, color: '#1f2a37' }}>ERP Report Builder</strong>
        <div style={{ fontSize: 12, color: '#445268' }}>{pages.length} pages | {layers.length} layers</div>
      </div> */}

      <ReportRibbon
        selectedElement={selectedElement}
        snapToGrid={snapToGrid}
        dataStatus={dataStatus}
        guidesPanelOpen={guidesPanelOpen}
        isExportingPdf={isExportingPdf}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        undo={undo}
        redo={redo}
        addRect={addRect}
        addText={addText}
        insertCheckbox={insertCheckbox}
        insertCheckboxChecked={insertCheckboxChecked}
        addTable={addTable}
        imageLibrary={imageLibrary}
        imageLibraryLoading={imageLibraryLoading}
        imageLibraryError={imageLibraryError}
        imageLibraryUploading={imageLibraryUploading}
        imageLibraryUploadError={imageLibraryUploadError}
        reloadImageLibrary={reloadImageLibrary}
        uploadImageToLibrary={uploadImageFile}
        addImageFromLibrary={addImageFromLibrary}
        insertPageNumber={insertPageNumber}
        insertCurrentDate={insertCurrentDate}
        insertCurrentTime={insertCurrentTime}
        duplicateSelectedElement={duplicateSelectedElement}
        removeSelectedElement={removeSelectedElement}
        resetSelected={resetSelected}
        handlePrint={handlePrint}
        handleExportPdf={handleExportPdf}
        resetDocument={resetDocument}
        addPage={addPage}
        duplicatePage={duplicatePage}
        addLayer={addLayer}
        setSnapToGrid={setSnapToGrid}
        alignElementsInSelectedLayer={alignElementsInSelectedLayer}
        setViewMode={setViewMode}
        viewMode={viewMode}
        loadViewData={loadViewData}
        setGuidesPanelOpen={setGuidesPanelOpen}
        updateSelectedElement={updateSelectedElement}
        setTextListType={setTextListType}
        nudgeTextIndent={nudgeTextIndent}
        nudgeTextLineHeight={nudgeTextLineHeight}
        sortSelectedTextLines={sortSelectedTextLines}
        updateSelectedTableRows={updateSelectedTableRows}
        updateSelectedTableColumns={updateSelectedTableColumns}
        resizeSelectedTableByStructure={resizeSelectedTableByStructure}
        patchNumber={patchNumber}
        layers={layers}
        settings={settings}
        widthCm={widthCm}
        heightCm={heightCm}
        setPageLayout={setPageLayout}
        onTablePreviewChange={handleTablePreviewChange}
        onTablePreviewEnd={handleTablePreviewEnd}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 280px) minmax(0, 1fr)', gap: 10, alignItems: 'start' }}>
        <LeftNavigationSidebar
          pages={pages}
          activePageId={activePageId}
          layers={layers}
          orderedLayers={orderedLayers}
          selectedElementId={selectedElementId}
          elementsInSelectedLayer={elementsInSelectedLayer}
          selectedLayerId={selectedLayerId}
          setActivePageId={setActivePageId}
          duplicatePage={duplicatePage}
          removePage={removePage}
          movePage={movePage}
          setSelectedLayerId={setSelectedLayerId}
          setSelectedElementId={setSelectedElementId}
          toggleLayerVisibility={toggleLayerVisibility}
          toggleLayerLock={toggleLayerLock}
          moveLayer={moveLayer}
          removeLayer={removeLayer}
          duplicateElementById={duplicateElementById}
          removeElementById={removeElementById}
        />

        <ReportWorkspacePanel
          activePage={activePage}
          activePageIndex={activePageIndex}
          pageCount={pages.length}
          viewMode={viewMode}
          previewHtml={previewHtml}
          zoomPercent={zoomPercent}
          zoomScale={zoomScale}
          showRulers={showRulers}
          guidesPanelOpen={guidesPanelOpen}
          designViewportRef={designViewportRef}
          dataEndpoint={dataEndpoint}
          dataStatus={dataStatus}
          dataError={dataError}
          dataColumns={dataColumns}
          viewRows={viewRows}
          gridEnabled={gridEnabled}
          snapToGrid={snapToGrid}
          showGuides={showGuides}
          gridSize={gridSize}
          snapThreshold={snapThreshold}
          columnCountInput={columnCountInput}
          columnMarginInput={columnMarginInput}
          columnGutterInput={columnGutterInput}
          verticalGuideInput={verticalGuideInput}
          horizontalGuideInput={horizontalGuideInput}
          guides={guides}
          applyZoom={applyZoom}
          nudgeZoom={nudgeZoom}
          loadViewData={loadViewData}
          setGridEnabled={setGridEnabled}
          setSnapToGrid={setSnapToGrid}
          setShowRulers={setShowRulers}
          setShowGuides={setShowGuides}
          setGridSize={setGridSize}
          setSnapThreshold={setSnapThreshold}
          setColumnCountInput={setColumnCountInput}
          setColumnMarginInput={setColumnMarginInput}
          setColumnGutterInput={setColumnGutterInput}
          setVerticalGuideInput={setVerticalGuideInput}
          setHorizontalGuideInput={setHorizontalGuideInput}
          applyColumnGuides={applyColumnGuides}
          addGuide={addGuide}
          removeGuide={removeGuide}
          clearGuides={clearGuides}
          tablePreview={tablePreview}
        />
      </div>
    </div>
  );
};

export default ReportBuilderPage;
