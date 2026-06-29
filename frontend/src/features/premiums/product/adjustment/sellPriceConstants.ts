export type AdjustType = 'amount' | 'percent';
export type Level1Direction = 'increase' | 'decrease';

export interface SellPriceAdjustmentConfig {
    productGroupCode: string;
    productGroupName: string;
    adjustType: AdjustType;
    level1Direction: Level1Direction;
    adjustPercent: number;
    roundDecimals: boolean;
    ratioLevel2: number;
    ratioLevel3: number;
    ratioLevel4: number;
    productSearch: string;
}

export interface SellPriceProductRow {
    id: string;
    code: string;
    name: string;
    priceL1: number;
    priceL2: number;
    priceL3: number;
    priceL4: number;
    selected: boolean;
}

export const INITIAL_SELL_PRICE_CONFIG: SellPriceAdjustmentConfig = {
    productGroupCode: '',
    productGroupName: '',
    adjustType: 'amount',
    level1Direction: 'increase',
    adjustPercent: 0,
    roundDecimals: false,
    ratioLevel2: 1,
    ratioLevel3: 1,
    ratioLevel4: 1,
    productSearch: '',
};
