export interface PdMasterAccessory {
    accessory_id: number;
    product_code: string;
    brand_id: number;
    design_style_id?: number | null;
    size_id?: number | null;
    color_id?: number | null;
    unit_item_id: number;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface CreateAccessoryRequest {
    product_code: string;
    brand_id: number;
    design_style_id?: number | null;
    size_id?: number | null;
    color_id?: number | null;
    unit_item_id: number;
}
