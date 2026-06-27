const today = new Date().toISOString().split('T')[0] ?? '';

export type PrinterType = 'dot-matrix' | 'laser';

export interface MovementSummaryFilter {
    branchCode: string;
    branchName: string;
    fromDate: string;
    toDate: string;
    printerType: PrinterType;
}

export const INITIAL_FILTER: MovementSummaryFilter = {
    branchCode: '',
    branchName: '',
    fromDate: today,
    toDate: today,
    printerType: 'laser',
};

export const BRANCH_LOOKUP: Array<{ code: string; name: string }> = [];

export const PRINTER_OPTIONS: Array<{ id: PrinterType; label: string }> = [
    { id: 'dot-matrix', label: 'Dot Matrix' },
    { id: 'laser', label: 'Laser Print' },
];
