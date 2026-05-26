// cspell:words Handsontable handsontable
import { useEffect, useMemo, useRef } from 'react';
import HotTable, { type HotTableClass } from '@handsontable/react';
import { registerAllModules } from 'handsontable/registry';
import type { CellRange } from 'handsontable';
import type { MergeCellsSettings } from 'handsontable/plugins/mergeCells';
import 'handsontable/styles/ht-theme-main.min.css';
import type { ReportTableElement } from '../types/schema';
import { activeButtonStyle, buttonStyle, panelStyle } from '../pages/builderStyles';
import { normalizeTableCellData } from '../utils/tableUtils';

registerAllModules();

type TableSpreadsheetEditorModalProps = {
  table: ReportTableElement;
  onClose: () => void;
  onApply: (patch: Partial<ReportTableElement>) => void;
};

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(15, 23, 42, 0.45)',
  zIndex: 100,
  display: 'grid',
  placeItems: 'center',
  padding: 24,
};

const shellStyle: React.CSSProperties = {
  ...panelStyle,
  width: 'min(1100px, calc(100vw - 48px))',
  height: 'min(760px, calc(100vh - 48px))',
  display: 'grid',
  gridTemplateRows: 'auto 1fr auto',
  gap: 12,
  overflow: 'hidden',
  borderRadius: 8,
  boxShadow: '0 24px 60px rgba(0,0,0,0.22)',
};

const TableSpreadsheetEditorModal = ({ table, onClose, onApply }: TableSpreadsheetEditorModalProps) => {
  const hotRef = useRef<HotTableClass | null>(null);

  const initialData = useMemo(() => {
    return normalizeTableCellData(table.cellData, table.rows, table.columns);
  }, [table.cellData, table.columns, table.rows]);

  const initialMergedCells = useMemo(() => {
    return (table.mergedCells ?? []).map((cell) => ({
      row: cell.row,
      col: cell.col,
      rowspan: cell.rowSpan,
      colspan: cell.colSpan,
    }));
  }, [table.mergedCells]);
  const mergedCellsRef = useRef<MergeCellsSettings[]>(initialMergedCells);

  useEffect(() => {
    mergedCellsRef.current = initialMergedCells.map((cell) => ({ ...cell }));
  }, [initialMergedCells]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const handleApply = () => {
    const hot = hotRef.current?.hotInstance;
    if (!hot) {
      onClose();
      return;
    }

    const rawData = hot.getData();
    const cellData = rawData.map((row) => row.map((cell: unknown) => String(cell ?? '')));
    const rows = Math.max(1, cellData.length);
    const columns = Math.max(1, cellData.reduce((max, row) => Math.max(max, row.length), 0));
    const normalizedCellData = normalizeTableCellData(cellData, rows, columns);
    const mergedCells = mergedCellsRef.current.map((cell) => ({
      row: cell.row,
      col: cell.col,
      rowSpan: cell.rowspan,
      colSpan: cell.colspan,
    }));

    const columnWidths = Array.from({ length: columns }, (_, index) => {
      const width = hot.getColWidth(index);
      return typeof width === 'number' ? width : Math.max(24, Math.round(table.width / Math.max(1, columns)));
    });
    const rowHeights = Array.from({ length: rows }, (_, index) => {
      const height = hot.getRowHeight(index);
      return typeof height === 'number' ? height : Math.max(24, Math.round(table.height / Math.max(1, rows)));
    });

    onApply({
      rows,
      columns,
      cellData: normalizedCellData,
      mergedCells,
      columnWidths,
      rowHeights,
      width: columnWidths.reduce((sum, width) => sum + width, 0),
      height: rowHeights.reduce((sum, height) => sum + height, 0),
    });
    onClose();
  };

  const handleMergeSelection = () => {
    const hot = hotRef.current?.hotInstance;
    if (!hot) {
      return;
    }

    const selectedRange = hot.getSelectedRangeLast();
    if (!selectedRange) {
      return;
    }

    hot.getPlugin('mergeCells').mergeSelection(selectedRange);
    hot.render();
  };

  const handleUnmergeSelection = () => {
    const hot = hotRef.current?.hotInstance;
    if (!hot) {
      return;
    }

    const selectedRange = hot.getSelectedRangeLast();
    if (!selectedRange) {
      return;
    }

    hot.getPlugin('mergeCells').unmergeSelection(selectedRange);
    hot.render();
  };

  return (
    <div style={overlayStyle} onMouseDown={onClose}>
      <div style={shellStyle} onMouseDown={(event) => event.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 18 }}>Spreadsheet Editor</h3>
            <div style={{ fontSize: 12, color: '#526075', marginTop: 4 }}>
              Excel-like editing, merge cells, copy/paste
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button type="button" style={buttonStyle} onClick={handleMergeSelection}>Merge</button>
            <button type="button" style={buttonStyle} onClick={handleUnmergeSelection}>Unmerge</button>
            <div style={{ fontSize: 11, color: '#7a8596' }}>Esc to close</div>
          </div>
        </div>

        <div style={{ minHeight: 0, overflow: 'hidden' }}>
          <HotTable
            ref={hotRef}
            data={initialData}
            colHeaders
            rowHeaders
            width="100%"
            height="100%"
            stretchH="all"
            licenseKey="non-commercial-and-evaluation"
            contextMenu
            dropdownMenu
            manualColumnResize
            manualRowResize
            copyPaste
            autoWrapRow
            autoWrapCol
            navigableHeaders
            mergeCells={initialMergedCells}
            afterMergeCells={(_cellRange: CellRange, mergeParent: MergeCellsSettings) => {
              mergedCellsRef.current = [
                ...mergedCellsRef.current.filter((cell) => (
                  cell.row + cell.rowspan - 1 < mergeParent.row
                  || mergeParent.row + mergeParent.rowspan - 1 < cell.row
                  || cell.col + cell.colspan - 1 < mergeParent.col
                  || mergeParent.col + mergeParent.colspan - 1 < cell.col
                )),
                {
                  row: mergeParent.row,
                  col: mergeParent.col,
                  rowspan: mergeParent.rowspan,
                  colspan: mergeParent.colspan,
                },
              ];
            }}
            afterUnmergeCells={(cellRange: CellRange) => {
              const { from, to } = cellRange.toObject();
              const startRow = Math.min(from.row, to.row);
              const endRow = Math.max(from.row, to.row);
              const startCol = Math.min(from.col, to.col);
              const endCol = Math.max(from.col, to.col);

              mergedCellsRef.current = mergedCellsRef.current.filter((cell) => (
                cell.row + cell.rowspan - 1 < startRow
                || endRow < cell.row
                || cell.col + cell.colspan - 1 < startCol
                || endCol < cell.col
              ));
            }}
            className="ht-theme-main"
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <div style={{ fontSize: 12, color: '#526075' }}>
            Tip: select cells and click Merge/Unmerge above. Double-click cell to edit text.
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" style={buttonStyle} onClick={onClose}>Cancel</button>
            <button type="button" style={activeButtonStyle} onClick={handleApply}>Apply to Report</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TableSpreadsheetEditorModal;
