import type {
  ReportTableBorderLineStyle,
  ReportTableBorderPreset,
  ReportTableElement,
  ReportTableRowType,
} from '@/regionAPI/report-builder/types/schema';

export interface TableStrokeWidths {
  baseStrokeWidth: number;
  strongRuleWidth: number;
  thickBottomWidth: number;
}

export interface TableBorderFlags {
  showOuterTop: boolean;
  showOuterBottom: boolean;
  showOuterLeft: boolean;
  showOuterRight: boolean;
  showInnerVertical: boolean;
  showInnerHorizontal: boolean;
}

interface TableBorderWidths {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

const TABLE_BORDER_FLAGS: Record<ReportTableBorderPreset, TableBorderFlags> = {
  none: {
    showOuterTop: false,
    showOuterBottom: false,
    showOuterLeft: false,
    showOuterRight: false,
    showInnerVertical: false,
    showInnerHorizontal: false,
  },
  all: {
    showOuterTop: true,
    showOuterBottom: true,
    showOuterLeft: true,
    showOuterRight: true,
    showInnerVertical: true,
    showInnerHorizontal: true,
  },
  outside: {
    showOuterTop: true,
    showOuterBottom: true,
    showOuterLeft: true,
    showOuterRight: true,
    showInnerVertical: false,
    showInnerHorizontal: false,
  },
  top: {
    showOuterTop: true,
    showOuterBottom: false,
    showOuterLeft: false,
    showOuterRight: false,
    showInnerVertical: false,
    showInnerHorizontal: false,
  },
  bottom: {
    showOuterTop: false,
    showOuterBottom: true,
    showOuterLeft: false,
    showOuterRight: false,
    showInnerVertical: false,
    showInnerHorizontal: false,
  },
  left: {
    showOuterTop: false,
    showOuterBottom: false,
    showOuterLeft: true,
    showOuterRight: false,
    showInnerVertical: false,
    showInnerHorizontal: false,
  },
  right: {
    showOuterTop: false,
    showOuterBottom: false,
    showOuterLeft: false,
    showOuterRight: true,
    showInnerVertical: false,
    showInnerHorizontal: false,
  },
  topBottom: {
    showOuterTop: true,
    showOuterBottom: true,
    showOuterLeft: false,
    showOuterRight: false,
    showInnerVertical: false,
    showInnerHorizontal: false,
  },
  topThickBottom: {
    showOuterTop: true,
    showOuterBottom: true,
    showOuterLeft: false,
    showOuterRight: false,
    showInnerVertical: false,
    showInnerHorizontal: false,
  },
};

const buildBorderWidths = (
  flags: Pick<TableBorderFlags, 'showOuterTop' | 'showOuterRight' | 'showOuterBottom' | 'showOuterLeft'>,
  baseStrokeWidth: number,
  thickBottomWidth: number,
  preset: ReportTableBorderPreset,
): TableBorderWidths => {
  return {
    top: flags.showOuterTop ? baseStrokeWidth : 0,
    right: flags.showOuterRight ? baseStrokeWidth : 0,
    bottom: flags.showOuterBottom ? (preset === 'topThickBottom' ? thickBottomWidth : baseStrokeWidth) : 0,
    left: flags.showOuterLeft ? baseStrokeWidth : 0,
  };
};

const formatBorderSide = (
  side: 'top' | 'right' | 'bottom' | 'left',
  width: number,
  lineStyle: ReportTableBorderLineStyle,
  strokeColor: string,
  zeroValue: 'none' | 'transparent',
): string => {
  if (width === 0) {
    return zeroValue === 'none'
      ? `border-${side}:none;`
      : `border-${side}:0px ${lineStyle} transparent;`;
  }
  return `border-${side}:${width}px ${lineStyle} ${strokeColor};`;
};

const formatBorderCss = (
  widths: TableBorderWidths,
  lineStyle: ReportTableBorderLineStyle,
  strokeColor: string,
  zeroValue: 'none' | 'transparent',
): string => {
  return [
    formatBorderSide('top', widths.top, lineStyle, strokeColor, zeroValue),
    formatBorderSide('right', widths.right, lineStyle, strokeColor, zeroValue),
    formatBorderSide('bottom', widths.bottom, lineStyle, strokeColor, zeroValue),
    formatBorderSide('left', widths.left, lineStyle, strokeColor, zeroValue),
  ].join('');
};

export const resolveTableBorderPreset = (element: ReportTableElement): ReportTableBorderPreset => {
  if (element.borderPreset) {
    return element.borderPreset;
  }
  return element.borderMode === 'horizontal' ? 'outside' : 'all';
};

export const resolveTableBorderLineStyle = (element: ReportTableElement): ReportTableBorderLineStyle => {
  return element.borderLineStyle ?? 'solid';
};

export const getTableBorderDash = (lineStyle: ReportTableBorderLineStyle): number[] | undefined => {
  if (lineStyle === 'dashed') {
    return [8, 5];
  }
  if (lineStyle === 'dotted') {
    return [1, 4];
  }
  return undefined;
};

export const getTableStrokeWidths = (element: ReportTableElement): TableStrokeWidths => {
  const baseStrokeWidth = Math.max(0, element.strokeWidth);
  const strongRuleWidth = Math.max(baseStrokeWidth, element.strongRuleWidth ?? (baseStrokeWidth + 1));
  const thickBottomWidth = Math.max(baseStrokeWidth + 1, strongRuleWidth);
  return { baseStrokeWidth, strongRuleWidth, thickBottomWidth };
};

export const getTableRowType = (element: ReportTableElement, rowIndex: number): ReportTableRowType => {
  const explicit = element.rowTypes?.[String(rowIndex)];
  if (explicit) {
    return explicit;
  }
  if (element.showHeader && rowIndex === 0) {
    return 'header';
  }
  return 'detail';
};

export const buildTableStrongRows = (element: ReportTableElement): Set<number> => {
  const strongRows = new Set(
    (element.strongHorizontalRules ?? []).map((index) => Math.max(0, Math.min(element.rows - 1, Math.floor(index)))),
  );

  Array.from({ length: element.rows }).forEach((_, rowIndex) => {
    const rowType = getTableRowType(element, rowIndex);
    if (rowType === 'header' || rowType === 'subtotal' || rowType === 'total') {
      strongRows.add(rowIndex);
    }
  });

  return strongRows;
};

export const getTableBorderFlags = (preset: ReportTableBorderPreset): TableBorderFlags => {
  return TABLE_BORDER_FLAGS[preset];
};

export const getTableInnerCellBorderCss = (
  showInnerVertical: boolean,
  showInnerHorizontal: boolean,
  strokeColor: string,
  lineStyle: ReportTableBorderLineStyle,
  baseStrokeWidth: number,
  rowStrokeWidth: number,
): string => {
  if (!showInnerVertical && !showInnerHorizontal) {
    return 'border:none;';
  }
  return formatBorderCss(
    {
      top: showInnerHorizontal ? baseStrokeWidth : 0,
      right: showInnerVertical ? baseStrokeWidth : 0,
      bottom: showInnerHorizontal ? rowStrokeWidth : 0,
      left: showInnerVertical ? baseStrokeWidth : 0,
    },
    lineStyle,
    strokeColor,
    'transparent',
  );
};

export const getTableOuterBorderCss = (
  preset: ReportTableBorderPreset,
  strokeColor: string,
  lineStyle: ReportTableBorderLineStyle,
  baseStrokeWidth: number,
  thickBottomWidth: number,
): string => {
  if (preset === 'none') {
    return 'border:none;';
  }
  const flags = getTableBorderFlags(preset);
  return formatBorderCss(
    buildBorderWidths(flags, baseStrokeWidth, thickBottomWidth, preset),
    lineStyle,
    strokeColor,
    'none',
  );
};
