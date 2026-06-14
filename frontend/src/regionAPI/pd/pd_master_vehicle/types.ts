export interface PdMasterVehicle {
    vehicle_id: number;
    product_code: string;
    brand_id: number;
    model_id: number;
    submodel_id?: number | null;
    color_id: number;
    status_id?: number | null;
    price_id?: number | null;
    created_at?: string | null;
    updated_at?: string | null;
}

export interface CreateVehicleRequest {
    product_code: string;
    brand_id: number;
    model_id: number;
    submodel_id?: number | null;
    color_id: number;
    status_id?: number | null;
    price_id?: number | null;
}
