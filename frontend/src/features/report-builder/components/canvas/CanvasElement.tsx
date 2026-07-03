import { useState, type MutableRefObject } from 'react';
import { Circle, Group, Image as KonvaImage, Line, Path, Rect, Text } from 'react-konva';
import type Konva from 'konva';
import useImage from 'use-image';
import type { ReportElement } from '@/regionAPI/report-builder/types/schema';
import { formatTextContent, getTextFontStyle } from '@/regionAPI/report-builder/utils/textFormatting';
import {
  getTableRowType,
} from '@/regionAPI/report-builder/utils/tableBorderPresets';
import {
  createReportTableViewModel,
  getCoveringMergedCell,
  getTableStyleKey,
} from '@/regionAPI/report-builder/utils/tableElementViewModel';

interface CanvasElementProps {
  element: ReportElement;
  locked: boolean;
  editingTextId: string | null;
  setSelectedElementId: (id: string) => void;
  onStartTextEdit: (id: string) => void;
  onDragMove: (element: ReportElement, node: Konva.Node) => void;
  onDragEnd: (element: ReportElement, node: Konva.Node) => void;
  onTransform: (element: ReportElement, node: Konva.Node) => void;
  onTransformEnd: (element: ReportElement, node: Konva.Node) => void;
  onTableColumnResize: (element: ReportElement, columnIndex: number, boundaryX: number, isDragging?: boolean) => void;
  onTableRowResize: (element: ReportElement, rowIndex: number, boundaryY: number, isDragging?: boolean) => void;
  onInsertTableColumn: (element: ReportElement, insertIndex: number) => void;
  onInsertTableRow: (element: ReportElement, insertIndex: number) => void;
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
  onTransform,
  onTransformEnd,
  onTableColumnResize,
  onTableRowResize,
  onInsertTableColumn,
  onInsertTableRow,
  nodeRefs,
  onTableCellDblClick,
  onTableCellSelect,
  onTableCellHover,
  selectedTableRange,
}: CanvasElementProps) => {
  const [hoveredTopEdge, setHoveredTopEdge] = useState(false);
  const [hoveredBottomEdge, setHoveredBottomEdge] = useState(false);
  const [hoveredLeftEdge, setHoveredLeftEdge] = useState(false);
  const [hoveredRightEdge, setHoveredRightEdge] = useState(false);
  const [hoveredColumnBoundary, setHoveredColumnBoundary] = useState<number | null>(null);
  const [hoveredRowBoundary, setHoveredRowBoundary] = useState<number | null>(null);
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
    onTransform: (event: Konva.KonvaEventObject<Event>) => onTransform(element, event.target),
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
    const {
      borderPreset,
      borderDash,
      baseStrokeWidth,
      strongRuleWidth,
      thickBottomWidth,
      strongRows,
      borderFlags,
      rows,
      columns,
      columnWidths,
      rowHeights,
      width: tableWidth,
      height: tableHeight,
      columnOffsets,
      rowOffsets,
      headerHeight,
      cellData,
      cellFills,
      cellBolds,
      cellItalics,
      cellUnderlines,
      cellTextAligns,
      cellVerticalAligns,
      mergedCells,
    } = createReportTableViewModel(element);
    const {
      showOuterTop,
      showOuterBottom,
      showOuterLeft,
      showOuterRight,
      showInnerVertical,
      showInnerHorizontal,
    } = borderFlags;
    const lineHitWidth = Math.max(12, Math.max(1, baseStrokeWidth) * 6);
    const resizeHitWidth = Math.max(12, Math.max(1, baseStrokeWidth) * 8);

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

    // Table Selector Handle (top-left, outside table boundary)
    const selectorSize = 24;
    const selectorX = -selectorSize - 4; // Position outside the table on the left
    const selectorY = -selectorSize - 4; // Position outside the table on the top
    const selectorIconScale = selectorSize / 24;
    const edgeHitSize = Math.max(16, resizeHitWidth);
    const edgeButtonSize = 18;

    return (
      <Group {...sharedProps} draggable={!locked}>
        <Rect
          x={0}
          y={0}
          width={tableWidth}
          height={tableHeight}
          fill={element.cellFill}
          strokeEnabled={false}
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

        {showInnerVertical ? Array.from({ length: columns - 1 }).map((_, index) => {
          const x = columnOffsets[index + 1] ?? 0;
          return (
            <Line
              key={`table-v-${element.id}-${index}`}
              points={[x, 0, x, tableHeight]}
              stroke={element.stroke}
              strokeWidth={baseStrokeWidth}
              dash={borderDash}
              hitStrokeWidth={lineHitWidth}
            />
          );
        }) : null}

        {showInnerHorizontal ? Array.from({ length: rows - 1 }).map((_, index) => {
          const y = rowOffsets[index + 1] ?? 0;
          const rowIndex = index;
          const strokeWidth = strongRows.has(rowIndex) ? strongRuleWidth : baseStrokeWidth;
          return (
            <Line
              key={`table-h-${element.id}-${index}`}
              points={[0, y, tableWidth, y]}
              stroke={element.stroke}
              strokeWidth={strokeWidth}
              dash={borderDash}
              hitStrokeWidth={lineHitWidth}
            />
          );
        }) : null}

        {showOuterTop ? (
          <Line
            key={`table-top-${element.id}`}
            points={[0, 0, tableWidth, 0]}
            stroke={element.stroke}
            strokeWidth={baseStrokeWidth}
            dash={borderDash}
            hitStrokeWidth={lineHitWidth}
          />
        ) : null}
        {showOuterBottom ? (
          <Line
            key={`table-bottom-${element.id}`}
            points={[0, tableHeight, tableWidth, tableHeight]}
            stroke={element.stroke}
            strokeWidth={borderPreset === 'topThickBottom' ? thickBottomWidth : baseStrokeWidth}
            dash={borderDash}
            hitStrokeWidth={lineHitWidth}
          />
        ) : null}
        {showOuterLeft ? (
          <Line
            key={`table-left-${element.id}`}
            points={[0, 0, 0, tableHeight]}
            stroke={element.stroke}
            strokeWidth={baseStrokeWidth}
            dash={borderDash}
            hitStrokeWidth={lineHitWidth}
          />
        ) : null}
        {showOuterRight ? (
          <Line
            key={`table-right-${element.id}`}
            points={[tableWidth, 0, tableWidth, tableHeight]}
            stroke={element.stroke}
            strokeWidth={baseStrokeWidth}
            dash={borderDash}
            hitStrokeWidth={lineHitWidth}
          />
        ) : null}

        {mergedCells.map((merge, index) => {
          const x = columnOffsets[merge.col] ?? 0;
          const y = rowOffsets[merge.row] ?? 0;
          const width = (columnOffsets[merge.col + merge.colSpan] ?? x) - x;
          const height = (rowOffsets[merge.row + merge.rowSpan] ?? y) - y;
          const styleKey = getTableStyleKey(merge.row, merge.col);
          const mergeRowType = getTableRowType(element, merge.row);
          const defaultFill = mergeRowType === 'header' ? element.headerFill : element.cellFill;
          const fill = cellFills[styleKey] ?? defaultFill;

          return (
            <Rect
              key={`table-merge-${element.id}-${index}`}
              x={x}
              y={y}
              width={width}
              height={height}
              fill={fill}
              stroke={borderPreset === 'all' ? element.stroke : undefined}
              strokeWidth={borderPreset === 'all' ? baseStrokeWidth : 0}
              dash={borderPreset === 'all' ? borderDash : undefined}
              listening={false}
            />
          );
        })}

        {Array.from({ length: rows }).flatMap((_, rowIndex) =>
          Array.from({ length: columns }).map((__, colIndex) => {
            const merge = getCoveringMergedCell(mergedCells, rowIndex, colIndex);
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
            const sourceRowType = getTableRowType(element, sourceRow);
            const styleKey = getTableStyleKey(sourceRow, sourceCol);
            const defaultFill = sourceRowType === 'header' ? element.headerFill : element.cellFill;
            const customFill = cellFills[styleKey];
            const rowBold = sourceRowType === 'header' || sourceRowType === 'subtotal' || sourceRowType === 'total';
            const baseBold = rowBold || Boolean(element.bold);
            const cellBold = cellBolds[styleKey] ?? baseBold;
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
                  wrap="word"
                  ellipsis={false}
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

        {/* Table Selector Handle - 4-directional anchor at top-left outside table */}
        {!locked ? (
          <Group
            x={selectorX}
            y={selectorY}
            onMouseEnter={(event) => setStageCursor(event.target, 'pointer')}
            onMouseLeave={(event) => setStageCursor(event.target, 'default')}
            onClick={(event) => {
              event.cancelBubble = true;
              // Dispatch select all event
              window.dispatchEvent(new CustomEvent('report-builder-select-all-table-cells', {
                detail: { elementId: element.id },
              }));
            }}
            onTap={(event) => {
              event.cancelBubble = true;
              // Dispatch select all event
              window.dispatchEvent(new CustomEvent('report-builder-select-all-table-cells', {
                detail: { elementId: element.id },
              }));
            }}
          >
            {/* Background circle */}
            <Rect
              x={0}
              y={0}
              width={selectorSize}
              height={selectorSize}
              fill="rgba(246, 112, 0, 0.9)"
              stroke="#f67000"
              strokeWidth={2}
              cornerRadius={4}
              shadowColor="rgba(0, 0, 0, 0.3)"
              shadowBlur={4}
              shadowOffsetY={2}
            />
            {/* Lucide Move icon path (24x24 viewbox) */}
            <Group x={0} y={0} scaleX={selectorIconScale} scaleY={selectorIconScale} listening={false}>
              <Path
                data="M2 12H22M12 2V22"
                stroke="#ffffff"
                strokeWidth={2}
                lineCap="round"
                lineJoin="round"
              />
              <Path
                data="M5 9L2 12L5 15M9 5L12 2L15 5M15 19L12 22L9 19M19 9L22 12L19 15"
                stroke="#ffffff"
                strokeWidth={2}
                lineCap="round"
                lineJoin="round"
              />
            </Group>
          </Group>
        ) : null}

        {!locked ? (
          <>
            <Rect
              x={-edgeHitSize}
              y={-edgeHitSize}
              width={tableWidth + edgeHitSize * 2}
              height={edgeHitSize}
              fill="rgba(0,0,0,0)"
              listening
              onMouseEnter={(event) => {
                setHoveredTopEdge(true);
                setStageCursor(event.target, 'pointer');
              }}
              onMouseMove={() => setHoveredTopEdge(true)}
              onMouseLeave={(event) => {
                setHoveredTopEdge(false);
                setStageCursor(event.target, 'default');
              }}
            />
            <Rect
              x={-edgeHitSize}
              y={tableHeight}
              width={tableWidth + edgeHitSize * 2}
              height={edgeHitSize}
              fill="rgba(0,0,0,0)"
              listening
              onMouseEnter={(event) => {
                setHoveredBottomEdge(true);
                setStageCursor(event.target, 'pointer');
              }}
              onMouseMove={() => setHoveredBottomEdge(true)}
              onMouseLeave={(event) => {
                setHoveredBottomEdge(false);
                setStageCursor(event.target, 'default');
              }}
            />
            <Rect
              x={-edgeHitSize}
              y={-edgeHitSize}
              width={edgeHitSize}
              height={tableHeight + edgeHitSize * 2}
              fill="rgba(0,0,0,0)"
              listening
              onMouseEnter={(event) => {
                setHoveredLeftEdge(true);
                setStageCursor(event.target, 'pointer');
              }}
              onMouseMove={() => setHoveredLeftEdge(true)}
              onMouseLeave={(event) => {
                setHoveredLeftEdge(false);
                setStageCursor(event.target, 'default');
              }}
            />
            <Rect
              x={tableWidth}
              y={-edgeHitSize}
              width={edgeHitSize}
              height={tableHeight + edgeHitSize * 2}
              fill="rgba(0,0,0,0)"
              listening
              onMouseEnter={(event) => {
                setHoveredRightEdge(true);
                setStageCursor(event.target, 'pointer');
              }}
              onMouseMove={() => setHoveredRightEdge(true)}
              onMouseLeave={(event) => {
                setHoveredRightEdge(false);
                setStageCursor(event.target, 'default');
              }}
            />

            {hoveredTopEdge ? (
              <Group
                x={tableWidth / 2}
                y={-12}
                onMouseEnter={(event) => setStageCursor(event.target, 'pointer')}
                onMouseLeave={(event) => setStageCursor(event.target, 'default')}
                onMouseDown={(event) => {
                  event.cancelBubble = true;
                }}
                onClick={(event) => {
                  event.cancelBubble = true;
                  setSelectedElementId(element.id);
                  onInsertTableRow(element, 0);
                }}
                onTap={(event) => {
                  event.cancelBubble = true;
                  setSelectedElementId(element.id);
                  onInsertTableRow(element, 0);
                }}
              >
                <Circle
                  x={0}
                  y={0}
                  radius={edgeButtonSize / 2}
                  fill="#ffffff"
                  stroke="#2f80ed"
                  strokeWidth={2}
                  shadowColor="rgba(47, 128, 237, 0.35)"
                  shadowBlur={6}
                />
                <Text
                  x={-7}
                  y={-7}
                  width={14}
                  height={14}
                  text="+"
                  align="center"
                  verticalAlign="middle"
                  fontSize={12}
                  fontStyle="bold"
                  fill="#2f80ed"
                  listening={false}
                />
              </Group>
            ) : null}

            {hoveredBottomEdge ? (
              <Group
                x={tableWidth / 2}
                y={tableHeight + 12}
                onMouseEnter={(event) => setStageCursor(event.target, 'pointer')}
                onMouseLeave={(event) => setStageCursor(event.target, 'default')}
                onMouseDown={(event) => {
                  event.cancelBubble = true;
                }}
                onClick={(event) => {
                  event.cancelBubble = true;
                  setSelectedElementId(element.id);
                  onInsertTableRow(element, rows);
                }}
                onTap={(event) => {
                  event.cancelBubble = true;
                  setSelectedElementId(element.id);
                  onInsertTableRow(element, rows);
                }}
              >
                <Circle
                  x={0}
                  y={0}
                  radius={edgeButtonSize / 2}
                  fill="#ffffff"
                  stroke="#2f80ed"
                  strokeWidth={2}
                  shadowColor="rgba(47, 128, 237, 0.35)"
                  shadowBlur={6}
                />
                <Text
                  x={-7}
                  y={-7}
                  width={14}
                  height={14}
                  text="+"
                  align="center"
                  verticalAlign="middle"
                  fontSize={12}
                  fontStyle="bold"
                  fill="#2f80ed"
                  listening={false}
                />
              </Group>
            ) : null}

            {hoveredLeftEdge ? (
              <Group
                x={-12}
                y={tableHeight / 2}
                onMouseEnter={(event) => setStageCursor(event.target, 'pointer')}
                onMouseLeave={(event) => setStageCursor(event.target, 'default')}
                onMouseDown={(event) => {
                  event.cancelBubble = true;
                }}
                onClick={(event) => {
                  event.cancelBubble = true;
                  setSelectedElementId(element.id);
                  onInsertTableColumn(element, 0);
                }}
                onTap={(event) => {
                  event.cancelBubble = true;
                  setSelectedElementId(element.id);
                  onInsertTableColumn(element, 0);
                }}
              >
                <Circle
                  x={0}
                  y={0}
                  radius={edgeButtonSize / 2}
                  fill="#ffffff"
                  stroke="#2f80ed"
                  strokeWidth={2}
                  shadowColor="rgba(47, 128, 237, 0.35)"
                  shadowBlur={6}
                />
                <Text
                  x={-5}
                  y={-7}
                  width={10}
                  height={12}
                  text="+"
                  align="center"
                  verticalAlign="middle"
                  fontSize={12}
                  fontStyle="bold"
                  fill="#2f80ed"
                  listening={false}
                />
              </Group>
            ) : null}

            {hoveredRightEdge ? (
              <Group
                x={tableWidth + 12}
                y={tableHeight / 2}
                onMouseEnter={(event) => setStageCursor(event.target, 'pointer')}
                onMouseLeave={(event) => setStageCursor(event.target, 'default')}
                onMouseDown={(event) => {
                  event.cancelBubble = true;
                }}
                onClick={(event) => {
                  event.cancelBubble = true;
                  setSelectedElementId(element.id);
                  onInsertTableColumn(element, columns);
                }}
                onTap={(event) => {
                  event.cancelBubble = true;
                  setSelectedElementId(element.id);
                  onInsertTableColumn(element, columns);
                }}
              >
                <Circle
                  x={0}
                  y={0}
                  radius={edgeButtonSize / 2}
                  fill="#ffffff"
                  stroke="#2f80ed"
                  strokeWidth={2}
                  shadowColor="rgba(47, 128, 237, 0.35)"
                  shadowBlur={6}
                />
                <Text
                  x={-5}
                  y={-7}
                  width={10}
                  height={12}
                  text="+"
                  align="center"
                  verticalAlign="middle"
                  fontSize={12}
                  fontStyle="bold"
                  fill="#2f80ed"
                  listening={false}
                />
              </Group>
            ) : null}

            {Array.from({ length: columns - 1 }).map((_, index) => {
              const x = columnOffsets[index + 1] ?? 0;
              const isHovered = hoveredColumnBoundary === index;
              return (
                <Group key={`table-col-controls-${element.id}-${index}`}>
                  <Rect
                    key={`table-col-resize-${element.id}-${index}`}
                    x={x - resizeHitWidth / 2}
                    y={-18}
                    width={resizeHitWidth}
                    height={tableHeight + 18}
                    fill="rgba(0,0,0,0)"
                    draggable
                    dragBoundFunc={(position) => {
                      return { x: Math.max(element.x, position.x), y: element.y };
                    }}
                    onMouseDown={(event) => {
                      event.cancelBubble = true;
                    }}
                    onMouseEnter={(event) => {
                      setHoveredColumnBoundary(index);
                      setStageCursor(event.target, 'col-resize');
                    }}
                    onMouseMove={() => {
                      setHoveredColumnBoundary(index);
                    }}
                    onMouseLeave={(event) => {
                      setHoveredColumnBoundary((previous) => (previous === index ? null : previous));
                      setStageCursor(event.target, 'default');
                    }}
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
                      event.target.position({ x: x - resizeHitWidth / 2, y: -18 });
                      onTableColumnResize(element, index, boundaryX, false);
                    }}
                  />
                  {isHovered ? (
                    <Group
                      x={x}
                      y={-12}
                      onMouseEnter={(event) => {
                        setHoveredColumnBoundary(index);
                        setStageCursor(event.target, 'pointer');
                      }}
                      onMouseLeave={(event) => {
                        setHoveredColumnBoundary((previous) => (previous === index ? null : previous));
                        setStageCursor(event.target, 'default');
                      }}
                      onMouseDown={(event) => {
                        event.cancelBubble = true;
                      }}
                      onClick={(event) => {
                        event.cancelBubble = true;
                        setSelectedElementId(element.id);
                        onInsertTableColumn(element, index + 1);
                      }}
                      onTap={(event) => {
                        event.cancelBubble = true;
                        setSelectedElementId(element.id);
                        onInsertTableColumn(element, index + 1);
                      }}
                    >
                      <Circle
                        x={0}
                        y={0}
                        radius={9}
                        fill="#ffffff"
                        stroke="#2f80ed"
                        strokeWidth={2}
                        shadowColor="rgba(47, 128, 237, 0.35)"
                        shadowBlur={6}
                      />
                      <Text
                        x={-5}
                        y={-7}
                        width={10}
                        height={12}
                        text="+"
                        align="center"
                        verticalAlign="middle"
                        fontSize={12}
                        fontStyle="bold"
                        fill="#2f80ed"
                        listening={false}
                      />
                    </Group>
                  ) : null}
                </Group>
              );
            })}

            {Array.from({ length: rows - 1 }).map((_, index) => {
              const y = rowOffsets[index + 1] ?? 0;
              const isHovered = hoveredRowBoundary === index;
              return (
                <Group key={`table-row-controls-${element.id}-${index}`}>
                  <Rect
                    key={`table-row-resize-${element.id}-${index}`}
                    x={-18}
                    y={y - resizeHitWidth / 2}
                    width={tableWidth + 18}
                    height={resizeHitWidth}
                    fill="rgba(0,0,0,0)"
                    draggable
                    dragBoundFunc={(position) => ({ x: element.x, y: Math.max(element.y, position.y) })}
                    onMouseDown={(event) => {
                      event.cancelBubble = true;
                    }}
                    onMouseEnter={(event) => {
                      setHoveredRowBoundary(index);
                      setStageCursor(event.target, 'row-resize');
                    }}
                    onMouseMove={() => {
                      setHoveredRowBoundary(index);
                    }}
                    onMouseLeave={(event) => {
                      setHoveredRowBoundary((previous) => (previous === index ? null : previous));
                      setStageCursor(event.target, 'default');
                    }}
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
                      event.target.position({ x: -18, y: y - resizeHitWidth / 2 });
                      onTableRowResize(element, index, boundaryY, false);
                    }}
                  />
                  {isHovered ? (
                    <Group
                      x={-12}
                      y={y}
                      onMouseEnter={(event) => {
                        setHoveredRowBoundary(index);
                        setStageCursor(event.target, 'pointer');
                      }}
                      onMouseLeave={(event) => {
                        setHoveredRowBoundary((previous) => (previous === index ? null : previous));
                        setStageCursor(event.target, 'default');
                      }}
                      onMouseDown={(event) => {
                        event.cancelBubble = true;
                      }}
                      onClick={(event) => {
                        event.cancelBubble = true;
                        setSelectedElementId(element.id);
                        onInsertTableRow(element, index + 1);
                      }}
                      onTap={(event) => {
                        event.cancelBubble = true;
                        setSelectedElementId(element.id);
                        onInsertTableRow(element, index + 1);
                      }}
                    >
                      <Circle
                        x={0}
                        y={0}
                        radius={9}
                        fill="#ffffff"
                        stroke="#2f80ed"
                        strokeWidth={2}
                        shadowColor="rgba(47, 128, 237, 0.35)"
                        shadowBlur={6}
                      />
                      <Text
                        x={-5}
                        y={-7}
                        width={10}
                        height={12}
                        text="+"
                        align="center"
                        verticalAlign="middle"
                        fontSize={12}
                        fontStyle="bold"
                        fill="#2f80ed"
                        listening={false}
                      />
                    </Group>
                  ) : null}
                </Group>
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
      wrap="none"
      ellipsis={false}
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
