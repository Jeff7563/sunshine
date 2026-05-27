import type { MutableRefObject } from 'react';
import { Group, Image as KonvaImage, Line, Rect, Text } from 'react-konva';
import type Konva from 'konva';
import useImage from 'use-image';
import type { ReportElement } from '../types/schema';
import { formatTextContent, getTextFontStyle } from '../utils/textFormatting';
import { getTrackOffsets, normalizeTableCellData, normalizeTableLayout } from '../utils/tableUtils';

interface CanvasElementProps {
  element: ReportElement;
  locked: boolean;
  editingTextId: string | null;
  setSelectedElementId: (id: string) => void;
  onStartTextEdit: (id: string) => void;
  onDragMove: (element: ReportElement, node: Konva.Node) => void;
  onDragEnd: (element: ReportElement, node: Konva.Node) => void;
  onTransformEnd: (element: ReportElement, node: Konva.Node) => void;
  onTableColumnResize: (element: ReportElement, columnIndex: number, boundaryX: number, isDragging?: boolean) => void;
  onTableRowResize: (element: ReportElement, rowIndex: number, boundaryY: number, isDragging?: boolean) => void;
  nodeRefs: MutableRefObject<Record<string, Konva.Node | null>>;
  onTableCellDblClick?: (
    element: ReportElement,
    row: number,
    col: number,
    x: number,
    y: number,
    width: number,
    height: number,
    value: string
  ) => void;
  onTableCellSelect?: (
    element: ReportElement,
    row: number,
    col: number,
    shiftKey: boolean,
  ) => void;
  onTableCellHover?: (
    element: ReportElement,
    row: number,
    col: number,
    isPointerDown: boolean,
  ) => void;
  selectedTableRange?: {
    startRow: number;
    startCol: number;
    endRow: number;
    endCol: number;
  } | null;
}

