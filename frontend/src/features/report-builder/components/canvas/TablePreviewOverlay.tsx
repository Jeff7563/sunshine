import { Rect, Line, Text } from 'react-konva';
import type { ReportPageSettings } from '../../types/schema';

interface TablePreviewOverlayProps {
  rows: number;
  columns: number;
  pageWidth: number;
  pageHeight: number;
  offsetX: number;
  offsetY: number;
  visible: boolean;
}

const DEFAULT_TABLE_WIDTH = 420;
const DEFAULT_TABLE_HEIGHT = 180;
const DEFAULT_ROW_HEIGHT = 24;
const DEFAULT_COLUMN_WIDTH = 80;

const TablePreviewOverlay = ({
  rows,
  columns,
  pageWidth,
  pageHeight,
  offsetX,
  offsetY,
  visible,
}: TablePreviewOverlayProps) => {
  if (!visible || rows <= 0 || columns <= 0) {
    return null;
  }

  // Calculate table dimensions
  const tableWidth = Math.min(columns * DEFAULT_COLUMN_WIDTH, pageWidth - 40);
  const tableHeight = Math.min(rows * DEFAULT_ROW_HEIGHT, pageHeight - 40);

  // Center the preview on the page
  const x = offsetX + Math.max(20, (pageWidth - tableWidth) / 2);
  const y = offsetY + Math.max(20, (pageHeight - tableHeight) / 2);

  const columnWidth = tableWidth / columns;
  const rowHeight = tableHeight / rows;

  // Calculate grid line positions
  const columnOffsets = Array.from({ length: columns + 1 }, (_, i) => i * columnWidth);
  const rowOffsets = Array.from({ length: rows + 1 }, (_, i) => i * rowHeight);

  const borderColor = '#2196f3';
  const fillColor = 'rgba(33, 150, 243, 0.1)';
  const textColor = '#1976d2';

  return (
    <>
      {/* Semi-transparent background */}
      <Rect
        x={x}
        y={y}
        width={tableWidth}
        height={tableHeight}
        fill={fillColor}
        stroke={borderColor}
        strokeWidth={2}
        dash={[5, 5]}
        listening={false}
      />

      {/* Vertical grid lines */}
      {columnOffsets.map((offset, index) => {
        if (index === 0 || index === columns) return null; // Skip outer borders (drawn by Rect)
        return (
          <Line
            key={`vline-${index}`}
            points={[x + offset, y, x + offset, y + tableHeight]}
            stroke={borderColor}
            strokeWidth={1}
            dash={[3, 3]}
            listening={false}
          />
        );
      })}

      {/* Horizontal grid lines */}
      {rowOffsets.map((offset, index) => {
        if (index === 0 || index === rows) return null; // Skip outer borders
        return (
          <Line
            key={`hline-${index}`}
            points={[x, y + offset, x + tableWidth, y + offset]}
            stroke={borderColor}
            strokeWidth={1}
            dash={[3, 3]}
            listening={false}
          />
        );
      })}

      {/* Size label */}
      <Text
        x={x + tableWidth / 2}
        y={y - 20}
        text={`${columns} × ${rows}`}
        fontSize={13}
        fontFamily="Tahoma"
        fontStyle="bold"
        fill={textColor}
        align="center"
        listening={false}
      />
    </>
  );
};

export default TablePreviewOverlay;
