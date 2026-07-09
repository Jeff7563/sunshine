import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Layer, Line, Rect, Stage, Text, Transformer } from "react-konva";
import type Konva from "konva";
import { useReportBuilderStore } from '@/regionAPI/report-builder/pageHooks/store/useReportBuilderStore';
import { DEFAULT_REPORT_SETTINGS, type ReportDocumentSchema, type ReportElement, type ReportTableElement } from '@/regionAPI/report-builder/types/schema';
import { applyAutoFitToContents } from '@/regionAPI/report-builder/utils/tableAutoFit';
import { clamp, snapPosition } from '@/regionAPI/report-builder/utils/canvasSnap';
import {
  getTrackOffsets,
  normalizeTableCellData,
  normalizeTableLayout,
  sortTableDataByColumn,
} from '@/regionAPI/report-builder/utils/tableUtils';
import {
  unmergeWouldLoseData,
  getTableValidationMessage,
} from '@/regionAPI/report-builder/utils/tableValidation';
import CanvasElement from "./CanvasElement";
import TablePreviewOverlay from "./TablePreviewOverlay";

/**
 * Show a warning toast message
 */
const showWarningToast = (message: string) => {
  window.dispatchEvent(
    new CustomEvent("report-builder-show-toast", {
      detail: { message, type: "warning", duration: 3500 },
    }),
  );
};

interface ReportBuilderCanvasProps {
  tablePreview: { rows: number; columns: number } | null;
}

type EditingTableCell = {
  elementId: string;
  row: number;
  col: number;
  value: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

type TableSelection = {
  elementId: string;
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
};

const measureTextBounds = (
  text: string,
  fontSize: number,
  fontFamily: string,
  lineHeight: number,
  padding: number,
): { width: number; height: number } => {
  const normalizedLines = text.replace(/\r/g, "").split("\n");
  const lines = normalizedLines.length > 0 ? normalizedLines : [""];

  let measuredWidth = Math.max(
    ...lines.map((line) => Math.max(1, line.length) * fontSize * 0.56),
  );

  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (context) {
      context.font = `${fontSize}px ${fontFamily}`;
      measuredWidth = Math.max(
        ...lines.map((line) => context.measureText(line.length > 0 ? line : " ").width),
      );
    }
  }

  const linePixelHeight = Math.max(fontSize + 2, fontSize * lineHeight);

  return {
    width: Math.max(24, Math.ceil(measuredWidth + padding * 2 + 2)),
    height: Math.max(24, Math.ceil(lines.length * linePixelHeight + padding * 2)),
  };
};

const shiftTableCellStyleMapByColumn = (
  source: Record<string, string | boolean> | undefined,
  insertIndex: number,
): Record<string, string | boolean> => {
  if (!source) {
    return {};
  }

  const next: Record<string, string | boolean> = {};
  Object.entries(source).forEach(([key, value]) => {
    const [rowText, colText] = key.split(":");
    const row = Number(rowText);
    const col = Number(colText);
    if (!Number.isFinite(row) || !Number.isFinite(col)) {
      return;
    }
    const shiftedCol = col >= insertIndex ? col + 1 : col;
    next[`${row}:${shiftedCol}`] = value;
  });

  return next;
};

const shiftTableCellStyleMapByRow = (
  source: Record<string, string | boolean> | undefined,
  insertIndex: number,
): Record<string, string | boolean> => {
  if (!source) {
    return {};
  }

  const next: Record<string, string | boolean> = {};
  Object.entries(source).forEach(([key, value]) => {
    const [rowText, colText] = key.split(":");
    const row = Number(rowText);
    const col = Number(colText);
    if (!Number.isFinite(row) || !Number.isFinite(col)) {
      return;
    }
    const shiftedRow = row >= insertIndex ? row + 1 : row;
    next[`${shiftedRow}:${col}`] = value;
  });

  return next;
};

const shiftMergedCellsForInsertedColumn = (
  mergedCells: ReportTableElement["mergedCells"],
  insertIndex: number,
): ReportTableElement["mergedCells"] => {
  return (mergedCells ?? []).map((merge) => {
    const mergeEnd = merge.col + merge.colSpan - 1;
    if (merge.col >= insertIndex) {
      return { ...merge, col: merge.col + 1 };
    }
    if (mergeEnd >= insertIndex) {
      return { ...merge, colSpan: merge.colSpan + 1 };
    }
    return merge;
  });
};

const shiftMergedCellsForInsertedRow = (
  mergedCells: ReportTableElement["mergedCells"],
  insertIndex: number,
): ReportTableElement["mergedCells"] => {
  return (mergedCells ?? []).map((merge) => {
    const mergeEnd = merge.row + merge.rowSpan - 1;
    if (merge.row >= insertIndex) {
      return { ...merge, row: merge.row + 1 };
    }
    if (mergeEnd >= insertIndex) {
      return { ...merge, rowSpan: merge.rowSpan + 1 };
    }
    return merge;
  });
};