const CanvasElement = ({
  element,
  locked,
  editingTextId,
  setSelectedElementId,
  onStartTextEdit,
  onDragMove,
  onDragEnd,
  onTransformEnd,
  onTableColumnResize,
  onTableRowResize,
  nodeRefs,
  onTableCellDblClick,
  onTableCellSelect,
  onTableCellHover,
  selectedTableRange,
}: CanvasElementProps) => {
  const [img] = useImage(element.type === 'image' ? element.src : '', 'anonymous');
  const sharedProps = {
    ref: (node: Konva.Node | null) => {
      nodeRefs.current[element.id] = node;
    },
    x: element.x,
    y: element.y,
    width: element.width,
    height: element.height,
    rotation: element.rotation,
    onClick: () => setSelectedElementId(element.id),
    onTap: () => setSelectedElementId(element.id),
    onDragMove: (event: Konva.KonvaEventObject<DragEvent>) => onDragMove(element, event.target),
    onDragEnd: (event: Konva.KonvaEventObject<DragEvent>) => onDragEnd(element, event.target),
    onTransformEnd: (event: Konva.KonvaEventObject<Event>) => onTransformEnd(element, event.target),
  };

  if (element.type === 'rect') {
    return (
      <Rect
        {...sharedProps}
        fill={element.fill}
        stroke={element.stroke}
        strokeWidth={element.strokeWidth}
        draggable={!locked}
      />
    );
  }

  if (element.type === 'image') {
    return (
      <KonvaImage
        {...sharedProps}
        image={img ?? undefined}
        draggable={!locked}
      />
    );
  }

  if (element.type === 'table') {
    const tableLayout = normalizeTableLayout(
      element.rows,
      element.columns,
      element.width,
      element.height,
      element.columnWidths,
      element.rowHeights,
    );
    const { rows, columns, columnWidths, rowHeights } = tableLayout;
    const columnOffsets = getTrackOffsets(columnWidths);
    const rowOffsets = getTrackOffsets(rowHeights);
    const tableWidth = columnOffsets[columnOffsets.length - 1] ?? element.width;
    const tableHeight = rowOffsets[rowOffsets.length - 1] ?? element.height;
    const headerHeight = element.showHeader ? rowHeights[0] ?? 0 : 0;
    const cellData = normalizeTableCellData(element.cellData, rows, columns);
    const cellFills = element.cellFills ?? {};
    const cellBolds = element.cellBolds ?? {};
    const cellItalics = element.cellItalics ?? {};
    const cellUnderlines = element.cellUnderlines ?? {};
    const cellTextAligns = element.cellTextAligns ?? {};
    const cellVerticalAligns = element.cellVerticalAligns ?? {};
    const mergedCells = (element.mergedCells ?? [])
      .filter((cell) => cell.rowSpan > 1 || cell.colSpan > 1)
      .map((cell) => {
        const row = Math.max(0, Math.min(rows - 1, Math.floor(cell.row)));
        const col = Math.max(0, Math.min(columns - 1, Math.floor(cell.col)));
        const maxRowSpan = rows - row;
        const maxColSpan = columns - col;
        const rowSpan = Math.max(1, Math.min(maxRowSpan, Math.floor(cell.rowSpan)));
        const colSpan = Math.max(1, Math.min(maxColSpan, Math.floor(cell.colSpan)));
        return { row, col, rowSpan, colSpan };
      });
    const lineHitWidth = Math.max(12, element.strokeWidth * 6);
    const resizeHitWidth = Math.max(12, element.strokeWidth * 8);

    const getCoveringMerge = (rowIndex: number, colIndex: number) => {
      return mergedCells.find((merge) => (
        rowIndex >= merge.row
        && rowIndex < merge.row + merge.rowSpan
        && colIndex >= merge.col
        && colIndex < merge.col + merge.colSpan
      ));
    };

    const getCellStyleKey = (row: number, col: number): string => `${row}:${col}`;

    const selectedBounds = selectedTableRange ? {
      startRow: Math.min(selectedTableRange.startRow, selectedTableRange.endRow),
      endRow: Math.max(selectedTableRange.startRow, selectedTableRange.endRow),
      startCol: Math.min(selectedTableRange.startCol, selectedTableRange.endCol),
      endCol: Math.max(selectedTableRange.startCol, selectedTableRange.endCol),
    } : null;

    const setStageCursor = (node: Konva.Node, cursor: string) => {
      const container = node.getStage()?.container();
      if (container) {
        container.style.cursor = cursor;
      }
    };

    return (
      <Group {...sharedProps} draggable={!locked}>
        <Rect
          x={0}
          y={0}
          width={tableWidth}
          height={tableHeight}
          fill={element.cellFill}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
        />
        {element.showHeader ? (
          <Rect
            x={0}
            y={0}
            width={tableWidth}
            height={headerHeight}
            fill={element.headerFill}
          />
        ) : null}

        {Array.from({ length: columns - 1 }).map((_, index) => {
          const x = columnOffsets[index + 1] ?? 0;
          return (
            <Line
              key={`table-v-${element.id}-${index}`}
              points={[x, 0, x, tableHeight]}
              stroke={element.stroke}
              strokeWidth={element.strokeWidth}
              hitStrokeWidth={lineHitWidth}
            />
          );
        })}

        {Array.from({ length: rows - 1 }).map((_, index) => {
          const y = rowOffsets[index + 1] ?? 0;
          return (
            <Line
              key={`table-h-${element.id}-${index}`}
              points={[0, y, tableWidth, y]}
              stroke={element.stroke}
              strokeWidth={element.strokeWidth}
              hitStrokeWidth={lineHitWidth}
            />
          );
        })}

        {mergedCells.map((merge, index) => {
          const x = columnOffsets[merge.col] ?? 0;
          const y = rowOffsets[merge.row] ?? 0;
          const width = (columnOffsets[merge.col + merge.colSpan] ?? x) - x;
          const height = (rowOffsets[merge.row + merge.rowSpan] ?? y) - y;
          const styleKey = getCellStyleKey(merge.row, merge.col);
          const defaultFill = element.showHeader && merge.row === 0 ? element.headerFill : element.cellFill;
          const fill = cellFills[styleKey] ?? defaultFill;

          return (
            <Rect
              key={`table-merge-${element.id}-${index}`}
              x={x}
              y={y}
              width={width}
              height={height}
              fill={fill}
              stroke={element.stroke}
              strokeWidth={element.strokeWidth}
              listening={false}
            />
          );
        })}

        {Array.from({ length: rows }).flatMap((_, rowIndex) =>
          Array.from({ length: columns }).map((__, colIndex) => {
            const merge = getCoveringMerge(rowIndex, colIndex);
            if (merge && (merge.row !== rowIndex || merge.col !== colIndex)) {
              return null;
            }

            const rawText = cellData[rowIndex]?.[colIndex] ?? '';
            const text = rawText;
            const cellX = columnOffsets[colIndex] ?? 0;
            const cellY = rowOffsets[rowIndex] ?? 0;
            const cellWidth = merge
              ? (columnOffsets[merge.col + merge.colSpan] ?? cellX) - cellX
              : (columnWidths[colIndex] ?? 0);
            const cellHeight = merge
              ? (rowOffsets[merge.row + merge.rowSpan] ?? cellY) - cellY
              : (rowHeights[rowIndex] ?? 0);
            const sourceRow = merge ? merge.row : rowIndex;
            const sourceCol = merge ? merge.col : colIndex;
            const styleKey = getCellStyleKey(sourceRow, sourceCol);
            const defaultFill = element.showHeader && sourceRow === 0 ? element.headerFill : element.cellFill;
            const customFill = cellFills[styleKey];
            const cellBold = cellBolds[styleKey] ?? element.bold;
            const cellItalic = cellItalics[styleKey] ?? element.italic;
            const cellUnderline = cellUnderlines[styleKey] ?? element.underline;
            const textAlign = cellTextAligns[styleKey] ?? 'left';
            const textVerticalAlign = cellVerticalAligns[styleKey] ?? 'middle';
            const isSelected = selectedBounds
              ? rowIndex >= selectedBounds.startRow
                && rowIndex <= selectedBounds.endRow
                && colIndex >= selectedBounds.startCol
                && colIndex <= selectedBounds.endCol
              : false;

            return (
              <Group key={`table-cell-group-${element.id}-${rowIndex}-${colIndex}`}>
                {customFill && customFill !== defaultFill ? (
                  <Rect
                    x={cellX + 1}
                    y={cellY + 1}
                    width={Math.max(0, cellWidth - 2)}
                    height={Math.max(0, cellHeight - 2)}
                    fill={customFill}
                    listening={false}
                  />
                ) : null}
                {isSelected ? (
                  <Rect
                    x={cellX}
                    y={cellY}
                    width={cellWidth}
                    height={cellHeight}
                    fill="rgba(47,128,237,0.15)"
                    stroke="#2f80ed"
                    strokeWidth={2}
                    listening={false}
                  />
                ) : null}
                <Text
                  key={`table-cell-${element.id}-${rowIndex}-${colIndex}`}
                  x={cellX}
                  y={cellY}
                  width={Math.max(0, cellWidth)}
                  height={Math.max(0, cellHeight)}
                  padding={4}
                  text={text}
                  fontSize={element.fontSize}
                  fontFamily={element.fontFamily}
                  fill={element.color}
                  fontStyle={getTextFontStyle(cellBold, cellItalic)}
                  textDecoration={cellUnderline ? 'underline' : undefined}
                  verticalAlign={textVerticalAlign}
                  align={textAlign}
                  listening={true}
                  onMouseDown={(event) => {
                    // Default gesture is cell range selection; hold Alt to drag-move the whole table.
                    if (!event.evt.altKey) {
                      event.cancelBubble = true;
                    }
                    if (typeof onTableCellSelect === 'function') {
                      onTableCellSelect(element, rowIndex, colIndex, Boolean(event.evt.shiftKey));
                    }
                  }}
                  onMouseEnter={(event) => {
                    if (event.target.getStage()?.isDragging()) {
                      return;
                    }
                    if (typeof onTableCellHover === 'function') {
                      onTableCellHover(element, rowIndex, colIndex, Boolean((event.evt.buttons & 1) === 1));
                    }
                  }}
                  onDblClick={(event) => {
                    event.cancelBubble = true;
                    if (typeof onTableCellDblClick === 'function') {
                      onTableCellDblClick(
                        element,
                        rowIndex,
                        colIndex,
                        cellX,
                        cellY,
                        cellWidth,
                        cellHeight,
                        text,
                      );
                    }
                  }}
                />
              </Group>
            );
          }),
        )}

        {!locked ? (
          <>
            {Array.from({ length: columns - 1 }).map((_, index) => {
              const x = columnOffsets[index + 1] ?? 0;
              return (
                <Rect
                  key={`table-col-resize-${element.id}-${index}`}
                  x={x - resizeHitWidth / 2}
                  y={0}
                  width={resizeHitWidth}
                  height={tableHeight}
                  fill="rgba(0,0,0,0)"
                  draggable
                  dragBoundFunc={(position) => {
                    return { x: Math.max(element.x, position.x), y: element.y };
                  }}
                  onMouseDown={(event) => {
                    event.cancelBubble = true;
                  }}
                  onMouseEnter={(event) => setStageCursor(event.target, 'col-resize')}
                  onMouseLeave={(event) => setStageCursor(event.target, 'default')}
                  onDragStart={(event) => {
                    event.cancelBubble = true;
                    setSelectedElementId(element.id);
                  }}
                  onDragMove={(event) => {
                    event.cancelBubble = true;
                    event.target.y(0);
                    const boundaryX = event.target.x() + resizeHitWidth / 2;
                    onTableColumnResize(element, index, boundaryX, true);
                  }}
                  onDragEnd={(event) => {
                    event.cancelBubble = true;
                    const boundaryX = event.target.x() + resizeHitWidth / 2;
                    event.target.position({ x: x - resizeHitWidth / 2, y: 0 });
                    onTableColumnResize(element, index, boundaryX, false);
                  }}
                />
              );
            })}

            {Array.from({ length: rows - 1 }).map((_, index) => {
              const y = rowOffsets[index + 1] ?? 0;
              return (
                <Rect
                  key={`table-row-resize-${element.id}-${index}`}
                  x={0}
                  y={y - resizeHitWidth / 2}
                  width={tableWidth}
                  height={resizeHitWidth}
                  fill="rgba(0,0,0,0)"
                  draggable
                  dragBoundFunc={(position) => ({ x: element.x, y: Math.max(element.y, position.y) })}
                  onMouseDown={(event) => {
                    event.cancelBubble = true;
                  }}
                  onMouseEnter={(event) => setStageCursor(event.target, 'row-resize')}
                  onMouseLeave={(event) => setStageCursor(event.target, 'default')}
                  onDragStart={(event) => {
                    event.cancelBubble = true;
                    setSelectedElementId(element.id);
                  }}
                  onDragMove={(event) => {
                    event.cancelBubble = true;
                    event.target.x(0);
                    const boundaryY = event.target.y() + resizeHitWidth / 2;
                    onTableRowResize(element, index, boundaryY, true);
                  }}
                  onDragEnd={(event) => {
                    event.cancelBubble = true;
                    const boundaryY = event.target.y() + resizeHitWidth / 2;
                    event.target.position({ x: 0, y: y - resizeHitWidth / 2 });
                    onTableRowResize(element, index, boundaryY, false);
                  }}
                />
              );
            })}
          </>
        ) : null}
      </Group>
    );
  }

  return (
    <Text
      {...sharedProps}
      text={formatTextContent(element.text, {
        listType: element.listType,
        indentLevel: element.indentLevel,
        showParagraphMarks: element.showParagraphMarks,
      })}
      fontSize={element.fontSize}
      fontFamily={element.fontFamily}
      fill={element.color}
      fontStyle={getTextFontStyle(element.bold, element.italic)}
      textDecoration={element.underline ? 'underline' : undefined}
      align={element.textAlign === 'justify' ? 'left' : (element.textAlign ?? 'left')}
      verticalAlign={element.verticalAlign ?? 'top'}
      padding={element.padding ?? 0}
      lineHeight={element.lineHeight ?? 1.3}
      letterSpacing={element.letterSpacing ?? 0}
      draggable={!locked && editingTextId !== element.id}
      onDblClick={() => {
        setSelectedElementId(element.id);
        onStartTextEdit(element.id);
      }}
      onDblTap={() => {
        setSelectedElementId(element.id);
        onStartTextEdit(element.id);
      }}
    />
  );
};

export default CanvasElement;
