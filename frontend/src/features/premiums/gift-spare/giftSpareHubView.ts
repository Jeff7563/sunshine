/** มุมมองภายในหน้า GiftSpareStockPage (สอดคล้องกับ query ?view=) */
export const GIFT_SPARE_HUB_VIEWS = [
    'dashboard',
    'cut-pending',
    'front-sale',
    'depreciation',
    'import',
    'management',
    'track-order',
    'warehouse-status',
    'adjustment',
] as const;

export type GiftSpareHubView = (typeof GIFT_SPARE_HUB_VIEWS)[number];

export function parseGiftSpareHubView(raw: string | null): GiftSpareHubView {
    if (raw && (GIFT_SPARE_HUB_VIEWS as readonly string[]).includes(raw)) {
        return raw as GiftSpareHubView;
    }
    return 'dashboard';
}

/** สลับมุมมองในฮับพร้อมอัปเดต ?view= ให้สอดคล้องกับปุ่มย้อนกลับและลิงก์แชร์ */
export function syncGiftSpareHubToUrl(
    setHubView: (view: GiftSpareHubView) => void,
    setSearchParams: (params: Record<string, string> | URLSearchParams, options?: { replace?: boolean }) => void,
    next: GiftSpareHubView
): void {
    setHubView(next);
    if (next === 'dashboard') {
        setSearchParams({});
    } else {
        setSearchParams({ view: next });
    }
}
