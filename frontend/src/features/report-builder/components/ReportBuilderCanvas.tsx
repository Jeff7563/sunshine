import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Layer, Line, Rect, Stage, Text, Transformer } from 'react-konva';
import type Konva from 'konva';
import { useReportBuilderStore } from '../store/useReportBuilderStore';
import type { ReportDocumentSchema, ReportElement } from '../types/schema';
import { clamp, snapPosition } from '../utils/canvasSnap';
import { getTrackOffsets, normalizeTableCellData, normalizeTableLayout } from '../utils/tableUtils';
import CanvasElement from './CanvasElement';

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

const ReportBuilderCanvas = () => {
  const activePage = useReportBuilderStore((state) => state.pages.find((page) => page.id === state.activePageId) ?? state.pages[0]);
  const selectedElementId = useReportBuilderStore((state) => state.selectedElementId);
  const setSelectedElementId = useReportBuilderStore((state) => state.setSelectedElementId);
  const updateElement = useReportBuilderStore((state) => state.updateElement);
  const gridEnabled = useReportBuilderStore((state) => state.gridEnabled);
  const snapToGrid = useReportBuilderStore((state) => state.snapToGrid);
  const showGuides = useReportBuilderStore((state) => state.showGuides);
  const gridSize = useReportBuilderStore((state) => state.gridSize);
  const snapThreshold = useReportBuilderStore((state) => state.snapThreshold);

  const transformerRef = useRef<Konva.Transformer | null>(null);
  const nodeRefs = useRef<Record<string, Konva.Node | null>>({});
  const inlineEditorRef = useRef<HTMLTextAreaElement | null>(null);

  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [editingTextValue, setEditingTextValue] = useState('');
  const [smartGuides, setSmartGuides] = useState<{ vertical: number[]; horizontal: number[] }>({
    vertical: [],
    horizontal: [],
  });
  const [resizingColumn, setResizingColumn] = useState<null | { x: number; y1: number; y2: number }>(null);
  const [resizingRow, setResizingRow] = useState<null | { y: number; x1: number; x2: number }>(null);
  const [editingTableCell, setEditingTableCell] = useState<EditingTableCell | null>(null);
  const [tableSelection, setTableSelection] = useState<TableSelection | null>(null);
  const [isTableSelecting, setIsTableSelecting] = useState(false);

  if (!activePage) {
    return null;
  }

  const schema: ReportDocumentSchema = activePage.schema;
  const { settings, layers, elements, guides } = schema;

  const visibleLayers = useMemo(() => {
    return [...layers].filter((layer) => layer.visible).sort((a, b) => a.order - b.order);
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
    return candidate?.type === 'text' ? candidate : null;
  }, [editingTextId, elements]);

  const startTextEdit = (id: string) => {
    const candidate = elements.find((element) => element.id === id);
    if (!candidate || candidate.type !== 'text') {
      return;
    }
    setEditingTextId(id);
    setEditingTextValue(candidate.text);
  };

  const commitTextEdit = () => {
    if (!editingTextElement) {
      setEditingTextId(null);
      setEditingTextValue('');
      return;
    }
    updateElement(editingTextElement.id, { text: editingTextValue });
    setEditingTextId(null);
    setEditingTextValue('');
  };

  const cancelTextEdit = () => {
    setEditingTextId(null);
    setEditingTextValue('');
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
    if (element.type !== 'table') {
      return;
    }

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
    if (element.type !== 'table') {
      return;
    }

    setSelectedElementId(element.id);
    setIsTableSelecting(true);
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
    if (element.type !== 'table' || !isPointerDown || !isTableSelecting) {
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
      return;
    }

    const target = elements.find((element) => element.id === tableSelection.elementId);
    if (!target || target.type !== 'table') {
      return;
    }

    const startRow = Math.min(tableSelection.startRow, tableSelection.endRow);
    const endRow = Math.max(tableSelection.startRow, tableSelection.endRow);
    const startCol = Math.min(tableSelection.startCol, tableSelection.endCol);
    const endCol = Math.max(tableSelection.startCol, tableSelection.endCol);
    const rowSpan = endRow - startRow + 1;
    const colSpan = endCol - startCol + 1;

    if (rowSpan === 1 && colSpan === 1) {
      return;
    }

    const intersects = (a: { row: number; col: number; rowSpan: number; colSpan: number }) => {
      const aEndRow = a.row + a.rowSpan - 1;
      const aEndCol = a.col + a.colSpan - 1;
      return !(aEndRow < startRow || a.row > endRow || aEndCol < startCol || a.col > endCol);
    };

    const baseCells = normalizeTableCellData(target.cellData, target.rows, target.columns).map((row) => [...row]);
    for (let row = startRow; row <= endRow; row += 1) {
      const rowData = baseCells[row];
      if (!rowData) {
        continue;
      }
      for (let col = startCol; col <= endCol; col += 1) {
        if (row === startRow && col === startCol) {
          continue;
        }
        rowData[col] = '';
      }
    }

    const nextMerged = (target.mergedCells ?? []).filter((cell) => !intersects(cell));
    nextMerged.push({ row: startRow, col: startCol, rowSpan, colSpan });

    updateElement(target.id, {
      cellData: baseCells,
      mergedCells: nextMerged,
    });
  };

  const unmergeSelectedCell = () => {
    if (!tableSelection) {
      return;
    }

    const target = elements.find((element) => element.id === tableSelection.elementId);
    if (!target || target.type !== 'table' || !target.mergedCells?.length) {
      return;
    }

    const row = Math.min(tableSelection.startRow, tableSelection.endRow);
    const col = Math.min(tableSelection.startCol, tableSelection.endCol);
    const covering = target.mergedCells.find((cell) => (
      row >= cell.row
      && row < cell.row + cell.rowSpan
      && col >= cell.col
      && col < cell.col + cell.colSpan
    ));

    if (!covering) {
      return;
    }

    updateElement(target.id, {
      mergedCells: target.mergedCells.filter((cell) => cell !== covering),
    });
  };

  const canMergeSelection = (() => {
    if (!tableSelection) {
      return false;
    }
    const target = elements.find((element) => element.id === tableSelection.elementId);
    if (!target || target.type !== 'table') {
      return false;
    }
    const startRow = Math.min(tableSelection.startRow, tableSelection.endRow);
    const endRow = Math.max(tableSelection.startRow, tableSelection.endRow);
    const startCol = Math.min(tableSelection.startCol, tableSelection.endCol);
    const endCol = Math.max(tableSelection.startCol, tableSelection.endCol);
    return (endRow - startRow + 1) > 1 || (endCol - startCol + 1) > 1;
  })();

  const canUnmergeSelection = (() => {
    if (!tableSelection) {
      return false;
    }
    const target = elements.find((element) => element.id === tableSelection.elementId);
    if (!target || target.type !== 'table' || !target.mergedCells?.length) {
      return false;
    }
    const row = Math.min(tableSelection.startRow, tableSelection.endRow);
    const col = Math.min(tableSelection.startCol, tableSelection.endCol);
    return target.mergedCells.some((cell) => (
      row >= cell.row
      && row < cell.row + cell.rowSpan
      && col >= cell.col
      && col < cell.col + cell.colSpan
    ));
  })();

  const applyTableSelectionStyle = (style: {
    fill?: string;
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    textAlign?: 'left' | 'center' | 'right';
    verticalAlign?: 'top' | 'middle' | 'bottom';
  }) => {
    if (!tableSelection) {
      return;
    }

    const target = elements.find((element) => element.id === tableSelection.elementId);
    if (!target || target.type !== 'table') {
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

    const target = elements.find((element) => element.id === editingTableCell.elementId);
    if (!target || target.type !== 'table') {
      setEditingTableCell(null);
      return;
    }

    const cellData = normalizeTableCellData(target.cellData, target.rows, target.columns).map((row) => [...row]);
    const rowData = cellData[editingTableCell.row];
    if (!rowData) {
      setEditingTableCell(null);
      return;
    }

    rowData[editingTableCell.col] = editingTableCell.value;
    updateElement(target.id, { cellData });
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

    const selectedNode = selectedElementId ? nodeRefs.current[selectedElementId] : null;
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
      if (typeof color === 'string' && color.length > 0) {
        applyTableSelectionStyle({ fill: color });
      }
    };
    const onSetTextAlignRequest = (event: Event) => {
      const align = (event as CustomEvent<'left' | 'center' | 'right'>).detail;
      if (align === 'left' || align === 'center' || align === 'right') {
        applyTableSelectionStyle({ textAlign: align });
      }
    };
    const onSetBoldRequest = (event: Event) => {
      const value = (event as CustomEvent<boolean>).detail;
      if (typeof value === 'boolean') {
        applyTableSelectionStyle({ bold: value });
      }
    };
    const onSetItalicRequest = (event: Event) => {
      const value = (event as CustomEvent<boolean>).detail;
      if (typeof value === 'boolean') {
        applyTableSelectionStyle({ italic: value });
      }
    };
    const onSetUnderlineRequest = (event: Event) => {
      const value = (event as CustomEvent<boolean>).detail;
      if (typeof value === 'boolean') {
        applyTableSelectionStyle({ underline: value });
      }
    };
    const onSetVerticalAlignRequest = (event: Event) => {
      const align = (event as CustomEvent<'top' | 'middle' | 'bottom'>).detail;
      if (align === 'top' || align === 'middle' || align === 'bottom') {
        applyTableSelectionStyle({ verticalAlign: align });
      }
    };

    window.addEventListener('report-builder-merge-table-selection', onMergeRequest);
    window.addEventListener('report-builder-unmerge-table-selection', onUnmergeRequest);
    window.addEventListener('report-builder-set-table-cell-fill', onSetFillRequest);
    window.addEventListener('report-builder-set-table-cell-bold', onSetBoldRequest);
    window.addEventListener('report-builder-set-table-cell-italic', onSetItalicRequest);
    window.addEventListener('report-builder-set-table-cell-underline', onSetUnderlineRequest);
    window.addEventListener('report-builder-set-table-cell-text-align', onSetTextAlignRequest);
    window.addEventListener('report-builder-set-table-cell-vertical-align', onSetVerticalAlignRequest);

    return () => {
      window.removeEventListener('report-builder-merge-table-selection', onMergeRequest);
      window.removeEventListener('report-builder-unmerge-table-selection', onUnmergeRequest);
      window.removeEventListener('report-builder-set-table-cell-fill', onSetFillRequest);
      window.removeEventListener('report-builder-set-table-cell-bold', onSetBoldRequest);
      window.removeEventListener('report-builder-set-table-cell-italic', onSetItalicRequest);
      window.removeEventListener('report-builder-set-table-cell-underline', onSetUnderlineRequest);
      window.removeEventListener('report-builder-set-table-cell-text-align', onSetTextAlignRequest);
      window.removeEventListener('report-builder-set-table-cell-vertical-align', onSetVerticalAlignRequest);
    };
  }, [tableSelection, elements]);

  useEffect(() => {
    const onPointerUp = () => {
      setIsTableSelecting(false);
    };

    window.addEventListener('mouseup', onPointerUp);
    return () => {
      window.removeEventListener('mouseup', onPointerUp);
    };
  }, []);

  const onDragMove = (element: ReportElement, node: Konva.Node) => {
    const snapped = snapPosition(node.x(), node.y(), element, element.id, {
      settings,
      elements,
      guides,
      gridEnabled,
      snapToGrid,
      showGuides,
      gridSize,
      snapThreshold,
    });
    node.position({ x: snapped.x, y: snapped.y });
    setSmartGuides({ vertical: snapped.smartVertical, horizontal: snapped.smartHorizontal });
  };

  const onDragEnd = (element: ReportElement, node: Konva.Node) => {
    const snapped = snapPosition(node.x(), node.y(), element, element.id, {
      settings,
      elements,
      guides,
      gridEnabled,
      snapToGrid,
      showGuides,
      gridSize,
      snapThreshold,
    });
    updateElement(element.id, { x: snapped.x, y: snapped.y });
    setSmartGuides({ vertical: [], horizontal: [] });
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

    if (element.type === 'table') {
      const currentRows = Math.max(1, element.rows);
      const currentColumns = Math.max(1, element.columns);
      const rowHeight = Math.max(12, element.height / currentRows);
      const columnWidth = Math.max(12, element.width / currentColumns);

      const wantedRows = Math.max(1, Math.round(nextHeight / rowHeight));
      const wantedColumns = Math.max(1, Math.round(nextWidth / columnWidth));

      const maxRowsByPage = Math.max(1, Math.floor((settings.height - rawY) / rowHeight));
      const maxColsByPage = Math.max(1, Math.floor((settings.width - rawX) / columnWidth));
      const rows = Math.min(wantedRows, maxRowsByPage);
      const columns = Math.min(wantedColumns, maxColsByPage);

      let tableWidth = Math.max(20, columnWidth * columns);
      let tableHeight = Math.max(20, rowHeight * rows);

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
          showGuides,
          gridSize,
          snapThreshold,
        },
      );

      const maxColsAfterSnap = Math.max(1, Math.floor((settings.width - snapped.x) / columnWidth));
      const maxRowsAfterSnap = Math.max(1, Math.floor((settings.height - snapped.y) / rowHeight));
      const safeColumns = Math.min(columns, maxColsAfterSnap);
      const safeRows = Math.min(rows, maxRowsAfterSnap);
      tableWidth = Math.max(20, columnWidth * safeColumns);
      tableHeight = Math.max(20, rowHeight * safeRows);

      updateElement(element.id, {
        x: snapped.x,
        y: snapped.y,
        width: tableWidth,
        height: tableHeight,
        rows: safeRows,
        columns: safeColumns,
        cellData: normalizeTableCellData(element.cellData, safeRows, safeColumns),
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

  const resizeTableColumn = (element: ReportElement, columnIndex: number, boundaryX: number, isDragging = false) => {
    if (element.type !== 'table') {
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
    nextColumnWidths[columnIndex] = Math.max(24, (nextColumnWidths[columnIndex] ?? 24) + delta);
    const nextWidth = nextColumnWidths.reduce((sum, width) => sum + width, 0);
    const maxWidth = Math.max(24, settings.width - element.x);

    if (isDragging) {
      setResizingColumn({
        x: boundaryX,
        y1: element.y,
        y2: element.y + element.height,
      });
      return;
    }

    setResizingColumn(null);

    if (nextWidth > maxWidth) {
      nextColumnWidths[columnIndex] = Math.max(24, (nextColumnWidths[columnIndex] ?? 24) - (nextWidth - maxWidth));
    }

    updateElement(element.id, {
      width: nextColumnWidths.reduce((sum, width) => sum + width, 0),
      columnWidths: nextColumnWidths,
      rowHeights: layout.rowHeights,
    });
  };

  const resizeTableRow = (element: ReportElement, rowIndex: number, boundaryY: number, isDragging = false) => {
    if (element.type !== 'table') {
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
    nextRowHeights[rowIndex] = Math.max(24, (nextRowHeights[rowIndex] ?? 24) + delta);
    const nextHeight = nextRowHeights.reduce((sum, height) => sum + height, 0);
    const maxHeight = Math.max(24, settings.height - element.y);

    if (isDragging) {
      setResizingRow({
        y: boundaryY,
        x1: element.x,
        x2: element.x + element.width,
      });
      return;
    }

    setResizingRow(null);

    if (nextHeight > maxHeight) {
      nextRowHeights[rowIndex] = Math.max(24, (nextRowHeights[rowIndex] ?? 24) - (nextHeight - maxHeight));
    }

    updateElement(element.id, {
      height: nextRowHeights.reduce((sum, height) => sum + height, 0),
      columnWidths: layout.columnWidths,
      rowHeights: nextRowHeights,
    });
  };

  return (
    <div style={{ position: 'relative', width: settings.width, height: settings.height }}>
      <Stage
        width={settings.width}
        height={settings.height}
        style={{
          border: '1px solid #d0d7e2',
          backgroundColor: '#ffffff',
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
              <Line key={`grid-v-${x}`} points={[x, 0, x, settings.height]} stroke="#edf1f6" strokeWidth={1} />
            ))}
            {gridLines.horizontal.map((y) => (
              <Line key={`grid-h-${y}`} points={[0, y, settings.width, y]} stroke="#edf1f6" strokeWidth={1} />
            ))}
          </Layer>
        ) : null}

        {showGuides ? (
          <Layer listening={false}>
            {guides.vertical.map((x) => (
              <Fragment key={`guide-v-group-${x}`}>
                <Line points={[x, 0, x, settings.height]} stroke="#ff00a8" strokeWidth={3} dash={[4, 4]} shadowBlur={6} shadowColor="#ff00a8" />
                <Rect x={x + 2} y={2} width={36} height={14} fill="#0c2d48" cornerRadius={2} />
                <Text x={x + 6} y={5} text={`X ${x}`} fontSize={9} fill="#ffffff" />
              </Fragment>
            ))}
            {guides.horizontal.map((y) => (
              <Fragment key={`guide-h-group-${y}`}>
                <Line points={[0, y, settings.width, y]} stroke="#ff00a8" strokeWidth={3} dash={[4, 4]} shadowBlur={6} shadowColor="#ff00a8" />
                <Rect x={2} y={y + 2} width={36} height={14} fill="#0c2d48" cornerRadius={2} />
                <Text x={6} y={y + 5} text={`Y ${y}`} fontSize={9} fill="#ffffff" />
              </Fragment>
            ))}
          </Layer>
        ) : null}

        {showGuides && (smartGuides.vertical.length > 0 || smartGuides.horizontal.length > 0) ? (
          <Layer listening={false}>
            {smartGuides.vertical.map((x, index) => (
              <Line key={`smart-v-${x}-${index}`} points={[x, 0, x, settings.height]} stroke="#2f80ed" strokeWidth={3} dash={[8, 5]} shadowBlur={8} shadowColor="#2f80ed" />
            ))}
            {smartGuides.horizontal.map((y, index) => (
              <Line key={`smart-h-${y}-${index}`} points={[0, y, settings.width, y]} stroke="#2f80ed" strokeWidth={3} dash={[8, 5]} shadowBlur={8} shadowColor="#2f80ed" />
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
                    onTableCellDblClick={handleTableCellDblClick}
                    onTableCellSelect={handleTableCellSelect}
                    onTableCellHover={handleTableCellHover}
                    selectedTableRange={tableSelection?.elementId === element.id ? {
                      startRow: tableSelection.startRow,
                      startCol: tableSelection.startCol,
                      endRow: tableSelection.endRow,
                      endCol: tableSelection.endCol,
                    } : null}
                    nodeRefs={nodeRefs}
                  />
                ))}
            </Layer>
          );
        })}

        {(resizingColumn || resizingRow) ? (
          <Layer listening={false}>
            {resizingColumn ? (
              <Line
                points={[resizingColumn.x, resizingColumn.y1, resizingColumn.x, resizingColumn.y2]}
                stroke="#00e0ff"
                strokeWidth={4}
                dash={[12, 6]}
                shadowBlur={10}
                shadowColor="#00e0ff"
              />
            ) : null}
            {resizingRow ? (
              <Line
                points={[resizingRow.x1, resizingRow.y, resizingRow.x2, resizingRow.y]}
                stroke="#00e0ff"
                strokeWidth={4}
                dash={[12, 6]}
                shadowBlur={10}
                shadowColor="#00e0ff"
              />
            ) : null}
          </Layer>
        ) : null}

        <Layer>
          <Transformer
            ref={transformerRef}
            rotateEnabled
            enabledAnchors={[
              'top-left',
              'top-center',
              'top-right',
              'middle-left',
              'middle-right',
              'bottom-left',
              'bottom-center',
              'bottom-right',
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

      {tableSelection ? (
        <div
          style={{
            position: 'absolute',
            left: 8,
            bottom: 8,
            zIndex: 11,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 11,
            color: '#e6f0ff',
            background: 'rgba(12, 45, 72, 0.92)',
            border: '1px solid #2f80ed',
            borderRadius: 4,
            padding: '4px 8px',
          }}
        >
          <span>Table selection</span>
          <button
            type="button"
            style={{
              border: '1px solid #4c9aff',
              background: canMergeSelection ? '#2f80ed' : '#5f6b7c',
              color: '#ffffff',
              borderRadius: 4,
              padding: '4px 8px',
              cursor: canMergeSelection ? 'pointer' : 'not-allowed',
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
              border: '1px solid #4c9aff',
              background: canUnmergeSelection ? '#1b5dbf' : '#5f6b7c',
              color: '#ffffff',
              borderRadius: 4,
              padding: '4px 8px',
              cursor: canUnmergeSelection ? 'pointer' : 'not-allowed',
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
          onChange={(event) => setEditingTextValue(event.target.value)}
          onBlur={commitTextEdit}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              cancelTextEdit();
              return;
            }

            if (event.key === 'Enter' && event.ctrlKey) {
              event.preventDefault();
              commitTextEdit();
            }
          }}
          style={{
            position: 'absolute',
            left: editingTextElement.x,
            top: editingTextElement.y,
            width: editingTextElement.width,
            height: editingTextElement.height,
            border: '1px solid #2f80ed',
            outline: 'none',
            resize: 'none',
            margin: 0,
            boxSizing: 'border-box',
            padding: editingTextElement.padding ?? 0,
            fontFamily: editingTextElement.fontFamily,
            fontSize: editingTextElement.fontSize,
            fontWeight: editingTextElement.bold ? '700' : '400',
            fontStyle: editingTextElement.italic ? 'italic' : 'normal',
            textDecoration: editingTextElement.underline ? 'underline' : 'none',
            lineHeight: String(editingTextElement.lineHeight ?? 1.3),
            letterSpacing: `${editingTextElement.letterSpacing ?? 0}px`,
            color: editingTextElement.color,
            textAlign: editingTextElement.textAlign ?? 'left',
            background: 'rgba(255,255,255,0.96)',
          }}
        />
      ) : null}

      {editingTableCell ? (
        <textarea
          autoFocus
          value={editingTableCell.value}
          onChange={(event) => {
            setEditingTableCell((previous) => {
              if (!previous) {
                return previous;
              }
              return {
                ...previous,
                value: event.target.value,
              };
            });
          }}
          onBlur={commitTableCellEdit}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              cancelTableCellEdit();
              return;
            }

            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              commitTableCellEdit();
            }
          }}
          style={{
            position: 'absolute',
            left: editingTableCell.x,
            top: editingTableCell.y,
            width: editingTableCell.width,
            height: editingTableCell.height,
            zIndex: 10,
            border: '2px solid #2f80ed',
            background: 'rgba(255,255,255,0.98)',
            fontSize: 14,
            padding: 4,
            boxSizing: 'border-box',
            resize: 'none',
          }}
        />
      ) : null}
    </div>
  );
};

export default ReportBuilderCanvas;
