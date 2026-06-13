// RegionAPI: Type definitions
// File: pd\pd_product_unit_item\types.ts

export interface PdProductUnitItem {
    pd_product_unit_item_id: number;
    pd_product_unit_item_code: string;
    pd_product_unit_item_name: string;
}

export interface PdProductUnitItemUpsertPayload {
    pd_product_unit_item_code: string;
    pd_product_unit_item_name: string;
}