const ReportBuilderCanvas = ({ tablePreview }: ReportBuilderCanvasProps) => {
  const activePage = useReportBuilderStore(
    (state) =>
      state.pages.find((page) => page.id === state.activePageId) ??
      state.pages[0],
  );
  const selectedElementId = useReportBuilderStore(
    (state) => state.selectedElementId,
  );
  const setSelectedElementId = useReportBuilderStore(
    (state) => state.setSelectedElementId,
  );
  const updateElement = useReportBuilderStore((state) => state.updateElement);
  const gridEnabled = useReportBuilderStore((state) => state.gridEnabled);
  const snapToGrid = useReportBuilderStore((state) => state.snapToGrid);
  const showRulers = useReportBuilderStore((state) => state.showRulers);
  const showGuides = useReportBuilderStore((state) => state.showGuides);
  const gridSize = useReportBuilderStore((state) => state.gridSize);
  const snapThreshold = useReportBuilderStore((state) => state.snapThreshold);

  const transformerRef = useRef<Konva.Transformer | null>(null);
  const nodeRefs = useRef<Record<string, Konva.Node | null>>({});
  const inlineEditorRef = useRef<HTMLTextAreaElement | null>(null);
  const columnResizeLineRef = useRef<HTMLDivElement | null>(null);
  const rowResizeLineRef = useRef<HTMLDivElement | null>(null);

  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [editingTextValue, setEditingTextValue] = useState("");
  const [smartGuides, setSmartGuides] = useState<{
    vertical: number[];
    horizontal: number[];
  }>({
    vertical: [],
    horizontal: [],
  });
  const [editingTableCell, setEditingTableCell] =
    useState<EditingTableCell | null>(null);
  const [tableSelection, setTableSelection] = useState<TableSelection | null>(
    null,
  );
  const [isTableSelecting, setIsTableSelecting] = useState(false);

  const schema: ReportDocumentSchema = activePage?.schema ?? {
    version: 1,
    settings: DEFAULT_REPORT_SETTINGS,
    layers: [],
    elements: [],
    guides: { vertical: [], horizontal: [] },
  };
  const { settings, layers, elements, guides } = schema;

  const visibleLayers = useMemo(() => {
    return [...layers]
      .filter((layer) => layer.visible)
      .sort((a, b) => a.order - b.order);
  }, [layers]);

  const gridLines = useMemo(() => {
    if (!gridEnabled) {
      return { vertical: [], horizontal: [] };
    }

    const vertical: number[] = [];
    const horizontal: number[] = [];

    for (let x = 0; x <= settings.width; x += gridSize) {
      vertical.push(x);
    }
    for (let y = 0; y <= settings.height; y += gridSize) {
      horizontal.push(y);
    }

    return { vertical, horizontal };
  }, [gridEnabled, gridSize, settings.height, settings.width]);

  const editingTextElement = useMemo(() => {
    if (!editingTextId) {
      return null;
    }
    const candidate = elements.find((element) => element.id === editingTextId);
    return candidate?.type === "text" ? candidate : null;
  }, [editingTextId, elements]);

  const startTextEdit = (id: string) => {
    const candidate = elements.find((element) => element.id === id);
    if (!candidate || candidate.type !== "text") {
      return;
    }
    setEditingTextId(id);
    setEditingTextValue(candidate.text);
  };

  const commitTextEdit = () => {
    if (!editingTextElement) {
      setEditingTextId(null);
      setEditingTextValue("");
      return;
    }
    updateElement(editingTextElement.id, { text: editingTextValue });
    setEditingTextId(null);
    setEditingTextValue("");
  };

  const cancelTextEdit = () => {
    setEditingTextId(null);
    setEditingTextValue("");
  };

  const syncEditingTextSize = (elementId: string, value: string) => {
    const target = elements.find((element) => element.id === elementId);
    if (!target || target.type !== "text") {
      return;
    }

    const nextBounds = measureTextBounds(
      value,
      target.fontSize,
      target.fontFamily,
      target.lineHeight ?? 1.3,
      target.padding ?? 0,
    );

    useReportBuilderStore.setState((state) => ({
      pages: state.pages.map((page) => {
        if (page.id !== state.activePageId) {
          return page;
        }

        return {
          ...page,
          schema: {
            ...page.schema,
            elements: page.schema.elements.map((element) => {
              if (element.id !== elementId || element.type !== "text") {
                return element;
              }

              return {
                ...element,
                text: value,
                width: nextBounds.width,
                height: nextBounds.height,
              };
            }),
          },
        };
      }),
    }));
  };

  const handleTableCellDblClick = (
    element: ReportElement,
    row: number,
    col: number,
    x: number,
    y: number,
    width: number,
    height: number,
    value: string,
  ) => {
    if (element.type !== "table") {
      return;
    }

    // Dispatch cell editing event for formula bar
    window.dispatchEvent(
      new CustomEvent("report-builder-cell-editing", {
        detail: {
          elementId: element.id,
          row,
          col,
          value,
        },
      }),
    );

    setEditingTableCell({
      elementId: element.id,
      row,
      col,
      value,
      x: element.x + x,
      y: element.y + y,
      width,
      height,
    });
  };

  const handleTableCellSelect = (
    element: ReportElement,
    row: number,
    col: number,
    shiftKey: boolean,
  ) => {
    if (element.type !== "table") {
      return;
    }

    setSelectedElementId(element.id);
    setIsTableSelecting(true);

    // Dispatch cell selection event for formula bar (single cell selection)
    if (!shiftKey) {
      const cellData = normalizeTableCellData(
        element.cellData,
        element.rows,
        element.columns,
      );
      const cellValue = cellData[row]?.[col] ?? "";

      window.dispatchEvent(
        new CustomEvent("report-builder-cell-selected", {
          detail: {
            elementId: element.id,
            row,
            col,
            value: cellValue,
          },
        }),
      );
    }

    setTableSelection((previous) => {
      if (!shiftKey || !previous || previous.elementId !== element.id) {
        return {
          elementId: element.id,
          startRow: row,
          startCol: col,
          endRow: row,
          endCol: col,
        };
      }

      return {
        ...previous,
        endRow: row,
        endCol: col,
      };
    });
  };

  const handleTableCellHover = (
    element: ReportElement,
    row: number,
    col: number,
    isPointerDown: boolean,
  ) => {
    if (element.type !== "table" || !isPointerDown || !isTableSelecting) {
      return;
    }

    setSelectedElementId(element.id);
    setTableSelection((previous) => {
      if (!previous || previous.elementId !== element.id) {
        return {
          elementId: element.id,
          startRow: row,
          startCol: col,
          endRow: row,
          endCol: col,
        };
      }

      if (previous.endRow === row && previous.endCol === col) {
        return previous;
      }

      return {
        ...previous,
        endRow: row,
        endCol: col,
      };
    });
  };

  const mergeSelectedCells = () => {
    if (!tableSelection) {
      showWarningToast("Please select table cells before merging.");
      return;
    }

    const target = elements.find(
      (element) => element.id === tableSelection.elementId,
    );
    if (!target || target.type !== "table") {
      showWarningToast("Please select a table before merging cells.");
      return;
    }

    const startRow = Math.min(tableSelection.startRow, tableSelection.endRow);
    const endRow = Math.max(tableSelection.startRow, tableSelection.endRow);
    const startCol = Math.min(tableSelection.startCol, tableSelection.endCol);
    const endCol = Math.max(tableSelection.startCol, tableSelection.endCol);
    const rowSpan = endRow - startRow + 1;
    const colSpan = endCol - startCol + 1;

    if (rowSpan === 1 && colSpan === 1) {
      showWarningToast("Select at least 2 cells to merge.");
      return;
    }

    const intersects = (a: {
      row: number;
      col: number;
      rowSpan: number;
      colSpan: number;
    }) => {
      const aEndRow = a.row + a.rowSpan - 1;
      const aEndCol = a.col + a.colSpan - 1;
      return !(
        aEndRow < startRow ||
        a.row > endRow ||
        aEndCol < startCol ||
        a.col > endCol
      );
    };

    const baseCells = normalizeTableCellData(
      target.cellData,
      target.rows,
      target.columns,
    ).map((row) => [...row]);
    for (let row = startRow; row <= endRow; row += 1) {
      const rowData = baseCells[row];
      if (!rowData) {
        continue;
      }
      for (let col = startCol; col <= endCol; col += 1) {
        if (row === startRow && col === startCol) {
          continue;
        }
        rowData[col] = "";
      }
    }

    const nextMerged = (target.mergedCells ?? []).filter(
      (cell) => !intersects(cell),
    );
    nextMerged.push({ row: startRow, col: startCol, rowSpan, colSpan });

    updateElement(target.id, {
      cellData: baseCells,
      mergedCells: nextMerged,
    });
  };

  const unmergeSelectedCell = () => {
    if (!tableSelection) {
      showWarningToast("Please select a merged table cell before unmerging.");
      return;
    }

    const target = elements.find(
      (element) => element.id === tableSelection.elementId,
    );
    if (!target || target.type !== "table" || !target.mergedCells?.length) {
      showWarningToast("No merged cells found in the current table.");
      return;
    }

    const row = Math.min(tableSelection.startRow, tableSelection.endRow);
    const col = Math.min(tableSelection.startCol, tableSelection.endCol);
    const covering = target.mergedCells.find(
      (cell) =>
        row >= cell.row &&
        row < cell.row + cell.rowSpan &&
        col >= cell.col &&
        col < cell.col + cell.colSpan,
    );

    if (!covering) {
      showWarningToast("The selected cell is not part of a merged range.");
      return;
    }

    // VALIDATION: Check if unmerging would lose data
    const wouldLoseData = unmergeWouldLoseData(
      target,
      covering.row,
      covering.col,
    );
    if (wouldLoseData) {
      const message = getTableValidationMessage("unmerge", true);
      if (message) {
        showWarningToast(message);
      }
      return; // Block the operation
    }

    updateElement(target.id, {
      mergedCells: target.mergedCells.filter((cell) => cell !== covering),
    });
  };

  const canMergeSelection = (() => {
    if (!tableSelection) {
      return false;
    }
    const target = elements.find(
      (element) => element.id === tableSelection.elementId,
    );
    if (!target || target.type !== "table") {
      return false;
    }
    const startRow = Math.min(tableSelection.startRow, tableSelection.endRow);
    const endRow = Math.max(tableSelection.startRow, tableSelection.endRow);
    const startCol = Math.min(tableSelection.startCol, tableSelection.endCol);
    const endCol = Math.max(tableSelection.startCol, tableSelection.endCol);
    return endRow - startRow + 1 > 1 || endCol - startCol + 1 > 1;
  })();

  const canUnmergeSelection = (() => {
    if (!tableSelection) {
      return false;
    }
    const target = elements.find(
      (element) => element.id === tableSelection.elementId,
    );
    if (!target || target.type !== "table" || !target.mergedCells?.length) {
      return false;
    }
    const row = Math.min(tableSelection.startRow, tableSelection.endRow);
    const col = Math.min(tableSelection.startCol, tableSelection.endCol);
    return target.mergedCells.some(
      (cell) =>
        row >= cell.row &&
        row < cell.row + cell.rowSpan &&
        col >= cell.col &&
        col < cell.col + cell.colSpan,
    );
  })();

  const applyTableSelectionStyle = (style: {
    fill?: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    textAlign?: "left" | "center" | "right";
    verticalAlign?: "top" | "middle" | "bottom";
  }) => {
    if (!tableSelection) {
      showWarningToast(
        "Please select table cells before applying style changes.",
      );
      return;
    }

    const target = elements.find(
      (element) => element.id === tableSelection.elementId,
    );
    if (!target || target.type !== "table") {
      showWarningToast("Please select a table before applying style changes.");
      return;
    }

    const startRow = Math.min(tableSelection.startRow, tableSelection.endRow);
    const endRow = Math.max(tableSelection.startRow, tableSelection.endRow);
    const startCol = Math.min(tableSelection.startCol, tableSelection.endCol);
    const endCol = Math.max(tableSelection.startCol, tableSelection.endCol);

    const nextFills = { ...(target.cellFills ?? {}) };
    const nextBolds = { ...(target.cellBolds ?? {}) };
    const nextItalics = { ...(target.cellItalics ?? {}) };
    const nextUnderlines = { ...(target.cellUnderlines ?? {}) };
    const nextTextAligns = { ...(target.cellTextAligns ?? {}) };
    const nextVerticalAligns = { ...(target.cellVerticalAligns ?? {}) };

    for (let row = startRow; row <= endRow; row += 1) {
      for (let col = startCol; col <= endCol; col += 1) {
        const key = `${row}:${col}`;
        if (style.fill !== undefined) {
          nextFills[key] = style.fill;
        }
        if (style.bold !== undefined) {
          nextBolds[key] = style.bold;
        }
        if (style.italic !== undefined) {
          nextItalics[key] = style.italic;
        }
        if (style.underline !== undefined) {
          nextUnderlines[key] = style.underline;
        }
        if (style.textAlign !== undefined) {
          nextTextAligns[key] = style.textAlign;
        }
        if (style.verticalAlign !== undefined) {
          nextVerticalAligns[key] = style.verticalAlign;
        }
      }
    }

    updateElement(target.id, {
      cellFills: nextFills,
      cellBolds: nextBolds,
      cellItalics: nextItalics,
      cellUnderlines: nextUnderlines,
      cellTextAligns: nextTextAligns,
      cellVerticalAligns: nextVerticalAligns,
    });
  };

  const commitTableCellEdit = () => {
    if (!editingTableCell) {
      return;
    }

    const target = elements.find(
      (element) => element.id === editingTableCell.elementId,
    );
    if (!target || target.type !== "table") {
      setEditingTableCell(null);
      return;
    }

    const cellData = normalizeTableCellData(
      target.cellData,
      target.rows,
      target.columns,
    ).map((row) => [...row]);
    const rowData = cellData[editingTableCell.row];
    if (!rowData) {
      setEditingTableCell(null);
      return;
    }

    const finalValue = editingTableCell.value;
    rowData[editingTableCell.col] = finalValue;
    updateElement(target.id, { cellData });

    // Dispatch cell blur event to update formula bar with final value
    window.dispatchEvent(
      new CustomEvent("report-builder-cell-blur", {
        detail: {
          elementId: editingTableCell.elementId,
          row: editingTableCell.row,
          col: editingTableCell.col,
          value: finalValue,
        },
      }),
    );

    setEditingTableCell(null);
  };

  const cancelTableCellEdit = () => {
    setEditingTableCell(null);
  };

  useEffect(() => {
    if (!editingTextElement) {
      return;
    }
    requestAnimationFrame(() => {
      const editor = inlineEditorRef.current;
      if (!editor) {
        return;
      }
      editor.focus();
      const end = editor.value.length;
      editor.setSelectionRange(end, end);
    });
  }, [editingTextElement?.id]);

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) {
      return;
    }

    const selectedNode = selectedElementId
      ? nodeRefs.current[selectedElementId]
      : null;
    if (!selectedNode) {
      transformer.nodes([]);
      transformer.getLayer()?.batchDraw();
      return;
    }

    transformer.nodes([selectedNode]);
    transformer.getLayer()?.batchDraw();
  }, [selectedElementId, elements]);

  useEffect(() => {
    const onMergeRequest = () => {
      mergeSelectedCells();
    };
    const onUnmergeRequest = () => {
      unmergeSelectedCell();
    };
    const onSetFillRequest = (event: Event) => {
      const color = (event as CustomEvent<string>).detail;
      if (typeof color === "string" && color.length > 0) {
        applyTableSelectionStyle({ fill: color });
      }
    };
    const onSetTextAlignRequest = (event: Event) => {
      const align = (event as CustomEvent<"left" | "center" | "right">).detail;
      if (align === "left" || align === "center" || align === "right") {
        applyTableSelectionStyle({ textAlign: align });
      }
    };
    const onSetBoldRequest = (event: Event) => {
      const value = (event as CustomEvent<boolean>).detail;
      if (typeof value === "boolean") {
        applyTableSelectionStyle({ bold: value });
      }
    };
    const onSetItalicRequest = (event: Event) => {
      const value = (event as CustomEvent<boolean>).detail;
      if (typeof value === "boolean") {
        applyTableSelectionStyle({ italic: value });
      }
    };
    const onSetUnderlineRequest = (event: Event) => {
      const value = (event as CustomEvent<boolean>).detail;
      if (typeof value === "boolean") {
        applyTableSelectionStyle({ underline: value });
      }
    };
    const onSetVerticalAlignRequest = (event: Event) => {
      const align = (event as CustomEvent<"top" | "middle" | "bottom">).detail;
      if (align === "top" || align === "middle" || align === "bottom") {
        applyTableSelectionStyle({ verticalAlign: align });
      }
    };

    // AutoFit to Contents handler
    const onAutoFitRequest = () => {
      if (!selectedElementId) {
        showWarningToast("Please select a table before using AutoFit.");
        return;
      }
      const target = elements.find(
        (element) => element.id === selectedElementId,
      );
      if (!target || target.type !== "table") {
        showWarningToast("AutoFit can only be used with table elements.");
        return;
      }
      const autoFitPatch = applyAutoFitToContents(target, settings.width);
      updateElement(target.id, autoFitPatch);
    };

    const onSortRequest = (event: Event) => {
      if (!tableSelection) {
        showWarningToast("Please select table cells before sorting.");
        return;
      }
      const detail = (
        event as CustomEvent<{ direction: "asc" | "desc"; keepHeader: boolean }>
      ).detail;
      const target = elements.find(
        (element) => element.id === tableSelection.elementId,
      );
      if (!target || target.type !== "table") {
        showWarningToast("Please select a table before sorting.");
        return;
      }

      const sortColumn = Math.floor(
        (Math.min(tableSelection.startCol, tableSelection.endCol) +
          Math.max(tableSelection.startCol, tableSelection.endCol)) /
          2,
      );
      const sortedCellData = sortTableDataByColumn(
        target.cellData,
        target.rows,
        target.columns,
        sortColumn,
        detail.direction,
        detail.keepHeader,
      );
      updateElement(target.id, { cellData: sortedCellData });
    };

    // Handle cell value updates from formula bar
    const onCellValueUpdate = (event: Event) => {
      const detail = (
        event as CustomEvent<{
          elementId: string;
          row: number;
          col: number;
          value: string;
        }>
      ).detail;

      const target = elements.find(
        (element) => element.id === detail.elementId,
      );
      if (!target || target.type !== "table") {
        return;
      }

      // Update only the specific cell, maintaining strict cell isolation
      const cellData = normalizeTableCellData(
        target.cellData,
        target.rows,
        target.columns,
      ).map((row) => [...row]);
      const rowData = cellData[detail.row];
      if (rowData) {
        rowData[detail.col] = detail.value;
        updateElement(target.id, { cellData });
      }
    };

    // Handle select all table cells
    const onSelectAllCells = (event: Event) => {
      const detail = (event as CustomEvent<{ elementId: string }>).detail;
      const target = elements.find(
        (element) => element.id === detail.elementId,
      );
      if (!target || target.type !== "table") {
        return;
      }

      setSelectedElementId(target.id);
      setTableSelection({
        elementId: target.id,
        startRow: 0,
        startCol: 0,
        endRow: target.rows - 1,
        endCol: target.columns - 1,
      });
    };

    window.addEventListener(
      "report-builder-merge-table-selection",
      onMergeRequest,
    );
    window.addEventListener(
      "report-builder-unmerge-table-selection",
      onUnmergeRequest,
    );
    window.addEventListener(
      "report-builder-set-table-cell-fill",
      onSetFillRequest,
    );
    window.addEventListener(
      "report-builder-set-table-cell-bold",
      onSetBoldRequest,
    );
    window.addEventListener(
      "report-builder-set-table-cell-italic",
      onSetItalicRequest,
    );
    window.addEventListener(
      "report-builder-set-table-cell-underline",
      onSetUnderlineRequest,
    );
    window.addEventListener(
      "report-builder-set-table-cell-text-align",
      onSetTextAlignRequest,
    );
    window.addEventListener(
      "report-builder-set-table-cell-vertical-align",
      onSetVerticalAlignRequest,
    );
    window.addEventListener(
      "report-builder-autofit-table-contents",
      onAutoFitRequest,
    );
    window.addEventListener("report-builder-sort-table-column", onSortRequest);
    window.addEventListener(
      "report-builder-cell-value-update",
      onCellValueUpdate,
    );
    window.addEventListener(
      "report-builder-select-all-table-cells",
      onSelectAllCells,
    );

    return () => {
      window.removeEventListener(
        "report-builder-merge-table-selection",
        onMergeRequest,
      );
      window.removeEventListener(
        "report-builder-unmerge-table-selection",
        onUnmergeRequest,
      );
      window.removeEventListener(
        "report-builder-set-table-cell-fill",
        onSetFillRequest,
      );
      window.removeEventListener(
        "report-builder-set-table-cell-bold",
        onSetBoldRequest,
      );
      window.removeEventListener(
        "report-builder-set-table-cell-italic",
        onSetItalicRequest,
      );
      window.removeEventListener(
        "report-builder-set-table-cell-underline",
        onSetUnderlineRequest,
      );
      window.removeEventListener(
        "report-builder-set-table-cell-text-align",
        onSetTextAlignRequest,
      );
      window.removeEventListener(
        "report-builder-set-table-cell-vertical-align",
        onSetVerticalAlignRequest,
      );
      window.removeEventListener(
        "report-builder-autofit-table-contents",
        onAutoFitRequest,
      );
      window.removeEventListener(
        "report-builder-sort-table-column",
        onSortRequest,
      );
      window.removeEventListener(
        "report-builder-cell-value-update",
        onCellValueUpdate,
      );
      window.removeEventListener(
        "report-builder-select-all-table-cells",
        onSelectAllCells,
      );
      window.removeEventListener(
        "report-builder-set-table-cell-text-align",
        onSetTextAlignRequest,
      );
      window.removeEventListener(
        "report-builder-set-table-cell-vertical-align",
        onSetVerticalAlignRequest,
      );
      window.removeEventListener(
        "report-builder-autofit-table-contents",
        onAutoFitRequest,
      );
      window.removeEventListener(
        "report-builder-sort-table-column",
        onSortRequest,
      );
    };
  }, [tableSelection, elements, selectedElementId]);

  useEffect(() => {
    const onPointerUp = () => {
      setIsTableSelecting(false);
      if (columnResizeLineRef.current) {
        columnResizeLineRef.current.style.display = "none";
      }
      if (rowResizeLineRef.current) {
        rowResizeLineRef.current.style.display = "none";
      }
    };

    window.addEventListener("mouseup", onPointerUp);
    return () => {
      window.removeEventListener("mouseup", onPointerUp);
    };
  }, []);

  const onDragMove = (element: ReportElement, node: Konva.Node) => {
    const snapped = snapPosition(node.x(), node.y(), element, element.id, {
      settings,
      elements,
      guides,
      gridEnabled,
      snapToGrid,
      showRulers,
      showGuides,
      gridSize,
      snapThreshold,
    });
    node.position({ x: snapped.x, y: snapped.y });
    setSmartGuides({
      vertical: snapped.smartVertical,
      horizontal: snapped.smartHorizontal,
    });
  };

  const onDragEnd = (element: ReportElement, node: Konva.Node) => {
    const snapped = snapPosition(node.x(), node.y(), element, element.id, {
      settings,
      elements,
      guides,
      gridEnabled,
      snapToGrid,
      showRulers,
      showGuides,
      gridSize,
      snapThreshold,
    });
    updateElement(element.id, { x: snapped.x, y: snapped.y });
    setSmartGuides({ vertical: [], horizontal: [] });
  };

  const onTransform = (element: ReportElement, node: Konva.Node) => {
    if (element.type !== "text") {
      return;
    }

    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    if (scaleX === 1 && scaleY === 1) {
      return;
    }

    const maxWidth = Math.max(20, settings.width - clamp(node.x(), 0, settings.width));
    const maxHeight = Math.max(20, settings.height - clamp(node.y(), 0, settings.height));
    const nextWidth = Math.min(maxWidth, Math.max(20, node.width() * scaleX));
    const nextHeight = Math.min(maxHeight, Math.max(20, node.height() * scaleY));

    node.scaleX(1);
    node.scaleY(1);
    node.width(nextWidth);
    node.height(nextHeight);
    node.getLayer()?.batchDraw();
  };

  const onTransformEnd = (element: ReportElement, node: Konva.Node) => {
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    node.scaleX(1);
    node.scaleY(1);

    const nextWidth = Math.max(20, node.width() * scaleX);
    const nextHeight = Math.max(20, node.height() * scaleY);
    const maxX = Math.max(0, settings.width - nextWidth);
    const maxY = Math.max(0, settings.height - nextHeight);

    const rawX = clamp(node.x(), 0, maxX);
    const rawY = clamp(node.y(), 0, maxY);

    if (element.type === "table") {
      const currentRows = Math.max(1, element.rows);
      const currentColumns = Math.max(1, element.columns);
      let tableWidth = Math.max(20, nextWidth);
      let tableHeight = Math.max(20, nextHeight);

      const snapped = snapPosition(
        rawX,
        rawY,
        {
          ...element,
          width: tableWidth,
          height: tableHeight,
        },
        element.id,
        {
          settings,
          elements,
          guides,
          gridEnabled,
          snapToGrid,
          showRulers,
          showGuides,
          gridSize,
          snapThreshold,
        },
      );

      const maxWidthAfterSnap = Math.max(20, settings.width - snapped.x);
      const maxHeightAfterSnap = Math.max(20, settings.height - snapped.y);
      tableWidth = Math.min(tableWidth, maxWidthAfterSnap);
      tableHeight = Math.min(tableHeight, maxHeightAfterSnap);

      const scaledLayout = normalizeTableLayout(
        currentRows,
        currentColumns,
        tableWidth,
        tableHeight,
        element.columnWidths,
        element.rowHeights,
      );

      updateElement(element.id, {
        x: snapped.x,
        y: snapped.y,
        width: scaledLayout.width,
        height: scaledLayout.height,
        rows: currentRows,
        columns: currentColumns,
        cellData: normalizeTableCellData(
          element.cellData,
          currentRows,
          currentColumns,
        ),
        columnWidths: scaledLayout.columnWidths,
        rowHeights: scaledLayout.rowHeights,
        rotation: node.rotation(),
      });
      return;
    }

    const snapped = snapPosition(
      rawX,
      rawY,
      {
        ...element,
        width: nextWidth,
        height: nextHeight,
      },
      element.id,
      {
        settings,
        elements,
        guides,
        gridEnabled,
        snapToGrid,
        showRulers,
        showGuides,
        gridSize,
        snapThreshold,
      },
    );

    updateElement(element.id, {
      x: snapped.x,
      y: snapped.y,
      width: nextWidth,
      height: nextHeight,
      rotation: node.rotation(),
    });
  };

  const resizeTableColumn = (
    element: ReportElement,
    columnIndex: number,
    boundaryX: number,
    isDragging = false,
  ) => {
    if (element.type !== "table") {
      return;
    }

    const layout = normalizeTableLayout(
      element.rows,
      element.columns,
      element.width,
      element.height,
      element.columnWidths,
      element.rowHeights,
    );
    const offsets = getTrackOffsets(layout.columnWidths);
    const currentBoundary = offsets[columnIndex + 1] ?? 0;
    const delta = Math.round(boundaryX - currentBoundary);
    const nextColumnWidths = [...layout.columnWidths];
    nextColumnWidths[columnIndex] = Math.max(
      24,
      (nextColumnWidths[columnIndex] ?? 24) + delta,
    );
    const nextWidth = nextColumnWidths.reduce((sum, width) => sum + width, 0);
    const maxWidth = Math.max(24, settings.width - element.x);
    const guideX = clamp(element.x + boundaryX, element.x, settings.width);

    if (isDragging) {
      if (columnResizeLineRef.current) {
        columnResizeLineRef.current.style.display = "block";
        columnResizeLineRef.current.style.left = `${Math.round(guideX)}px`;
        columnResizeLineRef.current.style.top = `${Math.round(element.y)}px`;
        columnResizeLineRef.current.style.height = `${Math.max(1, Math.round(element.height))}px`;
      }
      return;
    }

    if (columnResizeLineRef.current) {
      columnResizeLineRef.current.style.display = "none";
    }

    if (nextWidth > maxWidth) {
      nextColumnWidths[columnIndex] = Math.max(
        24,
        (nextColumnWidths[columnIndex] ?? 24) - (nextWidth - maxWidth),
      );
    }

    updateElement(element.id, {
      width: nextColumnWidths.reduce((sum, width) => sum + width, 0),
      columnWidths: nextColumnWidths,
      rowHeights: layout.rowHeights,
    });
  };

  const resizeTableRow = (
    element: ReportElement,
    rowIndex: number,
    boundaryY: number,
    isDragging = false,
  ) => {
    if (element.type !== "table") {
      return;
    }

    const layout = normalizeTableLayout(
      element.rows,
      element.columns,
      element.width,
      element.height,
      element.columnWidths,
      element.rowHeights,
    );
    const offsets = getTrackOffsets(layout.rowHeights);
    const currentBoundary = offsets[rowIndex + 1] ?? 0;
    const delta = Math.round(boundaryY - currentBoundary);
    const nextRowHeights = [...layout.rowHeights];
    nextRowHeights[rowIndex] = Math.max(
      24,
      (nextRowHeights[rowIndex] ?? 24) + delta,
    );
    const nextHeight = nextRowHeights.reduce((sum, height) => sum + height, 0);
    const maxHeight = Math.max(24, settings.height - element.y);
    const guideY = clamp(element.y + boundaryY, element.y, settings.height);

    if (isDragging) {
      if (rowResizeLineRef.current) {
        rowResizeLineRef.current.style.display = "block";
        rowResizeLineRef.current.style.left = `${Math.round(element.x)}px`;
        rowResizeLineRef.current.style.top = `${Math.round(guideY)}px`;
        rowResizeLineRef.current.style.width = `${Math.max(1, Math.round(element.width))}px`;
      }
      return;
    }

    if (rowResizeLineRef.current) {
      rowResizeLineRef.current.style.display = "none";
    }

    if (nextHeight > maxHeight) {
      nextRowHeights[rowIndex] = Math.max(
        24,
        (nextRowHeights[rowIndex] ?? 24) - (nextHeight - maxHeight),
      );
    }

    updateElement(element.id, {
      height: nextRowHeights.reduce((sum, height) => sum + height, 0),
      columnWidths: layout.columnWidths,
      rowHeights: nextRowHeights,
    });
  };

  const insertTableColumn = (element: ReportElement, insertIndex: number) => {
    if (element.type !== "table") {
      return;
    }

    const layout = normalizeTableLayout(
      element.rows,
      element.columns,
      element.width,
      element.height,
      element.columnWidths,
      element.rowHeights,
    );
    const safeInsertIndex = clamp(insertIndex, 0, layout.columns);
    const baseWidth = layout.columnWidths[Math.max(0, safeInsertIndex - 1)] ?? 80;
    const nextColumnWidths = [...layout.columnWidths];
    nextColumnWidths.splice(safeInsertIndex, 0, Math.max(24, Math.round(baseWidth)));

    const nextRows = layout.rows;
    const nextColumns = layout.columns + 1;
    const nextCellData = normalizeTableCellData(element.cellData, layout.rows, layout.columns)
      .map((row) => {
        const nextRow = [...row];
        nextRow.splice(safeInsertIndex, 0, "");
        return nextRow;
      });

    updateElement(element.id, {
      columns: nextColumns,
      width: nextColumnWidths.reduce((sum, width) => sum + width, 0),
      columnWidths: nextColumnWidths,
      rowHeights: layout.rowHeights,
      cellData: normalizeTableCellData(nextCellData, nextRows, nextColumns),
      cellFills: shiftTableCellStyleMapByColumn(element.cellFills, safeInsertIndex) as Record<string, string>,
      cellBolds: shiftTableCellStyleMapByColumn(element.cellBolds, safeInsertIndex) as Record<string, boolean>,
      cellItalics: shiftTableCellStyleMapByColumn(element.cellItalics, safeInsertIndex) as Record<string, boolean>,
      cellUnderlines: shiftTableCellStyleMapByColumn(element.cellUnderlines, safeInsertIndex) as Record<string, boolean>,
      cellTextAligns: shiftTableCellStyleMapByColumn(element.cellTextAligns, safeInsertIndex) as Record<string, "left" | "center" | "right">,
      cellVerticalAligns: shiftTableCellStyleMapByColumn(element.cellVerticalAligns, safeInsertIndex) as Record<string, "top" | "middle" | "bottom">,
      mergedCells: shiftMergedCellsForInsertedColumn(element.mergedCells, safeInsertIndex),
    });
  };

  const insertTableRow = (element: ReportElement, insertIndex: number) => {
    if (element.type !== "table") {
      return;
    }

    const layout = normalizeTableLayout(
      element.rows,
      element.columns,
      element.width,
      element.height,
      element.columnWidths,
      element.rowHeights,
    );
    const safeInsertIndex = clamp(insertIndex, 0, layout.rows);
    const baseHeight = layout.rowHeights[Math.max(0, safeInsertIndex - 1)] ?? 36;
    const nextRowHeights = [...layout.rowHeights];
    nextRowHeights.splice(safeInsertIndex, 0, Math.max(24, Math.round(baseHeight)));

    const nextRows = layout.rows + 1;
    const nextColumns = layout.columns;
    const nextCellData = normalizeTableCellData(element.cellData, layout.rows, layout.columns)
      .map((row) => [...row]);
    nextCellData.splice(
      safeInsertIndex,
      0,
      Array.from({ length: nextColumns }, () => ""),
    );

    updateElement(element.id, {
      rows: nextRows,
      height: nextRowHeights.reduce((sum, height) => sum + height, 0),
      columnWidths: layout.columnWidths,
      rowHeights: nextRowHeights,
      cellData: normalizeTableCellData(nextCellData, nextRows, nextColumns),
      cellFills: shiftTableCellStyleMapByRow(element.cellFills, safeInsertIndex) as Record<string, string>,
      cellBolds: shiftTableCellStyleMapByRow(element.cellBolds, safeInsertIndex) as Record<string, boolean>,
      cellItalics: shiftTableCellStyleMapByRow(element.cellItalics, safeInsertIndex) as Record<string, boolean>,
      cellUnderlines: shiftTableCellStyleMapByRow(element.cellUnderlines, safeInsertIndex) as Record<string, boolean>,
      cellTextAligns: shiftTableCellStyleMapByRow(element.cellTextAligns, safeInsertIndex) as Record<string, "left" | "center" | "right">,
      cellVerticalAligns: shiftTableCellStyleMapByRow(element.cellVerticalAligns, safeInsertIndex) as Record<string, "top" | "middle" | "bottom">,
      mergedCells: shiftMergedCellsForInsertedRow(element.mergedCells, safeInsertIndex),
    });
  };

  if (!activePage) {
    return null;
  }

  return (
    <div
      style={{
        position: "relative",
        width: settings.width,
        height: settings.height,
      }}
    >
      <Stage
        width={settings.width}
        height={settings.height}
        style={{
          border: "1px solid #d0d7e2",
          backgroundColor: "#ffffff",
        }}
        onMouseDown={(event) => {
          const clickedOnEmptyArea = event.target === event.target.getStage();
          if (clickedOnEmptyArea) {
            setSelectedElementId(null);
            setTableSelection(null);
            if (editingTextId) {
              commitTextEdit();
            }
          }
          setSmartGuides({ vertical: [], horizontal: [] });
        }}
        onMouseUp={() => {
          setSmartGuides({ vertical: [], horizontal: [] });
          setIsTableSelecting(false);
        }}
      >
        {gridEnabled ? (
          <Layer listening={false}>
            {gridLines.vertical.map((x) => (
              <Line
                key={`grid-v-${x}`}
                points={[x, 0, x, settings.height]}
                stroke="#edf1f6"
                strokeWidth={1}
              />
            ))}
            {gridLines.horizontal.map((y) => (
              <Line
                key={`grid-h-${y}`}
                points={[0, y, settings.width, y]}
                stroke="#edf1f6"
                strokeWidth={1}
              />
            ))}
          </Layer>
        ) : null}

        {showGuides ? (
          <Layer listening={false}>
            {guides.vertical.map((x) => (
              <Fragment key={`guide-v-group-${x}`}>
                <Line
                  points={[x, 0, x, settings.height]}
                  stroke="#ff00a8"
                  strokeWidth={3}
                  dash={[4, 4]}
                  shadowBlur={6}
                  shadowColor="#ff00a8"
                />
                <Rect
                  x={x + 2}
                  y={2}
                  width={36}
                  height={14}
                  fill="#0c2d48"
                  cornerRadius={2}
                />
                <Text
                  x={x + 6}
                  y={5}
                  text={`X ${x}`}
                  fontSize={9}
                  fill="#ffffff"
                />
              </Fragment>
            ))}
            {guides.horizontal.map((y) => (
              <Fragment key={`guide-h-group-${y}`}>
                <Line
                  points={[0, y, settings.width, y]}
                  stroke="#ff00a8"
                  strokeWidth={3}
                  dash={[4, 4]}
                  shadowBlur={6}
                  shadowColor="#ff00a8"
                />
                <Rect
                  x={2}
                  y={y + 2}
                  width={36}
                  height={14}
                  fill="#0c2d48"
                  cornerRadius={2}
                />
                <Text
                  x={6}
                  y={y + 5}
                  text={`Y ${y}`}
                  fontSize={9}
                  fill="#ffffff"
                />
              </Fragment>
            ))}
          </Layer>
        ) : null}

        {showGuides &&
        (smartGuides.vertical.length > 0 ||
          smartGuides.horizontal.length > 0) ? (
          <Layer listening={false}>
            {smartGuides.vertical.map((x, index) => (
              <Line
                key={`smart-v-${x}-${index}`}
                points={[x, 0, x, settings.height]}
                stroke="#2f80ed"
                strokeWidth={3}
                dash={[8, 5]}
                shadowBlur={8}
                shadowColor="#2f80ed"
              />
            ))}
            {smartGuides.horizontal.map((y, index) => (
              <Line
                key={`smart-h-${y}-${index}`}
                points={[0, y, settings.width, y]}
                stroke="#2f80ed"
                strokeWidth={3}
                dash={[8, 5]}
                shadowBlur={8}
                shadowColor="#2f80ed"
              />
            ))}
          </Layer>
        ) : null}

        {visibleLayers.map((layer) => {
          const locked = layer.locked;

          return (
            <Layer key={layer.id}>
              {elements
                .filter((element) => element.layerId === layer.id)
                .map((element) => (
                  <CanvasElement
                    key={element.id}
                    element={element}
                    locked={locked}
                    editingTextId={editingTextId}
                    setSelectedElementId={setSelectedElementId}
                    onStartTextEdit={startTextEdit}
                    onDragMove={onDragMove}
                    onDragEnd={onDragEnd}
                    onTransform={onTransform}
                    onTransformEnd={onTransformEnd}
                    onTableColumnResize={(
                      el: ReportElement,
                      col: number,
                      x: number,
                      isDragging?: boolean,
                    ) => resizeTableColumn(el, col, x, isDragging)}
                    onTableRowResize={(
                      el: ReportElement,
                      row: number,
                      y: number,
                      isDragging?: boolean,
                    ) => resizeTableRow(el, row, y, isDragging)}
                    onInsertTableColumn={insertTableColumn}
                    onInsertTableRow={insertTableRow}
                    onTableCellDblClick={handleTableCellDblClick}
                    onTableCellSelect={handleTableCellSelect}
                    onTableCellHover={handleTableCellHover}
                    selectedTableRange={
                      tableSelection?.elementId === element.id
                        ? {
                            startRow: tableSelection.startRow,
                            startCol: tableSelection.startCol,
                            endRow: tableSelection.endRow,
                            endCol: tableSelection.endCol,
                          }
                        : null
                    }
                    nodeRefs={nodeRefs}
                  />
                ))}
            </Layer>
          );
        })}

        {/* Table Preview Overlay for Word-style grid picker */}
        {tablePreview ? (
          <Layer listening={false}>
            <TablePreviewOverlay
              rows={tablePreview.rows}
              columns={tablePreview.columns}
              pageWidth={settings.width}
              pageHeight={settings.height}
              offsetX={0}
              offsetY={0}
              visible={true}
            />
          </Layer>
        ) : null}

        <Layer>
          <Transformer
            ref={transformerRef}
            rotateEnabled
            enabledAnchors={[
              "top-left",
              "top-center",
              "top-right",
              "middle-left",
              "middle-right",
              "bottom-left",
              "bottom-center",
              "bottom-right",
            ]}
            boundBoxFunc={(oldBox, newBox) => {
              if (newBox.width < 20 || newBox.height < 20) {
                return oldBox;
              }
              return newBox;
            }}
          />
        </Layer>
      </Stage>

      <div
        ref={columnResizeLineRef}
        style={{
          display: "none",
          position: "absolute",
          left: 0,
          top: 0,
          width: 0,
          borderLeft: "4px dashed #00e0ff",
          filter: "drop-shadow(0 0 6px #00e0ff)",
          pointerEvents: "none",
          zIndex: 7,
        }}
      />

      <div
        ref={rowResizeLineRef}
        style={{
          display: "none",
          position: "absolute",
          left: 0,
          top: 0,
          height: 0,
          borderTop: "4px dashed #00e0ff",
          filter: "drop-shadow(0 0 6px #00e0ff)",
          pointerEvents: "none",
          zIndex: 7,
        }}
      />

      {tableSelection ? (
        <div
          style={{
            position: "absolute",
            left: 8,
            bottom: 8,
            zIndex: 11,
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 11,
            color: "#e6f0ff",
            background: "rgba(12, 45, 72, 0.92)",
            border: "1px solid #2f80ed",
            borderRadius: 4,
            padding: "4px 8px",
          }}
        >
          <span>Table selection</span>
          <button
            type="button"
            style={{
              border: "1px solid #4c9aff",
              background: canMergeSelection ? "#2f80ed" : "#5f6b7c",
              color: "#ffffff",
              borderRadius: 4,
              padding: "4px 8px",
              cursor: canMergeSelection ? "pointer" : "not-allowed",
              fontSize: 11,
            }}
            disabled={!canMergeSelection}
            onClick={mergeSelectedCells}
          >
            Merge
          </button>
          <button
            type="button"
            style={{
              border: "1px solid #4c9aff",
              background: canUnmergeSelection ? "#1b5dbf" : "#5f6b7c",
              color: "#ffffff",
              borderRadius: 4,
              padding: "4px 8px",
              cursor: canUnmergeSelection ? "pointer" : "not-allowed",
              fontSize: 11,
            }}
            disabled={!canUnmergeSelection}
            onClick={unmergeSelectedCell}
          >
            Unmerge
          </button>
        </div>
      ) : null}

      {editingTextElement ? (
        <textarea
          ref={inlineEditorRef}
          value={editingTextValue}
          onChange={(event) => {
            const nextValue = event.target.value;
            setEditingTextValue(nextValue);
            syncEditingTextSize(editingTextElement.id, nextValue);
          }}
          onBlur={commitTextEdit}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              cancelTextEdit();
              return;
            }

            if (event.key === "Enter" && event.ctrlKey) {
              event.preventDefault();
              commitTextEdit();
            }
          }}
          style={{
            position: "absolute",
            left: editingTextElement.x,
            top: editingTextElement.y,
            width: "max-content",
            minWidth: editingTextElement.width,
            maxWidth: editingTextElement.width,
            height: editingTextElement.height,
            border: "1px solid #2f80ed",
            outline: "none",
            resize: "none",
            margin: 0,
            boxSizing: "border-box",
            padding: editingTextElement.padding ?? 0,
            fontFamily: editingTextElement.fontFamily,
            fontSize: editingTextElement.fontSize,
            fontWeight: editingTextElement.bold ? "700" : "400",
            fontStyle: editingTextElement.italic ? "italic" : "normal",
            textDecoration: editingTextElement.underline ? "underline" : "none",
            lineHeight: String(editingTextElement.lineHeight ?? 1.3),
            letterSpacing: `${editingTextElement.letterSpacing ?? 0}px`,
            color: editingTextElement.color,
            textAlign: editingTextElement.textAlign ?? "left",
            whiteSpace: "nowrap",
            overflow: "hidden",
            background: "rgba(255,255,255,0.96)",
          }}
        />
      ) : null}

      {editingTableCell ? (
        <textarea
          autoFocus
          value={editingTableCell.value}
          onChange={(event) => {
            const newValue = event.target.value;
            setEditingTableCell((previous) => {
              if (!previous) {
                return previous;
              }
              return {
                ...previous,
                value: newValue,
              };
            });

            // Real-time sync with formula bar while typing
            window.dispatchEvent(
              new CustomEvent("report-builder-cell-editing", {
                detail: {
                  elementId: editingTableCell.elementId,
                  row: editingTableCell.row,
                  col: editingTableCell.col,
                  value: newValue,
                },
              }),
            );
          }}
          onBlur={commitTableCellEdit}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              cancelTableCellEdit();
              return;
            }

            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              commitTableCellEdit();
            }
          }}
          style={{
            position: "absolute",
            left: editingTableCell.x,
            top: editingTableCell.y,
            width: editingTableCell.width,
            height: editingTableCell.height,
            zIndex: 10,
            border: "2px solid #2f80ed",
            background: "rgba(255,255,255,0.98)",
            fontSize: 14,
            padding: 4,
            boxSizing: "border-box",
            resize: "none",
          }}
        />
      ) : null}
    </div>
  );
};

export default ReportBuilderCanvas;
