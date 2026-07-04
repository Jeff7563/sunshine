import type { ReportElement, ReportPageSettings, ReportTextListType } from '@/regionAPI/report-builder/types/schema';
import { CURRENT_DATE_TOKEN, CURRENT_TIME_TOKEN, sortTextLines } from '../utils/textFormatting';
import { normalizeTableCellData, normalizeTableLayout, parseTsvToTableData } from '../utils/tableUtils';
import { cellsToBeRemovedHaveContent, getTableValidationMessage } from '../utils/tableValidation';
import type { NumericEditableField } from '@/features/report-builder/pages/builderTypes';

/**
 * Show a warning toast message
 */
const showWarningToast = (message: string) => {
  window.dispatchEvent(new CustomEvent('report-builder-show-toast', {
    detail: { message, type: 'warning', duration: 3500 },
  }));
};

interface UseReportElementActionsOptions {
  activePageIndex: number;
  pageCount: number;
  settings: ReportPageSettings;
  selectedElement: ReportElement | null;
  addText: (initialText?: string) => void;
  duplicateSelectedElement: () => void;
  removeSelectedElement: () => void;
  setSelectedElementId: (elementId: string | null) => void;
  updateSelectedElement: (patch: Partial<ReportElement>) => void;
}

export const useReportElementActions = ({
  activePageIndex,
  pageCount,
  settings,
  selectedElement,
  addText,
  duplicateSelectedElement,
  removeSelectedElement,
  setSelectedElementId,
  updateSelectedElement,
}: UseReportElementActionsOptions) => {
  const patchNumber = (field: NumericEditableField, value: string) => {
    if (!selectedElement) {
      return;
    }

    const parsed = Number(value);
    if (!Number.isFinite(parsed)) {
      return;
    }

    updateSelectedElement({ [field]: parsed } as Partial<ReportElement>);
  };

  const insertPageNumber = () => {
    addText();
    requestAnimationFrame(() => {
      updateSelectedElement({
        text: `Page ${activePageIndex + 1} / ${pageCount}`,
        x: Math.max(16, settings.width - 180),
        y: Math.max(16, settings.height - 30),
        width: 160,
        height: 20,
        fontSize: 13,
      } as Partial<ReportElement>);
    });
  };

  const insertCurrentTime = () => {
    addText(CURRENT_TIME_TOKEN);
    requestAnimationFrame(() => {
      updateSelectedElement({
        text: CURRENT_TIME_TOKEN,
        width: 150,
        height: 24,
        fontSize: 14,
      } as Partial<ReportElement>);
    });
  };

  const insertCurrentDate = () => {
    addText(CURRENT_DATE_TOKEN);
    requestAnimationFrame(() => {
      updateSelectedElement({
        text: CURRENT_DATE_TOKEN,
        width: 170,
        height: 24,
        fontSize: 14,
      } as Partial<ReportElement>);
    });
  };

  const insertCheckbox = () => {
    addText();
    requestAnimationFrame(() => {
      updateSelectedElement({
        text: '',
        width: 180,
        height: 24,
        fontSize: 14,
        listType: 'check-unchecked',
      } as Partial<ReportElement>);
    });
  };

  const insertCheckboxChecked = () => {
    addText();
    requestAnimationFrame(() => {
      updateSelectedElement({
        text: '',
        width: 180,
        height: 24,
        fontSize: 14,
        listType: 'check-checked',
      } as Partial<ReportElement>);
    });
  };

  const resetSelected = () => {
    if (!selectedElement) {
      return;
    }

    if (selectedElement.type === 'text') {
      updateSelectedElement({
        rotation: 0,
        bold: false,
        italic: false,
        underline: false,
        listType: 'none',
        indentLevel: 0,
        showParagraphMarks: false,
        textAlign: 'left',
        verticalAlign: 'top',
        padding: 0,
        lineHeight: 1.3,
        letterSpacing: 0,
        color: '#1a1a1a',
      });
      return;
    }

    if (selectedElement.type === 'image') {
      updateSelectedElement({
        rotation: 0,
        fit: 'cover',
      });
      return;
    }

    if (selectedElement.type === 'table') {
      updateSelectedElement({
        rotation: 0,
        stroke: '#2d4a74',
        strokeWidth: 1,
        headerFill: '#e8f1ff',
        cellFill: '#ffffff',
        fontSize: 12,
        color: '#1a1a1a',
      });
      return;
    }

    updateSelectedElement({
      rotation: 0,
      strokeWidth: 1,
      fill: '#d9ecff',
      stroke: '#1d5fa7',
    });
  };

  const withSelectedElement = (elementId: string, callback: () => void) => {
    setSelectedElementId(elementId);
    requestAnimationFrame(callback);
  };

  const duplicateElementById = (elementId: string) => {
    withSelectedElement(elementId, duplicateSelectedElement);
  };

  const removeElementById = (elementId: string) => {
    withSelectedElement(elementId, removeSelectedElement);
  };

  const setTextListType = (listType: ReportTextListType) => {
    if (selectedElement?.type !== 'text') {
      return;
    }
    updateSelectedElement({ listType });
  };

  const nudgeTextIndent = (delta: number) => {
    if (selectedElement?.type !== 'text') {
      return;
    }
    const current = selectedElement.indentLevel ?? 0;
    updateSelectedElement({ indentLevel: Math.max(0, current + delta) });
  };

  const nudgeTextLineHeight = (delta: number) => {
    if (selectedElement?.type !== 'text') {
      return;
    }
    const current = selectedElement.lineHeight ?? 1.3;
    const next = Math.max(0.8, Math.min(3, Number((current + delta).toFixed(2))));
    updateSelectedElement({ lineHeight: next });
  };

  const sortSelectedTextLines = () => {
    if (selectedElement?.type !== 'text') {
      return;
    }
    updateSelectedElement({ text: sortTextLines(selectedElement.text) });
  };

  const resizeSelectedTableByStructure = (nextRows: number, nextColumns: number) => {
    if (selectedElement?.type !== 'table') {
      return;
    }

    const safeRows = Math.max(1, Math.round(nextRows));
    const safeColumns = Math.max(1, Math.round(nextColumns));
    const currentRows = Math.max(1, selectedElement.rows);
    const currentColumns = Math.max(1, selectedElement.columns);

    // VALIDATION: Check if reducing table size would lose data
    if (safeRows < currentRows || safeColumns < currentColumns) {
      const wouldLoseData = cellsToBeRemovedHaveContent(selectedElement, safeRows, safeColumns);
      if (wouldLoseData) {
        const message = getTableValidationMessage('resize', true);
        if (message) {
          showWarningToast(message);
        }
        return; // Block the operation
      }
    }

    const layout = normalizeTableLayout(
      currentRows,
      currentColumns,
      selectedElement.width,
      selectedElement.height,
      selectedElement.columnWidths,
      selectedElement.rowHeights,
    );
    const averageRowHeight = selectedElement.height / currentRows;
    const averageColumnWidth = selectedElement.width / currentColumns;
    const nextColumnWidths = Array.from({ length: safeColumns }, (_, index) => layout.columnWidths[index] ?? averageColumnWidth);
    const nextRowHeights = Array.from({ length: safeRows }, (_, index) => layout.rowHeights[index] ?? averageRowHeight);

    updateSelectedElement({
      rows: safeRows,
      columns: safeColumns,
      cellData: normalizeTableCellData(selectedElement.cellData, safeRows, safeColumns),
      columnWidths: nextColumnWidths,
      rowHeights: nextRowHeights,
      height: nextRowHeights.reduce((sum, height) => sum + height, 0),
      width: nextColumnWidths.reduce((sum, width) => sum + width, 0),
    });
  };

  const updateSelectedTableRows = (value: number) => {
    if (selectedElement?.type !== 'table') {
      return;
    }
    resizeSelectedTableByStructure(value, selectedElement.columns);
  };

  const updateSelectedTableColumns = (value: number) => {
    if (selectedElement?.type !== 'table') {
      return;
    }
    resizeSelectedTableByStructure(selectedElement.rows, value);
  };

  const updateSelectedTableFromText = (raw: string) => {
    if (selectedElement?.type !== 'table') {
      return;
    }

    const parsed = parseTsvToTableData(raw);
    const currentRows = Math.max(1, selectedElement.rows);
    const currentColumns = Math.max(1, selectedElement.columns);
    const layout = normalizeTableLayout(
      currentRows,
      currentColumns,
      selectedElement.width,
      selectedElement.height,
      selectedElement.columnWidths,
      selectedElement.rowHeights,
    );
    const averageRowHeight = selectedElement.height / currentRows;
    const averageColumnWidth = selectedElement.width / currentColumns;
    const nextColumnWidths = Array.from({ length: parsed.columns }, (_, index) => layout.columnWidths[index] ?? averageColumnWidth);
    const nextRowHeights = Array.from({ length: parsed.rows }, (_, index) => layout.rowHeights[index] ?? averageRowHeight);

    updateSelectedElement({
      rows: parsed.rows,
      columns: parsed.columns,
      cellData: normalizeTableCellData(parsed.cellData, parsed.rows, parsed.columns),
      columnWidths: nextColumnWidths,
      rowHeights: nextRowHeights,
      width: nextColumnWidths.reduce((sum, width) => sum + width, 0),
      height: nextRowHeights.reduce((sum, height) => sum + height, 0),
    });
  };

  return {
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
    updateSelectedTableFromText,
    updateSelectedTableRows,
  };
};
