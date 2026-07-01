const today = new Date().toISOString().split('T')[0] ?? '';

export type WarehouseFilter = '' | 'main' | 'gift' | 'spare';

export interface GiveawayTradeReportFilter {
    search: string;
    fromDate: string;
    toDate: string;
    warehouse: WarehouseFilter;
}

export const INITIAL_FILTER: GiveawayTradeReportFilter = {
    search: '',
    fromDate: today,
    toDate: today,
    warehouse: '',
};

export const WAREHOUSE_OPTIONS: Array<{ id: WarehouseFilter; label: string }> = [
    { id: '', label: 'ทั้งหมด (คลัง/สาขา)' },
    { id: 'main', label: 'คลังสินค้าหลัก' },
    { id: 'gift', label: 'คลังของแถม' },
    { id: 'spare', label: 'คลังอะไหล่' },
];
