export type NewSellPriceStatus = 'W' | 'U';

export interface NewSellPriceRow {
    id: string;
    code: string;
    newPrice: number;
    updateDate: string;
    oldPrice: number;
    recordDate: string;
    status: NewSellPriceStatus;
}

export interface NewSellPriceInquiryRecord {
    id: string;
    updateDate: string;
    itemCount: number;
    pendingCount: number;
    updatedCount: number;
}

/** ค่าวันที่สำหรับ DatePicker (YYYY-MM-DD) */
export const toIsoDate = (date: Date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

/** แสดงผลแบบ DD/MM/YYYY */
export const formatDisplayDate = (isoDate: string) => {
    if (!isoDate) return '-';
    const [y, m, d] = isoDate.split('-');
    if (!y || !m || !d) return isoDate;
    return `${d}/${m}/${y}`;
};

export const INITIAL_UPDATE_DATE = toIsoDate();
