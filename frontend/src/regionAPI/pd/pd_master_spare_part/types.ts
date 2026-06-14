export interface PdMasterSparePart {
    spare_part_id: number;
    product_code: string;
    brand_id: number;
    model_id?: number | null;
    grade_id: number;
    unit_item_id: number;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface CreateSparePartRequest {
    product_code: string;
    brand_id: number;
    model_id?: number | null;
    grade_id: number;
    unit_item_id: number;
}
